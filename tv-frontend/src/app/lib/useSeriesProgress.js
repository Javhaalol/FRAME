"use client";

import { useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "frame-series-progress";

function subscribe(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener("frame-series-progress-updated", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("frame-series-progress-updated", callback);
  };
}

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY) || "{}";
}

function getServerSnapshot() {
  return "{}";
}

function readAll() {
  try {
    const value = JSON.parse(getSnapshot());
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

function writeAll(value) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  window.dispatchEvent(new Event("frame-series-progress-updated"));
}

export default function useSeriesProgress(movieId) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const allProgress = useMemo(() => {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }, [raw]);

  const progress = allProgress[movieId] || {
    season: 1,
    episode: 1,
    totalEpisodes: "",
    watchedEpisodes: {},
  };
  const watchedEpisodes = progress.watchedEpisodes || {};

  function saveProgress(nextProgress) {
    const current = readAll();
    writeAll({
      ...current,
      [movieId]: {
        ...progress,
        ...nextProgress,
        watchedEpisodes: progress.watchedEpisodes || {},
      },
    });
  }

  function toggleEpisode(season, episode, totalEpisodes) {
    const current = readAll();
    const item = current[movieId] || progress;
    const watched = item.watchedEpisodes || {};
    const seasonKey = String(season);
    const seasonList = watched[seasonKey] || [];
    const isWatched = seasonList.includes(episode);
    const nextList = isWatched
      ? seasonList.filter((number) => number !== episode)
      : [...seasonList, episode].sort((a, b) => a - b);

    writeAll({
      ...current,
      [movieId]: {
        ...item,
        season: Number(season),
        episode: Number(episode),
        totalEpisodes: totalEpisodes === "" ? item.totalEpisodes || "" : Number(totalEpisodes),
        watchedEpisodes: { ...watched, [seasonKey]: nextList },
      },
    });
  }

  function isEpisodeWatched(season, episode) {
    return (watchedEpisodes[String(season)] || []).includes(episode);
  }

  function clearProgress() {
    const current = readAll();
    delete current[movieId];
    writeAll(current);
  }

  return { progress, saveProgress, toggleEpisode, isEpisodeWatched, clearProgress };
}
