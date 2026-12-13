// All instruments and cues share one audio device and mute switch.
const toggle = document.querySelector<HTMLButtonElement>('#sound')!;
const liftAudio = document.querySelector<HTMLButtonElement>('.lift-audio')!;
const lift = document.querySelector<HTMLElement>('.lift')!;
let output: GainNode | undefined;
let effect: AudioBufferSourceNode | undefined;
let enabled = true;
let pendingLiftUntil = 0;

function updateAudioState() {
  const ready = output?.context.state === 'running';
  liftAudio.hidden = !enabled || ready;
  if (ready && pendingLiftUntil > performance.now() && !lift.hidden) {
    pendingLiftUntil = 0;
    playCue('lift');
  }
}

export function audioOutput() {
  if (!output) {
    const context = new AudioContext();
    output = context.createGain();
    output.connect(context.destination);
    context.addEventListener('statechange', updateAudioState);
  }
  return output;
}

export function prepareAudio() {
  if (!enabled || typeof AudioContext === 'undefined' || output?.context.state === 'running') return;
  try {
    const context = audioOutput().context as AudioContext;
    if (context.state !== 'running') void context.resume().catch(() => {});
    updateAudioState();
  } catch {
    toggle.hidden = liftAudio.hidden = true;
  }
}

if (typeof AudioContext !== 'undefined') {
  toggle.hidden = false;
  // A scroll event alone cannot unlock audio in every browser.
  for (const event of ['pointerdown', 'pointerup', 'click', 'keydown', 'touchend']) {
    document.addEventListener(event, prepareAudio, { capture: true, passive: true });
  }
}
toggle.addEventListener('click', () => {
  enabled = !enabled;
  toggle.setAttribute('aria-pressed', String(enabled));
  toggle.title = enabled ? 'Mute sound' : 'Enable sound';
  if (enabled) prepareAudio();
  else {
    pendingLiftUntil = 0;
    liftAudio.hidden = true;
    effect?.stop();
  }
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

// Each digit lands 38 ms after the last. Finish with a soft latch.
export const staggerMs = 38;
function fileChime(data: Float32Array) {
  const notes = [84, 81, 79, 76, 74, 72];
  notes.forEach((note, index) => {
    const offset = Math.round(index * staggerMs * rate / 1000);
    const hz = pitch(note);
    const last = index === notes.length - 1;
    for (let i = 0; i < data.length - offset; i++) {
      const t = i / rate;
      const phase = tau * hz * t;
      const tick = Math.sin(phase) + .22 * Math.sin(3 * phase);
      const latch = last ? Math.sin(phase / 4) * Math.exp(-28 * t) : 0;
      data[offset + i] += Math.min(1, t * 750) * (.075 * tick * Math.exp(-52 * t) + .1 * latch);
    }
  });
}

const cues = {
  complete: { seconds: 10, render: fanfare },
  lift: { seconds: 2, render: liftChime },
  file: { seconds: .45, render: fileChime },
};
type Cue = keyof typeof cues;
const buffers = new Map<Cue, AudioBuffer>();

export function playCue(cue: Cue, delayMs = 0) {
  if (!enabled || document.hidden) return;
  prepareAudio();
  if (!output) return;
  const context = output.context;
  if (cue === 'lift' && context.state !== 'running') {
    // Allow a short resume delay, but never play a stale chime at the campfire.
    pendingLiftUntil = performance.now() + 1000;
    return;
  }
  pendingLiftUntil = 0;
  let buffer = buffers.get(cue);
  if (!buffer) {
    const { seconds, render } = cues[cue];
    buffer = context.createBuffer(1, rate * seconds, rate);
    render(buffer.getChannelData(0));
    buffers.set(cue, buffer);
  }
  effect?.stop();
  effect = context.createBufferSource();
  effect.buffer = buffer;
  effect.connect(output);
  effect.start(context.currentTime + delayMs / 1000);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) effect?.stop();
});
