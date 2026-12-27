export default function HowItWorksPage() {
  return (
    <div className="py-6">
      <p className="badge bg-[#ffd6ba]">TRAINER MANUAL</p>
      <h1 className="font-display mt-4 text-2xl leading-relaxed sm:text-3xl">HOW IT WORKS</h1>
      <p className="mt-3 max-w-2xl text-lg font-bold text-[#55506e]">
        No token, no sign-in, no database. The studio calls GitHub&apos;s public REST API
        from your browser and turns the answer into a pet.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-5 sm:p-7">
          <h2 className="font-display text-sm">XP — WHAT FEEDS GROWTH</h2>
          <ul className="mt-4 grid gap-2 font-bold text-[#55506e]">
            <li>👥 Followers × 10 XP</li>
            <li>📦 Public repos × 25 XP</li>
            <li>⭐ Stars on your repos × 15 XP</li>
            <li>🍴 Forks of your repos × 10 XP</li>
            <li>⚡ Recent public events × 8 XP</li>
            <li>🔥 Current streak × 20 XP per day</li>
            <li>🎂 Account age, capped so veterans don&apos;t auto-win</li>
          </ul>
          <p className="mt-4 font-bold text-[#55506e]">
            Levels follow a square curve (level 3 = 400 XP, level 5 = 1600 XP), and evolution
            stages unlock at 100 / 400 / 1200 / 3000 XP.
          </p>
        </section>

        <section className="card p-5 sm:p-7">
          <h2 className="font-display text-sm">HUNGER, STREAKS, MOOD</h2>
          <ul className="mt-4 grid gap-2 font-bold text-[#55506e]">
            <li>🍽️ Fullness starts at 100 on an active day and drops 12 points per quiet day.</li>
            <li>📅 Streak counts consecutive UTC days with public events, ending today or yesterday.</li>
            <li>🎨 Accent colour comes from your most-starred language.</li>
            <li>🏷️ Traits (Polyglot, Star collector, Professional napper…) are derived, never stored.</li>
          </ul>
        </section>

        <section className="card p-5 sm:p-7">
          <h2 className="font-display text-sm">THE PROFILE CARD</h2>
          <p className="mt-4 font-bold text-[#55506e]">
            <code className="bg-[#fff7ec] px-1 font-mono">/api/pet?username=you</code> renders the
            critter as an SVG on the server, so it can live in a GitHub profile README. Responses
            are cached for an hour to be kind to GitHub&apos;s API.
          </p>
        </section>

        <section className="card p-5 sm:p-7">
          <h2 className="font-display text-sm">HONEST LIMITS</h2>
          <ul className="mt-4 grid gap-2 font-bold text-[#55506e]">
            <li>🚦 Unauthenticated GitHub API allows 60 requests/hour per IP. Each hatch uses 3.</li>
            <li>🥚 When rate-limited, you get clearly-labelled demo data — never fake “live” stats.</li>
            <li>👀 Only public activity counts. Private commits don&apos;t feed the critter (yet).</li>
            <li>💾 Saved critters live in your browser&apos;s localStorage. Clearing site data releases them.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
