
"use client";

import Link from "next/link";
import { Search, Bell } from "lucide-react";
import { Show, UserButton } from "@clerk/nextjs";

export default function Header({
  search = "",
  setSearch = () => {},
}) {
  return (
    <header className="sticky top-0 z-40 flex min-h-20 items-center justify-between gap-4 border-b border-white/10 bg-[#09090f]/90 px-5 backdrop-blur-xl md:px-10">

      <Link
        href="/"
        className="text-xl font-black tracking-widest text-white lg:hidden"
      >
        FRAME
      </Link>

      <div className="flex max-w-xl flex-1 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
        <Search size={19} className="shrink-0 text-gray-400" />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search movies and series..."
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="text-gray-400 hover:text-white"
        >
          <Bell size={21} />
        </button>

        <Show when="signed-out">
          <div className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
            >
              Sign In
            </Link>

            <Link
              href="/sign-up"
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-500"
            >
              Sign Up
            </Link>
          </div>
        </Show>

        <Show when="signed-in">
          <UserButton />
        </Show>
      </div>
    </header>
  );
}
