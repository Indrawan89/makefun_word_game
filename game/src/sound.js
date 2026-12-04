// Sound with no files: every blip is an oscillator built in code (WebAudio).
// Nothing is created until the player first presses a key or clicks, and a failure is silent.
export function createSound() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx === null) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx !== null && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, seconds, type, gain, when = 0) {
    const audio = ensure();
    if (audio === null || muted) return;
    try {
      const osc = audio.createOscillator();
      const amp = audio.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(gain, audio.currentTime + when);
      amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + when + seconds);
      osc.connect(amp).connect(audio.destination);
      osc.start(audio.currentTime + when);
      osc.stop(audio.currentTime + when + seconds);
    } catch {
      // Sound is garnish: a broken speaker never breaks the game.
    }
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    catchLetter() { tone(660, 0.09, 'sine', 0.12); },
    golden() { tone(880, 0.12, 'sine', 0.14); tone(1320, 0.16, 'sine', 0.1, 0.07); },
    valid() { tone(523, 0.12, 'triangle', 0.16); tone(659, 0.12, 'triangle', 0.16, 0.09); tone(784, 0.22, 'triangle', 0.18, 0.18); },
    invalid() { tone(160, 0.25, 'sawtooth', 0.1); },
    bomb() { tone(90, 0.4, 'sawtooth', 0.2); tone(55, 0.5, 'square', 0.14, 0.05); },
    tick() { tone(980, 0.05, 'sine', 0.07); },
    over() { tone(392, 0.2, 'triangle', 0.16); tone(330, 0.2, 'triangle', 0.16, 0.18); tone(262, 0.45, 'triangle', 0.18, 0.36); },
  };
}
