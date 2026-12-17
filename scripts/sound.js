let speaker = null;
let isSilenced = readSaved('69mute') === true;

function playTone(from, to, length, loudness) {
  const now = speaker.currentTime;
  const tone = new OscillatorNode(speaker, { type: 'triangle', frequency: from });
  const volume = new GainNode(speaker, { gain: loudness });
  tone.frequency.exponentialRampToValueAtTime(to, now + length);
  volume.gain.exponentialRampToValueAtTime(.0001, now + length);
  tone.connect(volume).connect(speaker.destination);
  tone.start(now);
  tone.stop(now + length);
}

function playAir(length, loudness) {
  const now = speaker.currentTime;
  const buffer = new AudioBuffer({ length: Math.ceil(speaker.sampleRate * length), sampleRate: speaker.sampleRate });
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;

  const air = new AudioBufferSourceNode(speaker, { buffer });
  const filter = new BiquadFilterNode(speaker, { type: 'bandpass', frequency: 500, Q: 1.1 });
  const volume = new GainNode(speaker, { gain: .0001 });
  filter.frequency.exponentialRampToValueAtTime(3200, now + length * .45);
  filter.frequency.exponentialRampToValueAtTime(700, now + length);
  volume.gain.exponentialRampToValueAtTime(loudness, now + length * .35);
  volume.gain.exponentialRampToValueAtTime(.0001, now + length);
  air.connect(filter).connect(volume).connect(speaker.destination);
  air.start(now);
}

const sounds = {
  tick: () => playTone(1500, 1100, .05, .05),
  open: () => playTone(620, 1240, .12, .07),
  back: () => playTone(900, 420, .12, .07),
  blade: () => playAir(.42, .22),
  unlock: () => {
    playTone(740, 760, .16, .08);
    setTimeout(() => playTone(1180, 1200, .4, .08), 110);
  },
};

function playSound(name) {
  if (isSilenced || !navigator.userActivation || !navigator.userActivation.hasBeenActive) return;
  speaker = speaker || new AudioContext();
  speaker.resume();
  sounds[name]();
}

function showSound() {
  $('#sound-state').textContent = isSilenced ? 'off' : 'on';
}

function toggleSound() {
  isSilenced = !isSilenced;
  writeSaved('69mute', isSilenced);
  showSound();
  playSound('open');
}
