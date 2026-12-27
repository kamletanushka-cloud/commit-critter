import { buildPet, fallbackPet } from "@/lib/pet";
import { petCardSvg } from "@/lib/sprite";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = (searchParams.get("username") ?? "kamletanushka-cloud").trim().replace(/^@/, "");
  let pet;
  try {
    const headers = { Accept: "application/vnd.github+json", "User-Agent": "commit-critter" };
    const u = encodeURIComponent(username);
    const [profileRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${u}`, { headers, next: { revalidate: 3600 } }),
      fetch(`https://api.github.com/users/${u}/repos?per_page=100&sort=pushed`, { headers, next: { revalidate: 3600 } }),
      fetch(`https://api.github.com/users/${u}/events/public?per_page=100`, { headers, next: { revalidate: 3600 } }),
    ]);
    if (!profileRes.ok) throw new Error(`GitHub ${profileRes.status}`);
    pet = buildPet({
      profile: await profileRes.json(),
      repos: reposRes.ok ? await reposRes.json() : [],
      events: eventsRes.ok ? await eventsRes.json() : [],
    });
  } catch {
    pet = fallbackPet(username);
  }
  return new Response(petCardSvg(pet), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
