import express from "express";

const router = express.Router();
const TVMAZE_API = "https://api.tvmaze.com";

async function tvmazeFetch(path) {
  const response = await fetch(`${TVMAZE_API}${path}`, {
    headers: { Accept: "application/json", "User-Agent": "FRAME-TV-Tracker/1.0" },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    const error = new Error(response.status === 404 ? "TV series not found." : "TVmaze service is temporarily unavailable.");
    error.status = response.status;
    throw error;
  }
  return response.json();
}

function cleanShow(item) {
  const show = item.show || item;
  const year = show.premiered ? Number(show.premiered.slice(0, 4)) : null;
  return {
    id: show.id,
    name: show.name,
    year,
    type: show.type,
    genres: show.genres || [],
    image: show.image?.original || show.image?.medium || null,
    summary: (show.summary || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
    url: show.url,
  };
}

router.get("/search", async (req, res) => {
  const query = String(req.query.q || "").trim();
  if (query.length < 2) return res.status(400).json({ success: false, message: "Enter at least 2 characters." });
  try {
    const results = await tvmazeFetch(`/search/shows?q=${encodeURIComponent(query)}`);
    res.json({ success: true, results: results.slice(0, 12).map(cleanShow) });
  } catch (error) {
    console.error("TVmaze search:", error);
    res.status(error.status === 404 ? 404 : 502).json({ success: false, message: error.message });
  }
});

router.get("/resolve", async (req, res) => {
  const query = String(req.query.q || "").trim();
  if (!query) return res.status(400).json({ success: false, message: "Series title is required." });
  try {
    const results = await tvmazeFetch(`/search/shows?q=${encodeURIComponent(query)}`);
    const normalized = query.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
    const exact = results.find((item) => item.show.name.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, "") === normalized);
    res.json({ success: true, show: exact ? cleanShow(exact) : null });
  } catch (error) {
    console.error("TVmaze resolve:", error);
    res.status(502).json({ success: false, message: error.message });
  }
});

router.get("/:id/seasons", async (req, res) => {
  const showId = Number(req.params.id);
  if (!Number.isInteger(showId) || showId < 1) return res.status(400).json({ success: false, message: "Invalid TVmaze show ID." });
  try {
    const episodes = await tvmazeFetch(`/shows/${showId}/episodes`);
    const grouped = new Map();
    for (const episode of episodes) {
      const seasonNumber = Number(episode.season);
      const episodeNumber = Number(episode.number);
      if (!Number.isInteger(seasonNumber) || seasonNumber < 1 || !Number.isInteger(episodeNumber) || episodeNumber < 1) continue;
      if (!grouped.has(seasonNumber)) grouped.set(seasonNumber, []);
      grouped.get(seasonNumber).push({
        id: episode.id,
        number: episodeNumber,
        name: episode.name || `Episode ${episodeNumber}`,
        airdate: episode.airdate || null,
        image: episode.image?.medium || null,
      });
    }
    const seasons = [...grouped.entries()]
      .sort(([a], [b]) => a - b)
      .map(([number, list]) => ({
        number,
        episodeCount: list.length,
        episodes: list.sort((a, b) => a.number - b.number),
      }));
    res.json({ success: true, showId, seasons });
  } catch (error) {
    console.error("TVmaze episodes:", error);
    res.status(502).json({ success: false, message: error.message || "Could not load episode guide." });
  }
});

export default router;
