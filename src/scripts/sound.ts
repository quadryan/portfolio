// The guitar, completion music and lift share one audio device and mute switch.
const toggle = document.querySelector<HTMLButtonElement>('#sound')!;
let output: GainNode | undefined;
let effect: AudioBufferSourceNode | undefined;
let enabled = true;

export function audioOutput() {
  if (!output) {
    const context = new AudioContext();
    output = context.createGain();
    output.connect(context.destination);
  }
  return output;
}

function enableAudio() {
  if (!enabled) return;
  try {
    const context = audioOutput().context as AudioContext;
    if (context.state !== 'running') void context.resume().catch(() => {});
  } catch {
    toggle.hidden = true;
  }
}

if (typeof AudioContext !== 'undefined') {
  toggle.hidden = false;
  // A scroll event alone cannot unlock audio in every browser.
  for (const event of ['click', 'keydown', 'touchend']) {
    document.addEventListener(event, enableAudio, { capture: true, passive: true });
  }
}
toggle.addEventListener('click', () => {
  enabled = !enabled;
  toggle.setAttribute('aria-pressed', String(enabled));
  toggle.title = enabled ? 'Mute sound' : 'Enable sound';
  if (enabled) enableAudio();
  if (output) output.gain.setTargetAtTime(enabled ? 1 : 0, output.context.currentTime, .01);
});

const rate = 24000;
const tau = 2 * Math.PI;
const pitch = (note: number) => 440 * 2 ** ((note - 69) / 12);

// Five four-beat bars at 120 BPM. Square lead, triangle bass, short arpeggios.
function fanfare(data: Float32Array) {
  const melody = [
    [60, 64, 67, 72, 76, 0, 74, 72],
    [71, 67, 62, 67, 74, 0, 76, 79],
    [77, 76, 72, 69, 65, 69, 72, 77],
    [74, 71, 67, 71, 74, 77, 79, 83],
    [84, 79, 76, 72, 84, 0, 0, 0],
  ];
  const bass = [36, 43, 41, 43, 36];
  melody.forEach((bar, b) => bar.forEach((note, n) => {
    if (!note) return;
    const last = b === 4 && n === 4;
    const offset = (b * 2 + n / 4) * rate;
    const size = rate * (last ? 1 : bar[n + 1] === 0 ? .46 : .23);
    const hz = pitch(note);
    const low = pitch(bass[b] + (n % 2 && !last ? 7 : 0));
    for (let i = 0; i < size; i++) {
      const t = i / rate;
      const envelope = Math.min(1, t * 250, (size - i) / (rate * .04)) * Math.exp(-3 * t);
      const lead = (hz * t) % 1 < .5 ? 1 : -1;
      const triangle = 4 * Math.abs((low * t) % 1 - .5) - 1;
      const echo = (hz * t * 1.5) % 1 < .25 ? 1 : -1/3;
      data[offset + i] = envelope * (.043 * lead + .105 * triangle + (t > .125 ? .022 * echo : 0));
    }
  }));
}

// G5 followed one second later by C♯5 on both ascent and descent.
function liftChime(data: Float32Array) {
  const change = rate;
  const first = pitch(79);
  const second = pitch(73);
  for (let i = 0; i < data.length; i++) {
    const t = (i < change ? i : i - change) / rate;
    const remaining = ((i < change ? change : data.length) - i) / rate;
    const phase = tau * (i < change ? first : second) * t;
    const ring = Math.sin(phase) + .22 * Math.sin(2 * phase) * Math.exp(-7 * t);
    data[i] = .11 * ring * Math.min(1, t * 100, remaining * 20) * Math.exp(-4.5 * t);
  }
}

type Cue = 'complete' | 'lift';
const buffers = new Map<Cue, AudioBuffer>();

export function playCue(cue: Cue) {
  if (!enabled || !output || output.context.state !== 'running' || document.hidden) return;
  const context = output.context;
  let buffer = buffers.get(cue);
  if (!buffer) {
    buffer = context.createBuffer(1, rate * (cue === 'complete' ? 10 : 2), rate);
    if (cue === 'complete') fanfare(buffer.getChannelData(0));
    else liftChime(buffer.getChannelData(0));
    buffers.set(cue, buffer);
  }
  effect?.stop();
  effect = context.createBufferSource();
  effect.buffer = buffer;
  effect.connect(output);
  effect.start();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) effect?.stop();
});
