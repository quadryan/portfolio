import { audioOutput } from './sound';

// Standard tuning, low to high. A dash means the string is muted.
const tuning = [40, 45, 50, 55, 59, 64];
function voicing(frets: string, capo = 0) {
  return Array.from(frets).flatMap((fret, i) =>
    fret === '-' ? [] : [tuning[i] + Number(fret) + capo]
  );
}

// Each step is one visitor-controlled strum. The labels use capo-2 shapes.
const loop = [
  { name: 'Em7', notes: voicing('022033', 2), times: 2 },
  { name: 'G', notes: voicing('320033', 2), times: 5 },
  { name: 'Dsus4', notes: voicing('--0233', 2), times: 6 },
  { name: 'A7sus4', notes: voicing('-02033', 2), times: 9 },
].flatMap(({ name, notes, times }) =>
  Array.from({ length: times }, (_, i) => ({ label: `${name} ${i + 1}/${times}`, notes }))
);

// Letter keys play the named pitch, independent of the capo on the loop.
const shapes = {
  A: '-02220', Am: '-02210',
  B: '-24442', Bm: '-24432',
  C: '-32010', Cm: '-35543',
  D: '--0232', Dm: '--0231',
  E: '022100', Em: '022000',
  F: '133211', Fm: '133111',
  G: '320003', Gm: '355333',
};
export type Chord = keyof typeof shapes;

let previous: GainNode | undefined;
const samples = new Map<number, AudioBuffer>();

// Karplus–Strong synthesis. Each pass along the string loses a little
// brightness. Cache the short samples so subsequent strums are inexpensive.
function stringSample(context: AudioContext, note: number) {
  const cached = samples.get(note);
  if (cached) return cached;
  const rate = context.sampleRate;
  const frequency = 440 * 2 ** ((note - 69) / 12);
  const period = Math.round(rate / frequency - .5);
  const buffer = context.createBuffer(1, Math.round(rate * 1.6), rate);
  const data = buffer.getChannelData(0);
  const decay = Math.exp(-3 / frequency);
  for (let i = 0; i < period; i++) data[i] = Math.random() * 2 - 1;
  for (let i = period; i < data.length; i++) {
    const j = i - period;
    data[i] = decay * (data[j] + data[j === 0 ? period - 1 : j - 1]) / 2;
  }
  samples.set(note, buffer);
  return buffer;
}

export async function strum(index: number, manual?: Chord) {
  // Only create or resume audio in response to a visitor's own gesture.
  const output = audioOutput();
  const context = output.context as AudioContext;
  if (context.state !== 'running') await context.resume();
  const chord = manual ? { label: manual, notes: voicing(shapes[manual]) } : loop[index % loop.length];
  const start = context.currentTime;
  previous?.gain.setTargetAtTime(0, start, .024);
  const volume = context.createGain();
  volume.gain.value = .12;
  volume.connect(output);
  previous = volume;

  function play(note: number, offset: number) {
    const source = context.createBufferSource();
    source.buffer = stringSample(context, note);
    source.connect(volume);
    source.start(start + offset);
  }
  chord.notes.forEach((note, i) => play(note, i * .023));
  return chord.label;
}
