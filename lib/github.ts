import { isRateLimited, type GithubData } from "./pet";

export class GithubError extends Error {
  kind: "not-found" | "rate-limited" | "network";
  constructor(kind: GithubError["kind"], message: string) {
    super(message);
    this.kind = kind;
  }
}

async function getJson(url: string): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  } catch {
    throw new GithubError("network", "Could not reach GitHub. Check your connection.");
  }
  if (res.status === 404) throw new GithubError("not-found", "That GitHub username does not exist.");
  if (isRateLimited(res.status, res.headers.get("x-ratelimit-remaining")))
    throw new GithubError("rate-limited", "GitHub rate limit reached (60 requests/hour without a token). Showing demo data instead.");
  if (!res.ok) throw new GithubError("network", `GitHub returned ${res.status}.`);
  return res.json();
}

export async function fetchGithubData(username: string): Promise<GithubData> {
  const u = encodeURIComponent(username.trim());
  const [profile, repos, events] = await Promise.all([
    getJson(`https://api.github.com/users/${u}`),
    getJson(`https://api.github.com/users/${u}/repos?per_page=100&sort=pushed`),
    getJson(`https://api.github.com/users/${u}/events/public?per_page=100`),
  ]);
  return {
    profile: profile as GithubData["profile"],
    repos: repos as GithubData["repos"],
    events: events as GithubData["events"],
  };
}
