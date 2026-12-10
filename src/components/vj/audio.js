// マイク入力の解析エンジン（ページ内で1つだけ持つ）。
// マイクが切れているあいだは 120BPM のデモ信号を合成して、画面が止まらないようにする。

const FFT = 1024;
const BINS = FFT / 2;

const engine = {
  ctx: null,
  analyser: null,
  stream: null,
  on: false,
  freq: new Uint8Array(BINS),
  wave: new Uint8Array(FFT),
  low: 0,
  mid: 0,
  high: 0,
  level: 0,
  beat: 0, // 拍を検出した瞬間に1、そこから減衰
  bpm: 120,
  gain: 1,
  lastT: -1,
  avgLow: 0,
  lastBeatAt: 0,
  beatGaps: [],
};

const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());

export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const isOn = () => engine.on;
export const getEngine = () => engine;
export const setGain = (g) => {
  engine.gain = g;
};

export async function startAudio() {
  if (engine.on) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('unsupported');
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    // 音楽をそのまま拾うため、通話向けの補正は切る
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = FFT;
  analyser.smoothingTimeConstant = 0.75;
  ctx.createMediaStreamSource(stream).connect(analyser);
  Object.assign(engine, { ctx, analyser, stream, on: true, beatGaps: [] });
  emit();
}

export function stopAudio() {
  if (engine.stream) engine.stream.getTracks().forEach((t) => t.stop());
  if (engine.ctx) engine.ctx.close();
  Object.assign(engine, { ctx: null, analyser: null, stream: null, on: false, bpm: 120, beatGaps: [] });
  emit();
}

const avg = (arr, from, to) => {
  let s = 0;
  for (let i = from; i < to; i++) s += arr[i];
  return s / ((to - from) * 255);
};

// 1フレームに1回だけ解析する（同じフレームで何度呼ばれても結果は同じ）
export function sample(now) {
  if (now === engine.lastT) return engine;
  const dt = engine.lastT < 0 ? 16 : now - engine.lastT;
  engine.lastT = now;
  const { freq, wave } = engine;

  if (engine.on && engine.analyser) {
    engine.analyser.getByteFrequencyData(freq);
    engine.analyser.getByteTimeDomainData(wave);
    if (engine.gain !== 1) {
      for (let i = 0; i < BINS; i++) freq[i] = Math.min(255, freq[i] * engine.gain);
      for (let i = 0; i < FFT; i++) wave[i] = Math.max(0, Math.min(255, 128 + (wave[i] - 128) * engine.gain));
    }
  } else {
    // デモ信号：キック＋なだらかなスペクトル
    const t = now / 1000;
    const kick = Math.pow(1 - ((t * 2) % 1), 4);
    const hat = Math.pow(1 - ((t * 4 + 0.5) % 1), 8);
    for (let i = 0; i < BINS; i++) {
      const u = i / BINS;
      const v =
        Math.exp(-u * 14) * (0.35 + 0.6 * kick) +
        Math.exp(-Math.pow((u - 0.18) * 9, 2)) * (0.3 + 0.15 * Math.sin(t * 1.3 + i * 0.05)) +
        Math.exp(-Math.pow((u - 0.55) * 6, 2)) * 0.25 * hat;
      freq[i] = Math.min(255, v * 230 * engine.gain);
    }
    for (let i = 0; i < FFT; i++) {
      const u = i / FFT;
      wave[i] =
        128 +
        (Math.sin(u * Math.PI * 6 + t * 3) * 40 * (0.4 + kick) + Math.sin(u * Math.PI * 41 - t * 9) * 12 * hat) *
          engine.gain;
    }
  }

  engine.low = avg(freq, 1, 12);
  engine.mid = avg(freq, 12, 96);
  engine.high = avg(freq, 96, 320);
  let peak = 0;
  for (let i = 0; i < FFT; i++) peak = Math.max(peak, Math.abs(wave[i] - 128) / 128);
  engine.level += (peak - engine.level) * 0.3;

  // 低音の立ち上がりで拍を検出し、間隔からBPMを推定する
  engine.avgLow += (engine.low - engine.avgLow) * 0.05;
  const since = now - engine.lastBeatAt;
  if (engine.low > engine.avgLow * 1.25 && engine.low > 0.15 && since > 280) {
    engine.beat = 1;
    if (engine.on && since < 1500) {
      engine.beatGaps.push(since);
      if (engine.beatGaps.length > 12) engine.beatGaps.shift();
      const sorted = [...engine.beatGaps].sort((a, b) => a - b);
      let bpm = 60000 / sorted[Math.floor(sorted.length / 2)];
      while (bpm < 80) bpm *= 2;
      while (bpm > 180) bpm /= 2;
      if (engine.beatGaps.length >= 4) engine.bpm = Math.round(bpm);
    }
    engine.lastBeatAt = now;
  } else {
    engine.beat *= Math.pow(0.9, dt / 16);
  }
  return engine;
}

export const BIN_COUNT = BINS;
export const WAVE_SIZE = FFT;
