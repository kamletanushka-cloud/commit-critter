"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import PetSvg from "@/components/PetSvg";
import { buildPet, fallbackPet, sampleData, MOOD_EMOJI, MOOD_LABEL, type PetStats } from "@/lib/pet";
import { fetchGithubData, GithubError } from "@/lib/github";
import { saveCritter } from "@/lib/store";

function Bar({ label, value, color, suffix }: { label: string; value: number; color: string; suffix: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs font-black uppercase tracking-wide">
        <span>{label}</span><span>{suffix}</span>
      </div>
      <div className="h-5 border-[3px] border-[#2d2a45] bg-[#e9e4f5]">
        <div className="h-full transition-all duration-700" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
      </div>
    </div>
  );
}

function Studio() {
  const params = useSearchParams();
  const [username, setUsername] = useState(params.get("u") ?? "kamletanushka-cloud");
  const [pet, setPet] = useState<PetStats>(() => buildPet(sampleData()));
  const [status, setStatus] = useState("Demo critter loaded — press Hatch to fetch live GitHub data.");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");
  const [saved, setSaved] = useState(false);
  const autoRan = useRef(false);

  const hatch = useCallback(async (name: string) => {
    const clean = name.trim().replace(/^@/, "");
    if (!clean) return;
    setLoading(true);
    setSaved(false);
    setStatus(`Fetching @${clean} from GitHub…`);
    try {
      const data = await fetchGithubData(clean);
      setPet(buildPet(data));
      setStatus(`Live data for @${clean} — hatched from the public GitHub API.`);
    } catch (error) {
      if (error instanceof GithubError && error.kind === "not-found") {
        setStatus(error.message);
      } else {
        setPet(fallbackPet(clean));
        setStatus(
          (error instanceof Error ? error.message : "GitHub unreachable.") +
            " Demo critter shown instead — clearly labelled, never passed off as live.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const u = params.get("u");
    if (u && !autoRan.current) {
      autoRan.current = true;
      void hatch(u);
    }
  }, [params, hatch]);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://commit-critter.vercel.app";
  const snippet = `![${pet.username}'s Commit Critter](${origin}/api/pet?username=${pet.username})`;

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("Copy failed — select and copy manually");
    }
  }

  function save() {
    saveCritter({
      username: pet.username, displayName: pet.displayName, stage: pet.stage, mood: pet.mood,
      level: pet.level, xp: pet.xp, favouriteLanguage: pet.favouriteLanguage,
      languageColor: pet.languageColor, savedAt: new Date().toISOString(),
    });
    setSaved(true);
  }

  return (
    <div>
      <section className="py-6 text-center">
        <p className="badge bg-[#ffd6ba]">INSERT USERNAME · PRESS START</p>
        <h1 className="font-display mx-auto mt-5 max-w-3xl text-2xl leading-relaxed sm:text-4xl sm:leading-relaxed">
          YOUR GITHUB HAS A PET NOW
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg font-bold text-[#55506e]">
          It eats commits, grows with your stars, sleeps when you stop pushing,
          and evolves from egg to legend. Whose critter shall we hatch?
        </p>
        <form
          className="mx-auto mt-6 flex max-w-xl flex-col gap-3 sm:flex-row"
          onSubmit={(e) => { e.preventDefault(); void hatch(username); }}
        >
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="github username"
            aria-label="GitHub username"
            className="w-full border-[3px] border-[#2d2a45] bg-white px-4 py-3 text-lg font-black shadow-[4px_4px_0_#2d2a45] outline-none"
          />
          <button type="submit" disabled={loading} className="btn-pop shrink-0 bg-[#9be7c4] text-lg">
            {loading ? "Hatching…" : "🥚 Hatch"}
          </button>
        </form>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {["kamletanushka-cloud", "torvalds", "gaearon", "sindresorhus"].map((name) => (
            <button key={name} onClick={() => { setUsername(name); void hatch(name); }} className="badge bg-white hover:bg-[#c4a7e7]">
              @{name}
            </button>
          ))}
          <button
            onClick={() => { setPet(buildPet(sampleData())); setStatus("Demo critter loaded (sample data, no API call)."); }}
            className="badge bg-[#ffd6ba] hover:bg-[#ffb3c7]"
          >
            ▶ demo mode
          </button>
        </div>
        <p className="mx-auto mt-4 max-w-xl text-sm font-bold text-[#6b6585]" role="status">{status}</p>
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        {/* Handheld console */}
        <div className="card bg-[#c4a7e7] p-4 sm:p-6" style={{ background: "#c4a7e7" }}>
          <div className="mb-3 flex items-center justify-between">
            <span className="font-display text-[10px]">CRITTER-BOY™</span>
            <span className="flex items-center gap-2 text-xs font-black">
              <span className="blink inline-block h-3 w-3 rounded-full border-2 border-[#2d2a45] bg-[#ff5d5d]" />
              {pet.demo ? "DEMO DATA" : "LIVE"}
            </span>
          </div>
          <div className="pixel-grid relative grid place-items-center border-[3px] border-[#2d2a45] bg-[#e6f7ee] px-4 py-8">
            <PetSvg stage={pet.stage} languageColor={pet.languageColor} mood={pet.mood} size={250} />
            <p className="font-display mt-2 text-xs uppercase">{pet.stage} · Lv {pet.level}</p>
          </div>
          <div className="mt-4 flex items-end justify-between px-1">
            <div className="relative h-20 w-20">
              <span className="absolute left-1/2 top-0 h-20 w-6 -translate-x-1/2 border-[3px] border-[#2d2a45] bg-[#2d2a45]" />
              <span className="absolute left-0 top-1/2 h-6 w-20 -translate-y-1/2 border-[3px] border-[#2d2a45] bg-[#2d2a45]" />
            </div>
            <div className="flex gap-3 pb-2">
              <span className="grid h-12 w-12 place-items-center rounded-full border-[3px] border-[#2d2a45] bg-[#ffb3c7] font-black shadow-[3px_3px_0_#2d2a45]">B</span>
              <span className="grid h-12 w-12 -translate-y-3 place-items-center rounded-full border-[3px] border-[#2d2a45] bg-[#9be7c4] font-black shadow-[3px_3px_0_#2d2a45]">A</span>
            </div>
          </div>
          <p className="mt-2 text-center text-xs font-black uppercase tracking-widest text-[#2d2a45]/70">
            A = commit · B = commit harder
          </p>
        </div>

        {/* Stats */}
        <div className="card p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-3xl font-black">{pet.displayName}</h2>
              <p className="font-bold text-[#6b6585]">
                @{pet.username} · {pet.repoCount} repos · {pet.followers} followers
              </p>
            </div>
            <span className="badge bg-[#ffd6ba] text-sm">{MOOD_EMOJI[pet.mood]} {MOOD_LABEL[pet.mood]}</span>
          </div>

          <div className="mt-6 grid gap-4">
            <Bar label="XP to next level" value={pet.levelProgress * 100} color="#c4a7e7" suffix={`${pet.xp} XP total`} />
            <Bar label="Fullness" value={pet.fullness} color="#8ee63a" suffix={`${pet.fullness}%`} />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
            {[
              ["🔥 streak", `${pet.streak}d`],
              ["⭐ stars", String(pet.totalStars)],
              ["🍴 last fed", pet.daysSinceActive === null ? "never" : pet.daysSinceActive === 0 ? "today" : `${pet.daysSinceActive}d ago`],
              ["🎂 account", `${Math.max(1, Math.round(pet.accountAgeDays / 30))} mo`],
            ].map(([label, value]) => (
              <div key={label} className="border-[3px] border-[#2d2a45] bg-[#fff7ec] px-2 py-3">
                <p className="text-xs font-black uppercase text-[#6b6585]">{label}</p>
                <p className="text-xl font-black">{value}</p>
              </div>
            ))}
          </div>

          <p className="mt-5 font-bold">
            Favourite food:{" "}
            <span className="badge" style={{ background: pet.languageColor, color: "#fff" }}>{pet.favouriteLanguage}</span>
            {pet.languages.length > 1 && <span className="text-[#6b6585]"> · also nibbles {pet.languages.slice(1, 4).join(", ")}</span>}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {pet.traits.map((trait) => (
              <span key={trait} className="badge bg-[#e6f7ee]">{trait}</span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={save} className="btn-pop bg-[#ffb3c7]">{saved ? "✓ Saved" : "💾 Save critter"}</button>
            <a className="btn-pop bg-white" href={`https://github.com/${pet.username}`} target="_blank" rel="noreferrer">
              View GitHub ↗
            </a>
          </div>
        </div>
      </section>

      <section className="card mt-8 p-5 sm:p-7">
        <h2 className="font-display text-sm sm:text-base">PUT IT ON YOUR PROFILE README</h2>
        <p className="mt-3 font-bold text-[#55506e]">
          This snippet renders a live SVG card of the critter — it updates as the GitHub activity changes.
        </p>
        <div className="mt-4 grid items-start gap-5 md:grid-cols-2">
          <div>
            <textarea
              readOnly value={snippet} rows={3} aria-label="Profile README markdown snippet"
              className="w-full border-[3px] border-[#2d2a45] bg-[#fff7ec] p-3 font-mono text-sm"
              onFocus={(e) => e.target.select()}
            />
            <button onClick={() => void copy(snippet, "snippet")} className="btn-pop mt-3 bg-[#9be7c4]">
              {copied === "snippet" ? "✓ Copied" : "Copy markdown"}
            </button>
            {copied && copied !== "snippet" && <p className="mt-2 text-sm font-bold">{copied}</p>}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/pet?username=${encodeURIComponent(pet.username)}`}
            alt={`${pet.username}'s Commit Critter card`}
            className="w-full max-w-[480px] border-[3px] border-[#2d2a45]"
          />
        </div>
      </section>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="py-16 text-center font-black">Warming the egg…</p>}>
      <Studio />
    </Suspense>
  );
}
