"use client";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export function normalizeMovie(movie) {
  return {
    ...movie,
    trailerId: movie.trailer_id || movie.trailerId || null,
    watchUrl: movie.watch_url || movie.watchUrl || null,
    tvmazeId: movie.tvmaze_id || movie.tvmazeId || null,
  };
}

export async function fetchMovies(signal) {
  const response = await fetch(`${API_URL}/api/movies`, { cache: "no-store", signal });
  const data = await response.json();
  if (!response.ok || !data.success) throw new Error(data.message || "Could not load movies.");
  return (data.movies || []).map(normalizeMovie);
}

export async function fetchMovie(id, signal) {
  const response = await fetch(`${API_URL}/api/movies/${encodeURIComponent(id)}`, { cache: "no-store", signal });
  const data = await response.json();
  if (!response.ok || !data.success) throw new Error(data.message || "Movie not found.");
  return normalizeMovie(data.movie);
}
