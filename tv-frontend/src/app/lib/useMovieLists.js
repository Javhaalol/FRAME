"use client";

import { useMemo, useSyncExternalStore } from "react";

function subscribe(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener("frame-lists-updated", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("frame-lists-updated", callback);
  };
}

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeList(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("frame-lists-updated"));
}

function useStoredList(key) {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key) || "[]",
    () => "[]"
  );
  return useMemo(() => {
    try {
      const value = JSON.parse(raw);
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }, [raw]);
}

export default function useMovieLists() {
  const saved = useStoredList("frame-watchlist");
  const watched = useStoredList("frame-watched");
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);

  function toggleSaved(id) {
    const current = readList("frame-watchlist");
    writeList("frame-watchlist", current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function toggleWatched(id) {
    const current = readList("frame-watched");
    writeList("frame-watched", current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  return { saved, watched, toggleSaved, toggleWatched, ready };
}
