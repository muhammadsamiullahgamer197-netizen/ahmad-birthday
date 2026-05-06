let currentUtterance: SpeechSynthesisUtterance | null = null;
let resumeInterval: ReturnType<typeof setInterval> | null = null;

// Chrome Android pauses speech after ~15s — keep nudging it
function startResumeHack() {
  stopResumeHack();
  resumeInterval = setInterval(() => {
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
  }, 5000);
}
function stopResumeHack() {
  if (resumeInterval) { clearInterval(resumeInterval); resumeInterval = null; }
}

export function speak(
  text: string,
  opts: { rate?: number; pitch?: number; onEnd?: () => void; onStart?: () => void } = {}
) {
  window.speechSynthesis.cancel();
  stopResumeHack();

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

  // Fallback timeout — mobile browsers (iOS/Chrome Android) often silently
  // swallow onend. Estimate speech duration from word count and fire callback anyway.
  const wordCount = text.trim().split(/\s+/).length;
  const estimatedMs = Math.max(2000, (wordCount / (u.rate * 2.5)) * 1000 + 800);
  let done = false;

  const fallback = setTimeout(() => {
    if (!done) {
      done = true;
      stopResumeHack();
      window.speechSynthesis.cancel();
      opts.onEnd?.();
    }
  }, estimatedMs);

  if (opts.onStart) u.onstart = opts.onStart;

  u.onend = () => {
    if (!done) {
      done = true;
      clearTimeout(fallback);
      stopResumeHack();
      opts.onEnd?.();
    }
  };

  u.onerror = () => {
    if (!done) {
      done = true;
      clearTimeout(fallback);
      stopResumeHack();
      opts.onEnd?.();
    }
  };

  currentUtterance = u;
  startResumeHack();
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  window.speechSynthesis.cancel();
  stopResumeHack();
  currentUtterance = null;
}

// Ensure voices are loaded (async on Chrome)
export function initVoices(): Promise<void> {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) { resolve(); return; }
    window.speechSynthesis.onvoiceschanged = () => resolve();
    // Fallback — some mobile browsers never fire onvoiceschanged
    setTimeout(resolve, 1500);
  });
}
