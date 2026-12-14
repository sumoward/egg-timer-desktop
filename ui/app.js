import { PRESETS, ICE_BATH, STORAGE_KEY, fresh, restore, reconcile, transition, secondsLeft, formatTime } from './timer.js';

const { core, event } = window.__TAURI__;
const $ = id => document.getElementById(id);
const titles = { soft: 'Soft & golden', medium: 'A jammy centre', hard: 'Firm all the way' };
const states = { ready: 'Ready when you are', running: 'A little patience…', paused: 'Timer paused', alarm: 'Time’s up!', finished: 'All done' };
const presets = document.querySelectorAll('[data-preset]');
let audio;
let clip;
let playback;

let state = fresh();
let scheduled;
let lastView = '';
let lastTime;

try {
  state = restore(localStorage.getItem(STORAGE_KEY));
} catch {
  $('storage-warning').hidden = false;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    $('storage-warning').hidden = true;
  } catch {
    $('storage-warning').hidden = false;
  }
}

function syncAlarm() {
  const deadline = state.status === 'running' || state.status === 'alarm' ? state.deadline : null;
  if (deadline === scheduled) return;
  scheduled = deadline;
  core.invoke('set_alarm', { deadline, ice: state.phase === 'ice' }).catch(console.error);
}

function stopSound() {
  playback?.source?.stop();
  playback = null;
}

async function resumeAudio() {
  audio ??= new AudioContext();
  return audio.resume();
}

async function playSound(loop) {
  if (loop && playback?.source?.loop) return;
  stopSound();
  const request = { loop };
  playback = request;
  try {
    const resumed = resumeAudio();
    $('sound-retry').hidden = !loop || audio?.state === 'running';
    clip ??= fetch('./assets/bell.wav')
      .then(response => response.arrayBuffer())
      .then(bytes => audio.decodeAudioData(bytes))
      .catch(error => { clip = null; throw error; });
    const [, buffer] = await Promise.all([resumed, clip]);
    if (playback !== request) return;
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(audio.destination);
    source.onended = () => {
      source.disconnect();
      if (playback === request) playback = null;
    };
    source.start();
    request.source = source;
    $('sound-retry').hidden = true;
  } catch {
    if (playback !== request) return;
    playback = null;
    $('sound-retry').hidden = !loop;
    $('sound-warning').hidden = loop;
  }
}

function render(now) {
  const { phase, status, preset, deadline } = state;
  const ice = phase === 'ice';
  const alarm = status === 'alarm';
  const finished = status === 'finished';
  const ready = status === 'ready';
  const left = secondsLeft(state, now);
  const total = ice ? ICE_BATH : PRESETS[preset];
  if (left !== lastTime) {
    $('countdown').textContent = formatTime(left);
    $('countdown').setAttribute('aria-label', `${Math.floor(left / 60)} minutes ${left % 60} seconds remaining`);
    lastTime = left;
  }
  $('progress').style.strokeDashoffset = 100 * (1 - Math.min(left, total) / total);

  const view = `${phase}-${status}-${preset}`;
  if (view === lastView) return;
  lastView = view;
  $('timer').classList.toggle('is-ice', ice);
  $('timer').classList.toggle('is-alarm', alarm);
  $('phase-label').textContent = ice ? 'THE ICE BATH' : 'THE BOIL';
  $('state-label').textContent = states[status];
  $('timer-caption').textContent = ice ? 'Cool & easy' : titles[preset];
  $('face-note').textContent = alarm || finished ? (ice ? 'Breakfast is served.' : 'Next stop: ice water.')
    : ice ? 'Stop the cooking. Keep the goodness.' : 'A little patience. A perfect yolk.';
  $('primary').textContent = {
    ready: 'Start cooking',
    running: 'Pause timer',
    paused: 'Resume timer',
    alarm: 'Stop alarm',
    finished: ice ? 'Cook another egg' : 'Start 2-min ice bath'
  }[status];
  $('reset').hidden = ready || alarm || (ice && finished);
  $('reset').textContent = finished ? 'Skip ice bath / cook again' : 'Cancel / reset timer';
  $('completion').hidden = !alarm && !finished;
  $('completion-title').textContent = ice ? 'Cool, calm & ready to eat.' : 'Your eggs are ready!';
  $('completion-copy').textContent = ice ? 'Take your eggs out of the ice water. Enjoy.'
    : alarm ? 'Transfer your eggs to ice water. Stop the alarm, then start the 2-minute bath.'
      : 'Start the 2-minute ice bath after transferring your eggs.';
  if (alarm) {
    const due = new Date(deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    $('completion-copy').textContent += ` Ready since ${due}.`;
    $('sound-warning').hidden = true;
    playSound(true);
  } else {
    if (playback?.loop) stopSound();
    $('sound-retry').hidden = true;
  }
  $('start-hint').textContent = {
    ready: 'Start when your eggs go into the water.',
    running: ice ? 'Two cool minutes. Then you’re all set.' : 'We’re counting. You put the toast on.',
    paused: 'Pausing the timer doesn’t pause the cooking.',
    alarm: 'The alert stays here until you stop it.',
    finished: 'Here’s to a very good breakfast.'
  }[status];
  $('preset-help').textContent = ready ? 'Pick your perfect yolk. We’ll do the rest.' : 'One timer at a time. Reset to change your eggs.';
  for (const button of presets) {
    const selected = button.dataset.preset === preset;
    button.disabled = !ready;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
}

function update(action) {
  const now = Date.now();
  const next = action ? transition(state, action, now) : reconcile(state, now);
  if (next !== state) {
    if (action && next.status === 'running') resumeAudio().catch(() => {});
    state = next;
    save();
  }
  syncAlarm();
  render(now);
}

for (const button of presets) {
  button.addEventListener('click', () => update({ type: 'select', preset: button.dataset.preset }));
}
$('primary').addEventListener('click', () => update({ type: {
  ready: 'start',
  running: 'pause',
  paused: 'resume',
  alarm: 'stop',
  finished: state.phase === 'ice' ? 'reset' : 'ice'
}[state.status] }));
$('reset').addEventListener('click', () => update({ type: 'reset' }));
$('sound-retry').addEventListener('click', () => playSound(true));
$('sound-test').addEventListener('click', () => {
  $('sound-warning').hidden = true;
  playSound(state.status === 'alarm');
});

event.listen('alarm-due', () => update()).catch(console.error);
window.addEventListener('focus', () => update());
document.addEventListener('visibilitychange', () => update());
update();
setInterval(update, 250);
