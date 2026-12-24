export function createAudio() {
  let context = null;
  let muted = false;
  let lastStep = 0;

  function playTone(frequency = 660, duration = 0.18, type = 'sine') {
    if (muted) return;
    try {
      context ??= new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.09, context.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + duration);
    } catch {
      // Browsers may block audio until the player interacts with the page.
    }
  }

  function toggle() {
    muted = !muted;
    return muted;
  }

  function beacon() {
    playTone(523, 0.24);
    setTimeout(() => playTone(784, 0.35), 100);
  }

  function step(time) {
    if (time - lastStep > 0.35) {
      lastStep = time;
      playTone(115, 0.04, 'triangle');
    }
  }

  function wind() {
    if (context && !muted && Math.random() < 0.01) playTone(380, 0.1);
  }

  return { toggle, beacon, step, wind };
}
