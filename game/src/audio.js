export function createAudio(state) {
  let context;
  function play(kind) {
    if (state.muted) return;
    try {
      context ??= new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === 'suspended') context.resume();
      const now = context.currentTime;
      const notes = kind === 'pickup' ? [660, 990] : kind === 'win' ? [440, 660, 880] : kind === 'tilt' ? [110] : kind === 'dial' ? [480] : kind === 'wrong' ? [170, 120] : [kind === 'metal' ? 250 : 320];
      notes.forEach((frequency, index) => {
        const oscillator = context.createOscillator(); const gain = context.createGain();
        oscillator.type = kind === 'tilt' ? 'triangle' : 'sine'; oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, now + index * 0.075);
        gain.gain.exponentialRampToValueAtTime(kind === 'tilt' ? 0.06 : 0.09, now + index * 0.075 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.075 + 0.17);
        oscillator.connect(gain).connect(context.destination); oscillator.start(now + index * 0.075); oscillator.stop(now + index * 0.075 + 0.19);
      });
    } catch { /* Browsers without WebAudio remain fully playable. */ }
  }
  return { play };
}
