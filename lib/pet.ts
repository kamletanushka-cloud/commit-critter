export type Stage = "egg" | "hatchling" | "critter" | "beast" | "legend";
export type Mood = "ecstatic" | "happy" | "content" | "hungry" | "sleepy";

export interface GithubProfile {
  login: string;
  name: string | null;
  avatar_url?: string;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
}
export interface GithubRepo {
  name: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
}
export interface GithubEvent {
  type: string;
  created_at: string;
}
export interface GithubData {
  profile: GithubProfile;
  repos: GithubRepo[];
  events: GithubEvent[];
  demo?: boolean;
}

export interface PetStats {
  username: string;
  displayName: string;
  avatarUrl?: string;
  xp: number;
  level: number;
  xpInLevel: number;
  xpForNextLevel: number;
  levelProgress: number; // 0..1
  fullness: number; // 0..100, 100 = just fed by a commit
  daysSinceActive: number | null;
  streak: number;
  mood: Mood;
  stage: Stage;
  favouriteLanguage: string;
  languageColor: string;
  traits: string[];
  totalStars: number;
  totalForks: number;
  repoCount: number;
  followers: number;
  recentEvents: number;
  languages: string[];
  accountAgeDays: number;
  demo: boolean;
}

export const STAGES: { stage: Stage; label: string; minXp: number; blurb: string }[] = [
  { stage: "egg", label: "Egg", minXp: 0, blurb: "Warm, quiet, full of potential. A few commits will crack it open." },
  { stage: "hatchling", label: "Hatchling", minXp: 100, blurb: "It hatched! Tiny feet, huge appetite for green squares." },
  { stage: "critter", label: "Critter", minXp: 400, blurb: "A proper little companion. It recognises your commit messages now." },
  { stage: "beast", label: "Beast", minXp: 1200, blurb: "Horns, confidence, and a star count to match. Handle with pride." },
  { stage: "legend", label: "Legend", minXp: 3000, blurb: "Mythical. Other critters tell stories about this one." },
];

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Go: "#00ADD8",
  Rust: "#dea584",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  HTML: "#e34c26",
  CSS: "#663399",
  Shell: "#89e051",
  Dart: "#00B4AB",
  Jupyter: "#DA5B0B",
  Unknown: "#ff9eb5",
};

export function languageColor(language: string): string {
  return LANGUAGE_COLORS[language] ?? "#c4a7e7";
}

export function stageForXp(xp: number): Stage {
  let stage: Stage = "egg";
  for (const s of STAGES) if (xp >= s.minXp) stage = s.stage;
  return stage;
}

/** Level curve: level n needs 100*(n-1)^2 cumulative XP. */
export function levelForXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
}
export function xpForLevel(level: number): number {
  return 100 * (level - 1) * (level - 1);
}

export function computeXp(input: {
  followers: number;
  repoCount: number;
  totalStars: number;
  totalForks: number;
  recentEvents: number;
  streak: number;
  accountAgeDays: number;
}): number {
  return Math.round(
    input.followers * 10 +
      input.repoCount * 25 +
      input.totalStars * 15 +
      input.totalForks * 10 +
      input.recentEvents * 8 +
      input.streak * 20 +
      Math.min(input.accountAgeDays, 1825) * 0.2,
  );
}

/** Fullness decays 12 points per quiet day; a commit today = 100. */
export function fullnessForDays(daysSinceActive: number | null): number {
  if (daysSinceActive === null) return 20;
  return Math.max(0, Math.min(100, 100 - daysSinceActive * 12));
}

export function moodFor(fullness: number, streak: number, daysSinceActive: number | null): Mood {
  if (daysSinceActive !== null && daysSinceActive >= 14) return "sleepy";
  if (fullness < 40) return "hungry";
  if (streak >= 7) return "ecstatic";
  if (streak >= 3 || fullness >= 85) return "happy";
  return "content";
}

function dayKey(iso: string): string {
  return iso.slice(0, 10);
}

/** Consecutive active days ending today or yesterday (UTC dates). */
export function computeStreak(events: GithubEvent[], now: Date): number {
  const days = new Set(events.map((e) => dayKey(e.created_at)));
  let streak = 0;
  const cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (!days.has(cursor.toISOString().slice(0, 10))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!days.has(cursor.toISOString().slice(0, 10))) return 0;
  }
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function favouriteLanguage(repos: GithubRepo[]): { language: string; languages: string[] } {
  const weights = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.language || repo.fork) continue;
    weights.set(repo.language, (weights.get(repo.language) ?? 0) + 1 + repo.stargazers_count);
  }
  const languages = [...weights.entries()].sort((a, b) => b[1] - a[1]).map(([l]) => l);
  return { language: languages[0] ?? "Unknown", languages };
}

export function deriveTraits(input: {
  followers: number;
  repoCount: number;
  totalStars: number;
  streak: number;
  languages: string[];
  accountAgeDays: number;
  daysSinceActive: number | null;
  recentEvents: number;
}): string[] {
  const traits: string[] = [];
  if (input.streak >= 5) traits.push("Consistent");
  if (input.followers >= 50) traits.push("Social butterfly");
  if (input.totalStars >= 50) traits.push("Star collector");
  if (input.languages.length >= 4) traits.push("Polyglot");
  if (input.repoCount >= 20) traits.push("Prolific builder");
  if (input.accountAgeDays >= 1095) traits.push("Veteran");
  if (input.accountAgeDays < 90) traits.push("Newborn energy");
  if (input.recentEvents >= 20) traits.push("On a roll");
  if (input.daysSinceActive !== null && input.daysSinceActive >= 14) traits.push("Professional napper");
  if (traits.length === 0) traits.push("Quietly curious");
  if (traits.length === 1) traits.push("Commit-powered");
  return traits.slice(0, 5);
}

export function buildPet(data: GithubData, now: Date = new Date()): PetStats {
  const { profile, repos, events } = data;
  const ownRepos = repos.filter((r) => !r.fork);
  const totalStars = ownRepos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const totalForks = ownRepos.reduce((sum, r) => sum + r.forks_count, 0);
  const accountAgeDays = Math.max(
    0,
    Math.floor((now.getTime() - new Date(profile.created_at).getTime()) / 86400000),
  );
  const lastEvent = events.length
    ? Math.max(...events.map((e) => new Date(e.created_at).getTime()))
    : null;
  const lastPush = repos.length
    ? Math.max(...repos.map((r) => new Date(r.pushed_at).getTime()))
    : null;
  const lastActive = Math.max(lastEvent ?? 0, lastPush ?? 0) || null;
  const daysSinceActive =
    lastActive === null ? null : Math.max(0, Math.floor((now.getTime() - lastActive) / 86400000));
  const streak = computeStreak(events, now);
  const xp = computeXp({
    followers: profile.followers,
    repoCount: profile.public_repos,
    totalStars,
    totalForks,
    recentEvents: events.length,
    streak,
    accountAgeDays,
  });
  const level = levelForXp(xp);
  const xpInLevel = xp - xpForLevel(level);
  const xpForNextLevel = xpForLevel(level + 1) - xpForLevel(level);
  const fullness = fullnessForDays(daysSinceActive);
  const { language, languages } = favouriteLanguage(repos);
  return {
    username: profile.login,
    displayName: profile.name || profile.login,
    avatarUrl: profile.avatar_url,
    xp,
    level,
    xpInLevel,
    xpForNextLevel,
    levelProgress: xpForNextLevel ? xpInLevel / xpForNextLevel : 0,
    fullness,
    daysSinceActive,
    streak,
    mood: moodFor(fullness, streak, daysSinceActive),
    stage: stageForXp(xp),
    favouriteLanguage: language,
    languageColor: languageColor(language),
    traits: deriveTraits({
      followers: profile.followers,
      repoCount: profile.public_repos,
      totalStars,
      streak,
      languages,
      accountAgeDays,
      daysSinceActive,
      recentEvents: events.length,
    }),
    totalStars,
    totalForks,
    repoCount: profile.public_repos,
    followers: profile.followers,
    recentEvents: events.length,
    languages,
    accountAgeDays,
    demo: Boolean(data.demo),
  };
}

/** Sample data so the studio works offline / when the API rate-limits. Clearly labelled demo. */
export function sampleData(now: Date = new Date()): GithubData {
  const iso = (daysAgo: number, hour = 12) => {
    const d = new Date(now.getTime() - daysAgo * 86400000);
    d.setUTCHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const repos: GithubRepo[] = [
    ["poseplay", "TypeScript", 4], ["stacksleuth", "TypeScript", 3], ["reelroom", "TypeScript", 3],
    ["scamshield-upi", "TypeScript", 2], ["museboard", "TypeScript", 2], ["agent-atelier", "TypeScript", 1],
    ["paper-trail", "TypeScript", 1], ["exhibit-a", "TypeScript", 1], ["nova-ai", "TypeScript", 1],
    ["bestseller-lens", "Python", 1], ["brew-and-beyond", "Python", 0], ["voice-assistant", "Python", 0],
    ["Tanushkas-portfolio", "HTML", 1],
  ].map(([name, language, stars], i) => ({
    name: name as string,
    language: language as string,
    stargazers_count: stars as number,
    forks_count: 0,
    pushed_at: iso(Math.min(i, 3)),
    fork: false,
  }));
  const events: GithubEvent[] = [];
  for (let day = 0; day < 6; day++)
    for (let n = 0; n < 4; n++) events.push({ type: "PushEvent", created_at: iso(day, 6 + n * 3) });
  return {
    demo: true,
    profile: {
      login: "kamletanushka-cloud",
      name: "Tanushka Kamle",
      followers: 12,
      following: 8,
      public_repos: 16,
      created_at: "2024-06-01T00:00:00Z",
    },
    repos,
    events,
  };
}

/** Fallback pet shape used when GitHub is unreachable / rate-limited. */
export function fallbackPet(username: string, now: Date = new Date()): PetStats {
  const data = sampleData(now);
  data.profile = { ...data.profile, login: username || data.profile.login, name: username || data.profile.name };
  return buildPet(data, now);
}

export function isRateLimited(status: number, remaining: string | null): boolean {
  return status === 403 || status === 429 || remaining === "0";
}

export const MOOD_LABEL: Record<Mood, string> = {
  ecstatic: "Ecstatic",
  happy: "Happy",
  content: "Content",
  hungry: "Hungry — feed it a commit",
  sleepy: "Sleepy — wake it with a push",
};

export const MOOD_EMOJI: Record<Mood, string> = {
  ecstatic: "🤩",
  happy: "😊",
  content: "🙂",
  hungry: "🥺",
  sleepy: "😴",
};
