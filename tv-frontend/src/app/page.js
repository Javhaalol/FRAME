
"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import MovieGrid from "./components/MovieGrid";
import useMovieLists from "./lib/useMovieLists";
import { API_URL } from "./lib/api";

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loadingMovies, setLoadingMovies] = useState(true);
  const [error, setError] = useState("");

  const {
    saved,
    watched,
    toggleSaved,
    toggleWatched,
    ready,
  } = useMovieLists();

  // Fetch movies from Neon Database through Backend API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchMovies() {
      try {
        setLoadingMovies(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/movies`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load movies");
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error("Could not fetch movies");
        }

        // Convert database field names for frontend use
        const formattedMovies = data.movies.map((movie) => ({
          ...movie,
          trailerId: movie.trailer_id,
          watchUrl: movie.watch_url,
        }));

        setMovies(formattedMovies);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Movie fetch error:", err);
          setError("Could not load movies. Check your backend server.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingMovies(false);
        }
      }
    }

    fetchMovies();

    return () => controller.abort();
  }, []);

  const genres = useMemo(() => {
    return [
      "All",
      ...new Set(movies.map((movie) => movie.genre).filter(Boolean)),
    ];
  }, [movies]);

  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const matchesSearch = movie.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" || movie.genre === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [movies, search, activeFilter]);

  return (
    <div className="min-h-screen bg-[#09090f] text-white">
      <Sidebar />

      <main className="lg:ml-[245px]">
        <Header search={search} setSearch={setSearch} />

        <div className="px-5 py-8 md:px-10">
          <section className="mb-10 rounded-3xl border border-white/10 bg-gradient-to-r from-[#24134c] via-[#17132d] to-[#101018] p-8 md:p-12">
            <span className="mb-4 inline-block rounded-full bg-violet-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-violet-300">
              Your personal movie universe
            </span>

            <h1 className="mb-4 text-4xl font-black leading-tight md:text-6xl">
              Every story.
              <br />
              <span className="text-violet-400">One place.</span>
            </h1>

            <p className="mb-7 max-w-md text-sm leading-7 text-gray-400">
              Discover movies, explore series, and organize your watchlist.
            </p>

            <a
              href="/add"
              className="inline-flex rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold transition hover:bg-violet-500"
            >
              + Add Movie
            </a>
          </section>

          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">Discover</h2>
              <p className="mt-1 text-sm text-gray-500">
                Find your next favorite story.
              </p>
            </div>

            <div className="flex gap-4 text-sm text-gray-400">
              <span>Saved: {saved.length}</span>
              <span>Watched: {watched.length}</span>
            </div>
          </div>

          <div className="mb-8 flex flex-wrap gap-2">
            {genres.map((genre) => (
              <button
                key={genre}
                onClick={() => setActiveFilter(genre)}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  activeFilter === genre
                    ? "bg-violet-600 text-white"
                    : "border border-white/10 bg-white/[0.03] text-gray-400 hover:text-white"
                }`}
              >
                {genre}
              </button>
            ))}
          </div>

          {loadingMovies || !ready ? (
            <p className="py-12 text-center text-gray-500">
              Loading movies...
            </p>
          ) : error ? (
            <div className="py-12 text-center">
              <p className="text-red-400">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold hover:bg-violet-500"
              >
                Try Again
              </button>
            </div>
          ) : (
            <MovieGrid
              movies={filteredMovies}
              saved={saved}
              watched={watched}
              onToggleSaved={toggleSaved}
              onToggleWatched={toggleWatched}
            />
          )}
        </div>
      </main>
    </div>
  );
}
