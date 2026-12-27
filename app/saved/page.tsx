"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PetSvg from "@/components/PetSvg";
import { clearSaved, loadSaved, removeCritter, type SavedCritter } from "@/lib/store";

export default function SavedPage() {
  const [saved, setSaved] = useState<SavedCritter[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage hydration
    setSaved(loadSaved());
  }, []);

  return (
    <div className="py-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="badge bg-[#ffd6ba]">CRITTER BOX</p>
          <h1 className="font-display mt-4 text-2xl leading-relaxed sm:text-3xl">SAVED CRITTERS ({saved.length})</h1>
          <p className="mt-3 max-w-xl text-lg font-bold text-[#55506e]">
            Your collection, stored only in this browser. Re-hatch any of them for fresh stats.
          </p>
        </div>
        {saved.length > 0 && (
          <button
            className="btn-pop bg-white"
            onClick={() => { clearSaved(); setSaved([]); }}
          >
            Release all
          </button>
        )}
      </div>

      {saved.length === 0 ? (
        <div className="card mt-8 p-8 text-center">
          <p className="text-5xl">🥚</p>
          <p className="mt-3 text-xl font-black">No critters saved yet.</p>
          <p className="mt-1 font-bold text-[#6b6585]">Hatch one in the studio and press “Save critter”.</p>
          <Link href="/" className="btn-pop mt-5 inline-block bg-[#9be7c4]">Go to studio</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((critter) => (
            <article key={critter.username} className="card p-4">
              <div className="pixel-grid grid place-items-center border-[3px] border-[#2d2a45] bg-[#e6f7ee] py-3">
                <PetSvg stage={critter.stage} languageColor={critter.languageColor} mood={critter.mood} size={120} bounce={false} />
              </div>
              <h2 className="mt-3 text-xl font-black">{critter.displayName}</h2>
              <p className="text-sm font-bold text-[#6b6585]">
                @{critter.username} · Lv {critter.level} {critter.stage} · {critter.xp} XP · {critter.favouriteLanguage}
              </p>
              <p className="mt-1 text-xs font-bold text-[#6b6585]">
                saved {new Date(critter.savedAt).toLocaleDateString()}
              </p>
              <div className="mt-4 flex gap-2">
                <Link href={`/?u=${encodeURIComponent(critter.username)}`} className="btn-pop bg-[#9be7c4] text-sm">Re-hatch</Link>
                <button
                  className="btn-pop bg-white text-sm"
                  onClick={() => setSaved(removeCritter(critter.username))}
                >
                  Release
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
