import { playCue, staggerMs } from './sound';

const section = document.querySelector<HTMLElement>('#projects')!;
const board = section.querySelector<HTMLElement>('.board')!;
const list = section.querySelector<HTMLElement>('.project-list')!;
const mode = section.querySelector<HTMLButtonElement>('.mode')!;
const status = section.querySelector<HTMLElement>('[role="status"]')!;
const instructions = status.textContent;
const progress = section.querySelector<HTMLElement>('.progress')!;
const field = board.querySelector<HTMLElement>('.field')!;
const celebration = board.querySelector<HTMLElement>('.completion')!;
const clusters = Array.from(field.querySelectorAll('button'));
const bins = Array.from(board.querySelectorAll<HTMLButtonElement>('.bin'));
const dialogs = Array.from(list.querySelectorAll('dialog'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(pointer: coarse)');
let selected = -1;
let filing = false;
let completed = 0;

function openProject(index: number) {
  const dialog = dialogs[index];
  dialog.showModal();
  dialog.scrollTop = 0;
}

async function playCelebration() {
  playCue('complete');
  if (reduced.matches) return;
  if (celebration.classList.contains('rolling')) {
    celebration.getAnimations({ subtree: true }).forEach(animation => animation.currentTime = 0);
    return;
  }
  celebration.classList.add('rolling');
  const animations = celebration.getAnimations({ subtree: true });
  await Promise.allSettled(animations.map(animation => animation.finished));
  celebration.classList.remove('rolling');
}

celebration.querySelector('.replay')!.addEventListener('click', playCelebration);

function celebrate() {
  field.setAttribute('aria-hidden', 'true');
  celebration.hidden = false;
  if (section.contains(document.activeElement)) {
    celebration.scrollIntoView({ block: 'nearest' });
    playCelebration();
    return;
  }
  // Wait until the scene is in view, even if the last bin was below it.
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .5) return;
    observer.disconnect();
    playCelebration();
  }, { threshold: .5 });
  observer.observe(celebration);
}

function showBoard(play: boolean) {
  board.hidden = !play;
  // Dialogs live in the list, so hide only the regular case study links.
  list.querySelectorAll<HTMLElement>('.project-link').forEach(link => link.hidden = play);
  section.classList.toggle('playing', play);
  mode.textContent = play ? 'Browse list' : 'Play with numbers';
  status.textContent = play ? boardHint() : 'Select a project to read its case study.';
}

function digit() {
  const el = document.createElement('span');
  el.setAttribute('aria-hidden', 'true');
  el.textContent = String(Math.floor(Math.random() * 10));
  el.style.setProperty('--delay', -Math.random() * 8 + 's');
  return el;
}

function boardHint() {
  if (completed === bins.length) return 'All projects unlocked. Select any project to reopen it.';
  return touch.matches ? 'Tap a bright group, then its project. Or tap a project directly.' : instructions;
}

// Reserve a different patch of the same grid for each group, then let CSS
// fill the unused cells with quieter digits. Reflow keeps the current selection.
let lastWidth = 0;
function layoutField() {
  if (!field.clientWidth || field.clientWidth === lastWidth) return;
  lastWidth = field.clientWidth;
  const compact = lastWidth < 620;
  const cols = compact ? 15 : Math.min(30, Math.floor(lastWidth / 28));
  const across = Math.min(Math.ceil(bins.length / 2), Math.floor(cols / 5)) || 1;
  const bands = Math.ceil(bins.length / across);
  const rows = Math.max(compact ? 9 : 10, bands * 3);
  field.style.setProperty('--cols', String(cols));
  field.style.setProperty('--rows', String(rows));
  clusters.forEach((cluster, i) => {
    const band = Math.floor(i / across);
    const perBand = Math.min(across, bins.length - band * across);
    const region = cols / perBand;
    // Leave at least one regular digit between neighbouring groups on phones.
    const stagger = region >= 6 ? i % 3 - 1 : 0;
    const x = Math.floor((i % across + .5) * region - 1.5) + stagger;
    const y = band * rows / bands + (rows / bands - 3) * [0.65, 0.1, 0.9, 0.35][i % 4] + .4;
    cluster.style.gridArea = `${Math.round(y) + 1} / ${x + 1} / span 2 / span 3`;
  });
  field.querySelectorAll(':scope > span').forEach(cell => cell.remove());
  const cells = document.createDocumentFragment();
  for (let i = 0; i < rows * cols - clusters.length * 6; i++) cells.append(digit());
  field.append(cells);
}

field.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch') return;
  for (const cluster of clusters) {
    const rect = cluster.getBoundingClientRect();
    const dx = Math.max(rect.left - event.clientX, event.clientX - rect.right, 0);
    const dy = Math.max(rect.top - event.clientY, event.clientY - rect.bottom, 0);
    cluster.classList.toggle('near', Math.hypot(dx, dy) < 42);
  }
});
field.addEventListener('pointerleave', () => clusters.forEach(cluster => cluster.classList.remove('near')));

function select(index: number) {
  selected = index;
  bins.forEach((bin, i) => {
    bin.classList.toggle('selected', i === selected);
    clusters[i].setAttribute('aria-pressed', String(i === selected));
    if (!bin.classList.contains('filed')) {
      bin.querySelector('.meter')!.textContent = i === selected ? 'File here ↓' : '0%';
    }
  });
  const title = bins[index]?.querySelector('.bin-title')?.textContent;
  status.textContent = title ? (touch.matches ? 'Tap ' + title + ' to open.' : 'Choose ' + title + ' to file the numbers and open the project.') : boardHint();
}

async function fileNumbers(cluster: HTMLElement, bin: HTMLElement) {
  const flightMs = 440;
  playCue('file', reduced.matches ? 0 : flightMs);
  if (reduced.matches) return;
  const target = bin.getBoundingClientRect();
  const flights = Array.from(cluster.children, (number, index) => {
    const start = number.getBoundingClientRect();
    const x = target.left + target.width / 2 - start.left - start.width / 2;
    const y = target.top + target.height / 2 - start.top - start.height / 2;
    return number.animate([
      { transform: 'scale(1.18)', opacity: 1 },
      { transform: `translate(${x * .3}px, -12px) scale(1.45)`, offset: .22 },
      { transform: `translate(${x}px, ${y}px) scale(.2)`, opacity: 0 },
    ], { duration: flightMs, delay: index * staggerMs, easing: 'ease-in', fill: 'forwards' });
  });
  await Promise.allSettled(flights.map(animation => animation.finished));
  flights.forEach(animation => animation.cancel());
}

bins.forEach((bin, index) => {
  const cluster = clusters[index];
  for (let n = 0; n < 6; n++) cluster.append(digit());
  const link = list.querySelectorAll<HTMLAnchorElement>('.project-link')[index];
  cluster.addEventListener('click', () => {
    if (filing) return;
    select(selected === index ? -1 : index);
    if (selected === index) {
      bin.focus({ preventScroll: true });
      bin.scrollIntoView({ block: 'nearest' });
    }
  });
  bin.addEventListener('click', async () => {
    if (filing) return;
    if (bin.classList.contains('filed')) return openProject(index);
    if (selected !== index) {
      select(index);
      if (!touch.matches) return;
    }
    filing = true;
    mode.disabled = true;
    await fileNumbers(cluster, bin);
    bin.classList.add('filed');
    cluster.disabled = true;
    bin.querySelector('.meter')!.textContent = '100% · Open ↗';
    completed++;
    const percentage = Math.round(100 * completed / bins.length) + '%';
    progress.querySelector('span')!.textContent = percentage + ' complete';
    progress.style.setProperty('--fill', percentage);
    select(-1);
    filing = false;
    mode.disabled = false;
    const rect = bin.getBoundingClientRect();
    const visible = rect.bottom > 0 && rect.top < innerHeight;
    if (completed === bins.length) {
      if (visible) dialogs[index].addEventListener('close', celebrate, { once: true });
      else celebrate();
    }
    if (visible) openProject(index);
  });
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openProject(index);
  });
  dialogs[index].addEventListener('click', event => {
    if (event.target === dialogs[index]) dialogs[index].close();
  });
});

mode.addEventListener('click', () => {
  select(-1);
  showBoard(board.hidden);
});
new IntersectionObserver(([entry]) => {
  section.classList.toggle('onscreen', entry.isIntersecting);
}).observe(field);
new ResizeObserver(layoutField).observe(field);
section.classList.add('ready');
showBoard(true);
