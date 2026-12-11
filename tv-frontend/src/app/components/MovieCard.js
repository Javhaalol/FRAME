
"use client";

import Link from "next/link";
import { Bookmark, Check } from "lucide-react";

export default function MovieCard({
  movie,
  saved,
  watched,
  onToggleSaved,
  onToggleWatched,
}) {
  return (
    <article className="group min-w-0">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#15151e]">
        <Link href={`/show/${movie.id}`} className="block">
          <div className="aspect-[2/3] overflow-hidden">
            <img
              src={movie.image}
              alt={movie.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
        </Link>

        <div className="absolute right-3 top-3 flex gap-2">
          <button
            type="button"
            onClick={onToggleSaved}
            aria-label={saved ? "Remove from watchlist" : "Add to watchlist"}
            title={saved ? "Remove from Watchlist" : "Add to Watchlist"}
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition ${
              saved
                ? "bg-violet-600 text-white"
                : "bg-black/60 text-white hover:bg-violet-600"
            }`}
          >
            <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
          </button>

          <button
            type="button"
            onClick={onToggleWatched}
            aria-label={watched ? "Remove watched status" : "Mark as watched"}
            title={watched ? "Remove Watched status" : "Mark as Watched"}
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition ${
              watched
                ? "bg-green-600 text-white"
                : "bg-black/60 text-white hover:bg-green-600"
            }`}
          >
            <Check size={18} />
          </button>
        </div>

        {watched && (
          <span className="absolute bottom-3 left-3 rounded-full bg-green-600 px-3 py-1 text-xs font-bold text-white">
            WATCHED
          </span>
        )}
      </div>

      <Link href={`/show/${movie.id}`} className="block">
        <h3 className="mt-3 truncate font-bold text-white transition hover:text-violet-400">
          {movie.title}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {movie.year} · {movie.genre}
        </p>
      </Link>
    </article>
  );
}
