import { describe, expect, it } from "vitest";
import {
  buildPet, computeStreak, computeXp, fallbackPet, favouriteLanguage, fullnessForDays,
  isRateLimited, languageColor, levelForXp, moodFor, sampleData, stageForXp, xpForLevel,
  type GithubData,
} from "./pet";

const NOW = new Date("2026-12-27T12:00:00Z");
const iso = (daysAgo: number) => new Date(NOW.getTime() - daysAgo * 86400000).toISOString();

function data(overrides: Partial<GithubData["profile"]> = {}, repos: GithubData["repos"] = [], events: GithubData["events"] = []): GithubData {
  return {
    profile: {
      login: "octocat", name: "Octo Cat", followers: 0, following: 0,
      public_repos: 0, created_at: iso(30), ...overrides,
    },
    repos, events,
  };
}

describe("evolution stages", () => {
  it("starts as an egg and evolves at thresholds", () => {
    expect(stageForXp(0)).toBe("egg");
    expect(stageForXp(99)).toBe("egg");
    expect(stageForXp(100)).toBe("hatchling");
    expect(stageForXp(400)).toBe("critter");
    expect(stageForXp(1200)).toBe("beast");
    expect(stageForXp(3000)).toBe("legend");
    expect(stageForXp(99999)).toBe("legend");
  });
});

describe("levels", () => {
  it("level curve is consistent", () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(100)).toBe(2);
    expect(levelForXp(400)).toBe(3);
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(3)).toBe(400);
  });
  it("xp rewards followers, repos, stars and streaks", () => {
    const base = { followers: 0, repoCount: 0, totalStars: 0, totalForks: 0, recentEvents: 0, streak: 0, accountAgeDays: 0 };
    expect(computeXp(base)).toBe(0);
    expect(computeXp({ ...base, followers: 10 })).toBe(100);
    expect(computeXp({ ...base, totalStars: 10 })).toBeGreaterThan(computeXp({ ...base, repoCount: 1 }));
    expect(computeXp({ ...base, streak: 7 })).toBe(140);
  });
  it("account age contribution is capped", () => {
    const base = { followers: 0, repoCount: 0, totalStars: 0, totalForks: 0, recentEvents: 0, streak: 0 };
    expect(computeXp({ ...base, accountAgeDays: 10000 })).toBe(computeXp({ ...base, accountAgeDays: 1825 }));
  });
});

describe("hunger and mood", () => {
  it("fullness decays with quiet days and clamps", () => {
    expect(fullnessForDays(0)).toBe(100);
    expect(fullnessForDays(5)).toBe(40);
    expect(fullnessForDays(30)).toBe(0);
    expect(fullnessForDays(null)).toBe(20);
  });
  it("mood follows fullness, streak and sleep", () => {
    expect(moodFor(100, 0, 0)).toBe("happy");
    expect(moodFor(70, 0, 2)).toBe("content");
    expect(moodFor(30, 0, 6)).toBe("hungry");
    expect(moodFor(0, 0, 20)).toBe("sleepy");
    expect(moodFor(90, 8, 0)).toBe("ecstatic");
  });
});

describe("streaks", () => {
  it("counts consecutive days ending today", () => {
    const events = [0, 1, 2, 4].map((d) => ({ type: "PushEvent", created_at: iso(d) }));
    expect(computeStreak(events, NOW)).toBe(3);
  });
  it("counts a streak ending yesterday", () => {
    const events = [1, 2].map((d) => ({ type: "PushEvent", created_at: iso(d) }));
    expect(computeStreak(events, NOW)).toBe(2);
  });
  it("no recent activity means no streak", () => {
    expect(computeStreak([{ type: "PushEvent", created_at: iso(5) }], NOW)).toBe(0);
    expect(computeStreak([], NOW)).toBe(0);
  });
});

describe("languages", () => {
  it("favourite language is star-weighted and ignores forks", () => {
    const repos = [
      { name: "a", language: "Python", stargazers_count: 0, forks_count: 0, pushed_at: iso(1), fork: false },
      { name: "b", language: "Python", stargazers_count: 0, forks_count: 0, pushed_at: iso(1), fork: false },
      { name: "c", language: "TypeScript", stargazers_count: 10, forks_count: 0, pushed_at: iso(1), fork: false },
      { name: "d", language: "Go", stargazers_count: 99, forks_count: 0, pushed_at: iso(1), fork: true },
    ];
    const result = favouriteLanguage(repos);
    expect(result.language).toBe("TypeScript");
    expect(result.languages).not.toContain("Go");
  });
  it("unknown language falls back gracefully", () => {
    expect(favouriteLanguage([]).language).toBe("Unknown");
    expect(languageColor("Unknown")).toBeTruthy();
    expect(languageColor("Brainfuck")).toBeTruthy();
  });
});

describe("buildPet edge cases", () => {
  it("brand-new user is an egg with newborn traits", () => {
    const pet = buildPet(data({ created_at: iso(2) }), NOW);
    expect(pet.stage).toBe("egg");
    expect(pet.level).toBe(1);
    expect(pet.traits).toContain("Newborn energy");
    expect(pet.daysSinceActive).toBeNull();
  });
  it("inactive user gets a sleepy, hungry pet", () => {
    const pet = buildPet(
      data({ public_repos: 5, created_at: iso(700) },
        [{ name: "old", language: "Java", stargazers_count: 2, forks_count: 0, pushed_at: iso(40), fork: false }]),
      NOW,
    );
    expect(pet.daysSinceActive).toBe(40);
    expect(pet.fullness).toBe(0);
    expect(pet.mood).toBe("sleepy");
    expect(pet.traits).toContain("Professional napper");
  });
  it("active builder evolves beyond hatchling", () => {
    const pet = buildPet(sampleData(NOW), NOW);
    expect(pet.username).toBe("kamletanushka-cloud");
    expect(pet.demo).toBe(true);
    expect(["critter", "beast", "legend"]).toContain(pet.stage);
    expect(pet.streak).toBeGreaterThanOrEqual(5);
    expect(pet.favouriteLanguage).toBe("TypeScript");
    expect(pet.fullness).toBe(100);
  });
  it("level progress stays within 0..1", () => {
    const pet = buildPet(sampleData(NOW), NOW);
    expect(pet.levelProgress).toBeGreaterThanOrEqual(0);
    expect(pet.levelProgress).toBeLessThan(1);
  });
  it("display name falls back to login", () => {
    expect(buildPet(data({ name: null }), NOW).displayName).toBe("octocat");
  });
});

describe("fallback and rate limits", () => {
  it("fallback pet has the requested username and demo flag", () => {
    const pet = fallbackPet("someone", NOW);
    expect(pet.username).toBe("someone");
    expect(pet.demo).toBe(true);
    expect(pet.xp).toBeGreaterThan(0);
  });
  it("detects rate limiting", () => {
    expect(isRateLimited(403, null)).toBe(true);
    expect(isRateLimited(429, null)).toBe(true);
    expect(isRateLimited(200, "0")).toBe(true);
    expect(isRateLimited(200, "42")).toBe(false);
    expect(isRateLimited(404, "42")).toBe(false);
  });
});
