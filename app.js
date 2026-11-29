import { SKILLS, SKILL_BY_ID, LEVELS, LEVEL_BY_ID, makeRound } from "./skills.js";
import * as store from "./store.js";

// Screen is one value; render() switches on screen.name.
//   pick                       who's playing?
//   edit  { id? , back }       add or edit a kid (id missing = new)
//   home  { pid }              a kid's skill map
//   play  { pid, skill, queue, i, planned, rounds, firstTryCorrect, picked }
//         queue holds Questions and Teach cards; a missed Question comes back once with retry: true
//   done  { pid, skill, correct, stars }
let screen = { name: store.profiles().length ? "pick" : "edit", back: "pick" };
const app = document.getElementById("app");

const go = (s) => {
  stopSpeech();
  screen = s;
  render();
};

// ---------- sound + speech ----------
// Pick the most natural English voice installed. Premium and Enhanced voices
// (downloadable in macOS/iOS settings) sound far more human than compact ones.
const FRIENDLY = ["Joelle", "Ava", "Zoe", "Allison", "Samantha", "Evan", "Nathan", "Susan", "Google US English", "Karen", "Moira", "Daniel"];
const voiceScore = (v) => {
  const id = `${v.name} ${v.voiceURI}`.toLowerCase();
  const quality = id.includes("premium") ? 200 : id.includes("enhanced") ? 100 : 0;
  const rank = FRIENDLY.findIndex((n) => v.name.startsWith(n));
  return quality + (rank === -1 ? -1000 : 50 - rank) + (v.lang === "en-US" ? 5 : 0);
};
let voice;
const pickVoice = () => {
  const vs = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
  voice = vs.sort((a, b) => voiceScore(b) - voiceScore(a))[0];
};
speechSynthesis.onvoiceschanged = pickVoice;
pickVoice();

// Pace by reading level: younger kids get a slower voice and longer pauses.
// Pauses between phrases help more than slowing the voice, which warps it.
const PACE = {
  seed: { rate: 0.85, gap: 850 },
  sprout: { rate: 0.9, gap: 600 },
  default: { rate: 0.95, gap: 400 },
};
const currentPace = () => PACE[screen.pid && store.getProfile(screen.pid)?.level] || PACE.default;

// speak("One sentence. Another?") or speak([question, ...choices]).
// Each sentence or item is its own utterance, with a pause after it.
// A blank (___) is spoken as "blank" with a pause on each side.
let speechRun = 0;
let utterances = []; // held so Safari doesn't garbage-collect them mid-sentence
function stopSpeech() {
  speechRun++;
  utterances = [];
  speechSynthesis.cancel();
}
function speak(parts) {
  stopSpeech();
  const run = speechRun;
  const phrases = [parts].flat()
    .map((t) => t.replace(/\p{Extended_Pictographic}|\uFE0F/gu, "").replace(/ \+ /g, " plus "))
    .flatMap((t) => t.split(/(?<=[.?!])\s+/))
    .flatMap((t) => t.split(/\s*(___)\s*/).map((piece) => (piece === "___" ? "blank" : piece)))
    .filter((t) => /\w/.test(t))
    .map((t) => t.trim())
    .filter(Boolean);
  const { rate, gap } = currentPace();
  const next = (i) => {
    if (run !== speechRun || i >= phrases.length) return;
    const u = new SpeechSynthesisUtterance(phrases[i]);
    if (voice) u.voice = voice;
    u.rate = rate;
    u.pitch = 1;
    u.onend = () => setTimeout(() => next(i + 1), gap);
    utterances.push(u);
    speechSynthesis.speak(u);
  };
  next(0);
}

let audio;
function tone(freqs) {
  audio ||= new AudioContext();
  freqs.forEach((f, k) => {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = "triangle";
    o.frequency.value = f;
    const t = audio.currentTime + k * 0.12;
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.3);
  });
}
const chime = () => tone([660, 880, 1175]);
const thud = () => tone([220, 180]);

// ---------- tiny DOM helper ----------
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "style") el.style.cssText = v;
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}

const stars = (n, of = 3) => "★".repeat(n) + "☆".repeat(of - n);
const PRAISE = ["Great job!", "You got it!", "Awesome!", "Super!", "Way to go!", "Nice work!"];
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const levelText = (id) => `${LEVEL_BY_ID[id].icon} ${LEVEL_BY_ID[id].name}`;

// ---------- screens ----------
const views = {
  pick() {
    return h("main", { class: "center" },
      h("h1", {}, "🌱 Word Sprouts"),
      h("p", { class: "sub" }, "Who's playing?"),
      h("div", { class: "kids" },
        store.profiles().map((p) =>
          h("button", { class: "kid", style: `--c:${p.color}`, onclick: () => go({ name: "home", pid: p.id }) },
            h("span", { class: "avatar" }, p.avatar),
            h("span", { class: "kid-name" }, p.name),
            h("span", { class: "grade" }, levelText(p.level)),
            h("span", { class: "kid-stars" }, `★ ${store.totalStars(p)}`)))),
      h("button", { class: "link", onclick: () => go({ name: "edit", back: "pick" }) }, "+ New player"));
  },

  edit({ id, back }) {
    const p = id ? store.getProfile(id) : null;
    let avatar = p?.avatar || store.AVATARS[store.profiles().length % store.AVATARS.length];
    let color = p?.color || store.COLORS[store.profiles().length % store.COLORS.length];
    let level = p?.level || store.profiles().at(-1)?.level || "sprout";
    const levelList = h("div", { class: "levels" });
    const name = h("input", { class: "name-input", placeholder: "Name", maxlength: "16", value: p?.name || "" });
    const avatarRow = h("div", { class: "swatches" });
    const colorRow = h("div", { class: "swatches" });
    const paint = () => {
      avatarRow.replaceChildren(...store.AVATARS.map((a) =>
        h("button", { class: "swatch" + (a === avatar ? " on" : ""), onclick: () => { avatar = a; paint(); } }, a)));
      colorRow.replaceChildren(...store.COLORS.map((c) =>
        h("button", { class: "swatch dot" + (c === color ? " on" : ""), style: `background:${c}`, onclick: () => { color = c; paint(); } })));
      levelList.replaceChildren(...LEVELS.map((l) =>
        h("button", { class: "level" + (l.id === level ? " on" : ""), onclick: () => { level = l.id; paint(); } },
          h("span", { class: "level-icon" }, l.icon),
          h("span", {}, h("strong", {}, l.name), h("small", {}, l.blurb)))));
    };
    paint();
    const saveIt = () => {
      const n = name.value.trim();
      if (!n) return name.focus();
      if (p) store.updateProfile(p.id, { name: n, avatar, color, level });
      else store.addProfile(n, avatar, color, level);
      go(store.profiles().length === 1 && !p ? { name: "edit", back: "pick", again: true } : { name: back, pid: p?.id });
    };
    const first = !store.profiles().length;
    return h("main", { class: "center" },
      h("h1", {}, first ? "🌱 Welcome!" : p ? "Edit player" : "New player"),
      first && h("p", { class: "sub" }, "Make a player for each kid."),
      screen.again && h("p", { class: "sub" }, "Added! Make the next one, or tap Done."),
      name, h("p", { class: "label" }, "Pick an animal"), avatarRow,
      h("p", { class: "label" }, "Pick a color"), colorRow,
      h("p", { class: "label" }, "Reading level"), levelList,
      h("div", { class: "row" },
        h("button", { class: "big", onclick: saveIt }, "Save"),
        store.profiles().length > 0 && h("button", { class: "big ghost", onclick: () => go({ name: back, pid: id }) }, screen.again ? "Done" : "Cancel")),
      p && h("button", { class: "link danger", onclick: () => {
        if (confirm(`Delete ${p.name} and all their stars? This can't be undone.`)) { store.deleteProfile(p.id); go({ name: "pick" }); }
      } }, `Delete ${p.name}`));
  },

  home({ pid }) {
    const p = store.getProfile(pid);
    return h("main", {},
      h("header", { class: "bar", style: `--c:${p.color}` },
        h("button", { class: "icon", onclick: () => go({ name: "pick" }), "aria-label": "Switch player" }, "‹"),
        h("span", { class: "avatar sm" }, p.avatar),
        h("span", { class: "bar-title" }, `Hi, ${p.name}!`, h("small", {}, levelText(p.level))),
        h("span", { class: "kid-stars" }, `★ ${store.totalStars(p)}`),
        h("button", { class: "icon", onclick: () => go({ name: "edit", id: p.id, back: "home" }), "aria-label": "Edit player" }, "✏️")),
      h("div", { class: "grid" },
        SKILLS.filter((s) => s.levels.includes(p.level)).map((s) => {
          const prog = p.progress[s.id];
          return h("button", { class: "tile", onclick: () => startRound(pid, s.id) },
            h("span", { class: "tile-icon" }, s.icon),
            h("span", { class: "tile-title" }, s.title),
            h("span", { class: "tile-stars" + (prog ? "" : " dim") }, stars(prog?.best || 0)));
        })));
  },

  play(st) {
    const q = st.queue[st.i];
    const pct = Math.min(1, st.i / st.planned) * 100;
    const bar = (onSpeak) => h("header", { class: "bar" },
      h("button", { class: "icon", onclick: () => go({ name: "home", pid: st.pid }), "aria-label": "Quit" }, "✕"),
      h("div", { class: "progress" }, h("div", { style: `width:${pct}%` })),
      h("button", { class: "icon", onclick: onSpeak, "aria-label": "Read it to me" }, "🔊"));
    if (q.teach) {
      const sayAll = () => speak(q.say);
      setTimeout(() => screen === st && sayAll(), 250);
      return h("main", { class: "play" },
        bar(sayAll),
        h("div", { class: "teach-letter", onclick: sayAll }, q.letter, h("span", {}, q.letter.toLowerCase())),
        h("div", { class: "teach-pics" },
          q.pics.map((pic) => {
            const [emoji, ...word] = pic.split(" ");
            return h("button", { class: "teach-pic", onclick: () => speak(word.join(" ")) },
              h("span", { class: "teach-emoji" }, emoji),
              h("span", {}, h("b", {}, word.join(" ")[0].toUpperCase()), word.join(" ").slice(1)));
          })),
        h("div", { class: "center" }, h("button", { class: "big", onclick: () => go({ ...st, i: st.i + 1 }) }, "Got it! ›")));
    }
    const answered = st.picked != null;
    const right = answered && st.picked === q.answer;
    const fullSay = () => speak(q.speakChoices === false ? q.say : [q.say, ...q.choices]);
    // Pre-readers hear the choices too, without tapping 🔊.
    const preReader = store.getProfile(st.pid).level === "seed";
    // Always advance from the latest state (cur), never a stale closure.
    const next = (cur) => {
      const i = cur.i + 1;
      if (i < cur.queue.length) go({ ...cur, i, picked: null });
      else {
        const correct = cur.firstTryCorrect;
        const starsWon = store.recordRound(cur.pid, cur.skill, correct, cur.rounds);
        go({ name: "done", pid: cur.pid, skill: cur.skill, correct, total: cur.rounds, stars: starsWon });
      }
    };
    const choose = (c) => {
      if (answered) return;
      const ok = c === q.answer;
      const isRetry = !!q.retry;
      const s = { ...st, picked: c };
      if (ok) {
        if (!isRetry) s.firstTryCorrect++;
        chime();
        speak(pickOne(PRAISE));
        go(s);
        setTimeout(() => screen === s && next(s), 1100);
      } else {
        thud();
        // Missed questions come back once at the end of the round.
        if (!isRetry) s.queue = [...st.queue, { ...q, retry: true }];
        speak([`The answer is ${q.answer}.`, q.explain || ""]);
        go(s);
      }
    };
    setTimeout(() => screen === st && !answered && (preReader ? fullSay() : speak(q.say)), 250);
    return h("main", { class: "play" },
      bar(fullSay),
      q.retry && h("p", { class: "retry" }, "Let's try this one again!"),
      h("h2", { class: "prompt", onclick: fullSay }, q.prompt),
      h("div", { class: "choices" + (q.choices.length > 3 && q.choices.every((c) => c.length <= 10) ? " four" : "") },
        q.choices.map((c) =>
          h("button", {
            class: "choice" +
              (answered && c === q.answer ? " right" : "") +
              (answered && c === st.picked && !right ? " wrong" : ""),
            onclick: () => choose(c),
          }, c))),
      answered && !right && h("div", { class: "explain" },
        h("p", {}, q.explain || `The answer is ${q.answer}.`),
        h("button", { class: "big", onclick: () => next(st) }, "Next ›")));
  },

  done({ pid, skill, correct, total, stars: n }) {
    const s = SKILL_BY_ID[skill];
    const msg = n === 3 ? "Amazing!" : n === 2 ? "Great work!" : "Good practice!";
    setTimeout(() => { tone([523, 659, 784, 1047]); speak(`${msg} You got ${correct} out of ${total}.`); }, 200);
    return h("main", { class: "center" },
      h("div", { class: "burst" }, s.icon),
      h("h1", {}, msg),
      h("div", { class: "big-stars" }, [0, 1, 2].map((k) => h("span", { class: k < n ? "on" : "", style: `animation-delay:${k * 0.25}s` }, "★"))),
      h("p", { class: "sub" }, `${correct} of ${total} right on the first try`),
      h("div", { class: "row" },
        h("button", { class: "big", onclick: () => startRound(pid, skill) }, "Play again"),
        h("button", { class: "big ghost", onclick: () => go({ name: "home", pid }) }, "All games")));
  },

};

function startRound(pid, skill) {
  const queue = makeRound(SKILL_BY_ID[skill]);
  const rounds = queue.filter((q) => !q.teach).length; // questions that count toward stars
  go({ name: "play", pid, skill, queue, planned: queue.length, rounds, i: 0, firstTryCorrect: 0, picked: null });
}

function render() {
  app.replaceChildren(views[screen.name](screen));
  window.scrollTo(0, 0);
}
render();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js");
}
