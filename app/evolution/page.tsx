import PetSvg from "@/components/PetSvg";
import { STAGES, languageColor } from "@/lib/pet";

const EXAMPLE_LANG = ["Unknown", "Python", "TypeScript", "Rust", "Go"];

export default function EvolutionPage() {
  return (
    <div className="py-6">
      <p className="badge bg-[#ffd6ba]">EVOLUTION CHART</p>
      <h1 className="font-display mt-4 text-2xl leading-relaxed sm:text-3xl">EGG → LEGEND</h1>
      <p className="mt-3 max-w-2xl text-lg font-bold text-[#55506e]">
        Every critter starts as an egg. XP from followers, repos, stars, streaks and recent
        activity pushes it through five forms — and its accent colour comes from its favourite language.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {STAGES.map((entry, i) => (
          <article key={entry.stage} className="card p-4 text-center">
            <div className="pixel-grid grid place-items-center border-[3px] border-[#2d2a45] bg-[#e6f7ee] py-4">
              <PetSvg stage={entry.stage} languageColor={languageColor(EXAMPLE_LANG[i])} mood="happy" size={130} bounce={false} />
            </div>
            <h2 className="font-display mt-4 text-xs uppercase">{entry.label}</h2>
            <p className="mt-2 text-sm font-black text-[#6b6585]">{entry.minXp}+ XP</p>
            <p className="mt-2 text-sm font-bold text-[#55506e]">{entry.blurb}</p>
            <p className="mt-3 text-xs font-black uppercase">accent: {EXAMPLE_LANG[i]}</p>
          </article>
        ))}
      </div>
      <section className="card mt-8 p-5 sm:p-7">
        <h2 className="font-display text-sm">MOODS</h2>
        <ul className="mt-4 grid gap-3 font-bold text-[#55506e] sm:grid-cols-2">
          <li>🤩 <strong className="text-[#2d2a45]">Ecstatic</strong> — 7+ day activity streak.</li>
          <li>😊 <strong className="text-[#2d2a45]">Happy</strong> — fed today, or a 3+ day streak.</li>
          <li>🙂 <strong className="text-[#2d2a45]">Content</strong> — ticking along nicely.</li>
          <li>🥺 <strong className="text-[#2d2a45]">Hungry</strong> — fullness under 40%. Feed it a commit.</li>
          <li>😴 <strong className="text-[#2d2a45]">Sleepy</strong> — 14+ quiet days. It dreams of green squares.</li>
        </ul>
      </section>
    </div>
  );
}
