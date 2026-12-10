// マイク入力を解析し、音量・低中高の帯域・ビートを毎フレーム更新する小さなエンジン。
// マイクが無効のあいだは、120BPM のデモ信号を合成して同じ値を出す。
const BINS = 128;

export function createAudioEngine() {
  const state = {
    source: 'demo', // 'demo' | 'mic'
    level: 0,
    low: 0,
    mid: 0,
    high: 0,
    beat: 0, // ビート直後に1、以後減衰
    bpm: 120,
    spectrum: new Float32Array(BINS), // 0..1
    gain: 1,
  };

  let ctx = null;
  let analyser = null;
  let stream = null;
  let data = null;
  let lowAvg = 0.2;
  let lastBeat = 0;
  const beatTimes = [];

  const band = (from, to) => {
    let s = 0;
    for (let i = from; i < to; i++) s += state.spectrum[i];
    return s / (to - from);
  };

  const smooth = (prev, next, up = 0.5, down = 0.12) => prev + (next - prev) * (next > prev ? up : down);

  function updateMic() {
    analyser.getByteFrequencyData(data);
    // 低い周波数に多くのビンを割り当てる（対数っぽく）
    for (let i = 0; i < BINS; i++) {
      const idx = Math.min(data.length - 1, Math.floor(Math.pow(i / BINS, 2) * data.length * 0.7));
      const v = Math.min(1, (data[idx] / 255) * state.gain);
      state.spectrum[i] = smooth(state.spectrum[i], v, 0.6, 0.15);
    }
  }

  function updateDemo(t) {
    const sec = t / 1000;
    const beatPos = (sec * (state.bpm / 60)) % 1;
    const kick = Math.pow(1 - beatPos, 6);
    const hat = Math.pow(1 - ((beatPos + 0.5) % 1), 10);
    for (let i = 0; i < BINS; i++) {
      const u = i / BINS;
      const v =
        kick * Math.max(0, 1 - u * 5) * 0.9 +
        (0.25 + 0.15 * Math.sin(sec * 0.7 + i * 0.3)) * Math.exp(-Math.pow((u - 0.35) / 0.18, 2)) +
        hat * Math.max(0, u - 0.55) * 0.9 +
        0.03 * Math.random();
      state.spectrum[i] = smooth(state.spectrum[i], Math.min(1, v * 0.8), 0.6, 0.15);
    }
  }

  function update(t) {
    if (state.source === 'mic' && analyser) updateMic();
    else updateDemo(t);

    const low = band(0, 10);
    const mid = band(10, 60);
    const high = band(60, BINS);
    state.low = smooth(state.low, low, 0.7, 0.15);
    state.mid = smooth(state.mid, mid, 0.5, 0.1);
    state.high = smooth(state.high, high, 0.5, 0.1);
    state.level = smooth(state.level, (low + mid + high) / 3 * 1.6, 0.5, 0.08);

    // 低域が平均より急に大きくなったらビート
    lowAvg = lowAvg * 0.97 + low * 0.03;
    if (low > lowAvg * 1.3 && low > 0.25 && t - lastBeat > 280) {
      lastBeat = t;
      state.beat = 1;
      beatTimes.push(t);
      while (beatTimes.length > 9) beatTimes.shift();
      if (beatTimes.length >= 5) {
        const span = (beatTimes[beatTimes.length - 1] - beatTimes[0]) / (beatTimes.length - 1);
        const bpm = Math.round(60000 / span);
        if (bpm >= 70 && bpm <= 190) state.bpm = state.source === 'mic' ? bpm : 120;
      }
    } else {
      state.beat *= 0.86;
    }
  }

  async function startMic() {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    const src = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.6;
    src.connect(analyser);
    data = new Uint8Array(analyser.frequencyBinCount);
    state.source = 'mic';
    beatTimes.length = 0;
  }

  function stopMic() {
    if (stream) stream.getTracks().forEach((tr) => tr.stop());
    if (ctx) ctx.close();
    stream = null;
    ctx = null;
    analyser = null;
    state.source = 'demo';
    state.bpm = 120;
    beatTimes.length = 0;
  }

  return { state, update, startMic, stopMic };
}
