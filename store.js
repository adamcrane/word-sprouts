import { LEVEL_BY_ID } from "./skills.js";

// All saved data lives in one localStorage key on this device.
// Data = { version: 1, profiles: Profile[] }
// Profile = { id, name, avatar, color, level: LevelId, progress: { [skillId]: { best: 0..3, plays, lastPct } } }

const KEY = "word-sprouts:v1";

export const AVATARS = ["🦊", "🐼", "🐸", "🦁", "🐙", "🦄", "🐢", "🐝", "🦖", "🐬"];
export const COLORS = ["#ff8a5b", "#5bc0eb", "#9bc53d", "#c879ff", "#fde74c", "#ff5c8a"];
// Players saved before reading levels had a school grade; carry it over.
const LEVEL_FROM_GRADE = { PK: "seed", K: "sprout", 1: "sprout", 2: "sapling", 3: "tree", 4: "oak", 5: "oak" };

function parse(raw) {
  try {
    const d = JSON.parse(raw);
    if (d && d.version === 1 && Array.isArray(d.profiles)) {
      return {
        version: 1,
        profiles: d.profiles
          .filter((p) => p && typeof p.id === "string" && typeof p.name === "string")
          .map((p) => ({
            id: p.id,
            name: p.name,
            avatar: AVATARS.includes(p.avatar) ? p.avatar : AVATARS[0],
            color: COLORS.includes(p.color) ? p.color : COLORS[0],
            level: LEVEL_BY_ID[p.level] ? p.level : LEVEL_FROM_GRADE[p.grade] || "sprout",
            progress: p.progress && typeof p.progress === "object" ? p.progress : {},
          })),
      };
    }
  } catch {}
  return { version: 1, profiles: [] };
}

let data = parse(localStorage.getItem(KEY));
const save = () => localStorage.setItem(KEY, JSON.stringify(data));

export const profiles = () => data.profiles;
export const getProfile = (id) => data.profiles.find((p) => p.id === id);

export function addProfile(name, avatar, color, level) {
  const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2), name, avatar, color, level, progress: {} };
  data.profiles.push(p);
  save();
  return p;
}

export function updateProfile(id, fields) {
  Object.assign(getProfile(id), fields);
  save();
}

export function deleteProfile(id) {
  data.profiles = data.profiles.filter((p) => p.id !== id);
  save();
}

export function recordRound(id, skillId, correct, total) {
  const p = getProfile(id);
  const stars = correct >= total - 1 ? 3 : correct >= total - 3 ? 2 : 1;
  const prev = p.progress[skillId] || { best: 0, plays: 0, lastPct: 0 };
  p.progress[skillId] = {
    best: Math.max(prev.best, stars),
    plays: prev.plays + 1,
    lastPct: Math.round((correct / total) * 100),
  };
  save();
  return stars;
}

export const totalStars = (p) =>
  Object.values(p.progress).reduce((sum, s) => sum + (s.best || 0), 0);
