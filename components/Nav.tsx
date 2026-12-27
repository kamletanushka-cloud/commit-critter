import Link from "next/link";

const LINKS = [
  { href: "/", label: "Studio" },
  { href: "/evolution", label: "Evolution" },
  { href: "/saved", label: "Saved" },
  { href: "/how-it-works", label: "How it works" },
];

export default function Nav() {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5">
      <Link href="/" className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center border-[3px] border-[#2d2a45] bg-[#9be7c4] text-xl shadow-[4px_4px_0_#2d2a45]">🥚</span>
        <span>
          <span className="font-display block text-sm leading-tight sm:text-base">COMMIT CRITTER</span>
          <span className="text-xs font-bold text-[#6b6585]">feed it commits. watch it evolve.</span>
        </span>
      </Link>
      <nav className="flex flex-wrap gap-2">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="nav-pill">{link.label}</Link>
        ))}
      </nav>
    </header>
  );
}
