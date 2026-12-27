import type { Mood, Stage } from "./pet";

export interface SavedCritter {
  username: string;
  displayName: string;
  stage: Stage;
  mood: Mood;
  level: number;
  xp: number;
  favouriteLanguage: string;
  languageColor: string;
  savedAt: string;
}

const KEY = "commit-critter-saved";

export function loadSaved(): SavedCritter[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedCritter[]) : [];
  } catch {
    return [];
  }
}

export function saveCritter(critter: SavedCritter): SavedCritter[] {
  const list = loadSaved().filter((c) => c.username.toLowerCase() !== critter.username.toLowerCase());
  list.unshift(critter);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 24)));
  return loadSaved();
}

export function removeCritter(username: string): SavedCritter[] {
  const list = loadSaved().filter((c) => c.username !== username);
  localStorage.setItem(KEY, JSON.stringify(list));
  return list;
}

export function clearSaved(): void {
  localStorage.removeItem(KEY);
}
