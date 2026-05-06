let currentUtterance: SpeechSynthesisUtterance | null = null;

export function speak(
  text: string,
  opts: { rate?: number; pitch?: number; onEnd?: () => void; onStart?: () => void } = {}
) {
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = opts.rate ?? 0.88;
  u.pitch = opts.pitch ?? 1.15;
  u.volume = 1;

  // Pick a good voice — prefer a male English voice
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(
    (v) =>
      v.lang.startsWith("en") &&
      (v.name.toLowerCase().includes("male") ||
        v.name.toLowerCase().includes("guy") ||
        v.name.toLowerCase().includes("daniel") ||
        v.name.toLowerCase().includes("alex") ||
        v.name.toLowerCase().includes("microsoft david") ||
        v.name.toLowerCase().includes("google uk"))
  );
  if (preferred) u.voice = preferred;

  if (opts.onStart) u.onstart = opts.onStart;
  if (opts.onEnd) u.onend = opts.onEnd;
  currentUtterance = u;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  window.speechSynthesis.cancel();
  currentUtterance = null;
}

// Ensure voices are loaded (async on Chrome)
export function initVoices(): Promise<void> {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) { resolve(); return; }
    window.speechSynthesis.onvoiceschanged = () => resolve();
  });
}
