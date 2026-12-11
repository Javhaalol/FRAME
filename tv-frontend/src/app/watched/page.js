"use client";

import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import MovieGrid from "../components/MovieGrid";
import useMovieLists from "../lib/useMovieLists";
import { fetchMovies } from "../lib/api";

export default function WatchedPage() {
  const { saved, watched, toggleSaved, toggleWatched, ready } = useMovieLists();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetchMovies(controller.signal)
      .then(setMovies)
      .catch((err) => { if (err.name !== "AbortError") setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const selectedMovies = movies.filter((movie) => watched.includes(movie.id));

  return (
    <div className="min-h-screen bg-[#09090f] text-white">
      <Sidebar />
      <main className="lg:ml-[245px]">
        <Header />
        <div className="px-5 py-10 md:px-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-violet-400">Your collection</p>
          <h1 className="text-4xl font-black">Watched Movies</h1>
          <p className="mb-8 mt-2 text-gray-400">{watched.length} titles · Your completed movies and series.</p>
          {loading || !ready ? <p className="py-12 text-center text-gray-500">Loading...</p>
            : error ? <p className="py-12 text-center text-red-400">{error}</p>
            : selectedMovies.length ? <MovieGrid movies={selectedMovies} saved={saved} watched={watched} onToggleSaved={toggleSaved} onToggleWatched={toggleWatched}/>
            : <div className="rounded-2xl border border-white/10 py-20 text-center"><h2 className="text-xl font-bold">No watched movies yet</h2><p className="mt-2 text-gray-500">Mark a title as watched to see it here.</p></div>}
        </div>
      </main>
    </div>
  );
}
