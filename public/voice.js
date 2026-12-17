import { lines } from "./lines.js";
import { bulletins } from "./bulletins.js";

let audio,
  source,
  sequence = 0,
  utterance;
const buffers = new Map();
let enabled =
  localStorage.brVoice === undefined
    ? localStorage.quiet !== "1"
    : localStorage.brVoice === "1";
export const voiced = () => enabled;
const synth = window.speechSynthesis;
const localVoice = () =>
  synth
    ?.getVoices()
    .find((v) => v.localService && /^(zh([_-](CN|Hans))?|cmn)$/i.test(v.lang));
localVoice();
export function unlock(context) {
  if (!context) return;
  audio = context;
  if (context.state === "suspended") context.resume().catch(() => {});
  if (enabled) load("voice").catch(() => {});
}
function load(pack) {
  if (!buffers.has(pack)) {
    const task = fetch("/" + pack + ".mp3")
      .then((r) => {
        if (!r.ok) throw Error("语音包加载失败");
        return r.arrayBuffer();
      })
      .then((data) => audio.decodeAudioData(data));
    buffers.set(pack, task);
    task.catch(() => buffers.delete(pack));
  }
  return buffers.get(pack);
}
export function silence() {
  sequence++;
  if (source) {
    source.stop();
    source = null;
  }
  if (utterance) {
    synth.cancel();
    utterance = null;
  }
}
export function toggleVoice() {
  enabled = !enabled;
  localStorage.brVoice = enabled ? "1" : "0";
  if (!enabled) silence();
}
export function say(id, dynamic = "", actor = 0, fail = () => {}) {
  if (!enabled || document.hidden) return;
  silence();
  const ticket = sequence;
  const pack = bulletins[id] ? "bulletin" : "voice";
  const clip = bulletins[id] || lines[id];
  const fallback = () => {
    if (!audio || !clip) {
      fail();
      return;
    }
    load(pack)
      .then((buffer) => {
        if (ticket !== sequence || !enabled || document.hidden) return;
        const [start, duration] = clip;
        source = audio.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = [1, 1.04, 0.95, 1.09][actor] || 1;
        const gain = audio.createGain();
        gain.gain.value = 0.74;
        source.connect(gain).connect(audio.destination);
        source.start(0, start, duration);
      })
      .catch(() => {
        if (ticket === sequence) fail();
      });
  };
  const native = dynamic && localVoice();
  if (!native || !window.SpeechSynthesisUtterance) return fallback();
  try {
    const speech = new SpeechSynthesisUtterance(dynamic);
    speech.voice = native;
    speech.lang = native.lang;
    speech.rate = 1.1;
    speech.onerror = () => {
      if (ticket === sequence) fallback();
    };
    speech.onend = () => {
      if (ticket === sequence) utterance = null;
    };
    utterance = speech;
    synth.speak(speech);
  } catch {
    fallback();
  }
}
export function readNews(title, fail) {
  const id = Object.keys(bulletins).find((k) => bulletins[k][2] === title);
  say(id, title, 0, fail);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) silence();
});
