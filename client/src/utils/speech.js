const SPEECH_LANG_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  or: 'or-IN',
  bn: 'bn-IN',
  te: 'te-IN',
  mr: 'mr-IN',
  ta: 'ta-IN'
};

export function speakText(text, lang = 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = SPEECH_LANG_MAP[lang] || 'en-IN';
  utter.rate = 0.92;
  window.speechSynthesis.speak(utter);
  return true;
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function listenSpeech({ lang = 'en', onResult, onError, onEnd }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    onError?.('Voice recognition is unavailable in this browser — type your answer below.');
    return null;
  }
  const rec = new SR();
  rec.lang = SPEECH_LANG_MAP[lang] || 'en-IN';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (e) => {
    const transcript = e.results?.[0]?.[0]?.transcript || '';
    onResult?.(transcript);
  };
  rec.onerror = (e) => onError?.(e.error || 'Voice capture failed');
  rec.onend = () => onEnd?.();
  rec.start();
  return rec;
}
