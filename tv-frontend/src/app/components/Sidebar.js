"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Bookmark, CheckCircle, PlusCircle, Clapperboard, UserRound } from "lucide-react";

const links = [
  { name: "Discover", href: "/", icon: Compass },
  { name: "Watchlist", href: "/watchlist", icon: Bookmark },
  { name: "Watched", href: "/watched", icon: CheckCircle },
  { name: "Add Movie", href: "/add", icon: PlusCircle },
  { name: "Account", href: "/account", icon: UserRound },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed left-0 top-0 z-50 hidden h-screen w-[245px] border-r border-white/10 bg-[#0c0c14] p-6 lg:block">
      <Link href="/" className="mb-14 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600"><Clapperboard size={21}/></div>
        <span className="text-xl font-black tracking-[0.2em]">FRAME</span>
      </Link>
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-600">Menu</p>
      <nav className="space-y-2">
        {links.map(({ name, href, icon: Icon }) => {
          const active = pathname === href;
          return <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${active ? "bg-violet-600/15 text-violet-400" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}><Icon size={19}/>{name}</Link>;
        })}
      </nav>
    </aside>
  );
}
