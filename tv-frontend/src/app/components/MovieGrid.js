
"use client";

import MovieCard from "./MovieCard";

export default function MovieGrid({
  movies = [],
  saved = [],
  watched = [],
  onToggleSaved = () => {},
  onToggleWatched = () => {},
}) {
  if (!movies.length) {
    return (
      <div className="py-16 text-center text-gray-500">
        No movies found.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          saved={saved.includes(movie.id)}
          watched={watched.includes(movie.id)}
          onToggleSaved={() => onToggleSaved(movie.id)}
          onToggleWatched={() => onToggleWatched(movie.id)}
        />
      ))}
    </div>
  );
}
