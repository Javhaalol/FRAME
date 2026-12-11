"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Play, Star, Trash2, Tv, Check, LoaderCircle, ExternalLink } from "lucide-react";
import { fetchMovie, API_URL } from "../../lib/api";
import useSeriesProgress from "../../lib/useSeriesProgress";

export default function MovieDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [seasons, setSeasons] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState("");
  const [seriesLoading, setSeriesLoading] = useState(false);
  const [seriesError, setSeriesError] = useState("");
  const { progress, saveProgress, toggleEpisode, isEpisodeWatched, clearProgress } = useSeriesProgress(id);

  useEffect(() => {
    const controller = new AbortController();
    fetchMovie(id, controller.signal)
      .then(setMovie)
      .catch((err) => { if (err.name !== "AbortError") setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  const isSeries = ["series", "anime", "tv", "tv series", "tv show"].includes(String(movie?.type || "").toLowerCase());
  const movieId = movie?.id;
  const movieTitle = movie?.title;
  const storedTvmazeId = movie?.tvmazeId || movie?.tvmaze_id;

  useEffect(() => {
    if (!movieId || !isSeries) return;
    const controller = new AbortController();

    async function loadEpisodeGuide() {
      setSeriesLoading(true);
      setSeriesError("");
      setSeasons([]);
      try {
        let tvmazeId = storedTvmazeId;
        if (!tvmazeId) {
          const lookupResponse = await fetch(`${API_URL}/api/tvshows/resolve?q=${encodeURIComponent(movieTitle)}`, { signal: controller.signal });
          const lookup = await lookupResponse.json();
          if (!lookupResponse.ok || !lookup.success) throw new Error(lookup.message || "Цувралын мэдээлэл олдсонгүй.");
          if (!lookup.show) throw new Error("Энэ цуврал TVmaze мэдээллийн санд яг ижил нэрээр олдсонгүй. Цувралыг дахин хайж сонгон нэмнэ үү.");
          tvmazeId = lookup.show.id;
        }

        const response = await fetch(`${API_URL}/api/tvshows/${encodeURIComponent(tvmazeId)}/seasons`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || "Ангийн жагсаалт ачаалж чадсангүй.");
        if (!data.seasons?.length) throw new Error("Энэ цувралын баталгаатай Season / Episode мэдээлэл одоогоор алга.");
        setSeasons(data.seasons);
        const firstSeason = data.seasons[0];
        setSelectedSeason((current) => data.seasons.some((season) => season.number === Number(current)) ? current : String(firstSeason.number));
      } catch (err) {
        if (err.name !== "AbortError") setSeriesError(err.message || "Цувралын ангийн мэдээллийг ачаалж чадсангүй.");
      } finally {
        if (!controller.signal.aborted) setSeriesLoading(false);
      }
    }

    loadEpisodeGuide();
    return () => controller.abort();
  }, [movieId, movieTitle, storedTvmazeId, isSeries]);

  const activeSeason = useMemo(
    () => seasons.find((season) => season.number === Number(selectedSeason)) || null,
    [seasons, selectedSeason]
  );
  const watchedCount = activeSeason
    ? activeSeason.episodes.filter((episode) => isEpisodeWatched(activeSeason.number, episode.number)).length
    : 0;

  async function handleDelete() {
    const confirmed = window.confirm(`"${movie.title}" киног FRAME-ээс бүрмөсөн устгах уу?`);
    if (!confirmed) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const response = await fetch(`${API_URL}/api/movies/${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Кино устгаж чадсангүй.");
      for (const key of ["frame-watchlist", "frame-watched"]) {
        try {
          const items = JSON.parse(localStorage.getItem(key) || "[]");
          localStorage.setItem(key, JSON.stringify(items.filter((item) => String(item) !== String(id))));
        } catch {
          localStorage.setItem(key, "[]");
        }
      }
      window.dispatchEvent(new Event("frame-lists-updated"));
      clearProgress();
      router.push("/");
      router.refresh();
    } catch (err) {
      setDeleteError(err.message || "Кино устгахад алдаа гарлаа.");
      setDeleting(false);
    }
  }

  function handleSeasonChange(value) {
    const seasonNumber = Number(value);
    const season = seasons.find((item) => item.number === seasonNumber);
    if (!season) return;
    setSelectedSeason(value);
    saveProgress({ season: seasonNumber, episode: 1, totalEpisodes: season.episodeCount });
  }

  function handleEpisodeClick(episode) {
    toggleEpisode(activeSeason.number, episode.number, activeSeason.episodeCount);
  }

  if (loading) return <main className="flex min-h-screen items-center justify-center bg-[#08090d] text-gray-400">Loading movie...</main>;
  if (!movie) return <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#08090d] text-white"><h1 className="text-3xl font-bold">{error || "Movie not found"}</h1><Link href="/" className="text-violet-400">Back to Discover</Link></main>;

  return (
    <main className="min-h-screen bg-[#08090d] text-white">
      <section className="relative min-h-[620px] bg-cover bg-center" style={{ backgroundImage: `linear-gradient(90deg,#08090d 8%,rgba(8,9,13,.82) 58%,rgba(8,9,13,.3)),url("${movie.backdrop || movie.image}")` }}>
        <div className="mx-auto max-w-7xl px-6 py-12">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white"><ArrowLeft size={18}/> Back to Discover</Link>
          <div className="mt-24 max-w-2xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-widest text-violet-400">{movie.type} · {movie.year} · {movie.genre}</p>
            <h1 className="text-5xl font-black md:text-7xl">{movie.title}</h1>
            <p className="mt-6 leading-8 text-gray-300">{movie.description || "Discover this title on FRAME."}</p>
            <p className="mt-5 flex items-center gap-2 text-yellow-400"><Star size={18} fill="currentColor"/> {Number(movie.rating || 0).toFixed(1)} / 10</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {movie.watchUrl && <a href={movie.watchUrl} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-white px-6 py-3 font-bold text-black hover:bg-violet-200">Watch Now</a>}
              <button onClick={() => setShowTrailer((value) => !value)} className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3 font-semibold hover:bg-white/10"><Play size={17}/>{showTrailer ? "Close Trailer" : "Watch Trailer"}</button>
              <button onClick={handleDelete} disabled={deleting} className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-5 py-3 font-semibold text-red-300 hover:bg-red-500/10 disabled:opacity-50"><Trash2 size={17}/>{deleting ? "Deleting..." : "Delete Movie"}</button>
            </div>
            {deleteError && <p role="alert" className="mt-4 text-sm text-red-300">{deleteError}</p>}
          </div>
        </div>
      </section>

      {isSeries && (
        <section className="mx-auto max-w-5xl px-6 py-10">
          <div className="rounded-3xl border border-white/10 bg-[#111218] p-6 md:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/15 p-3 text-violet-400"><Tv size={22}/></div>
              <div>
                <h2 className="text-2xl font-bold">Episode tracker</h2>
                <p className="mt-1 text-sm text-gray-400">Улирал болон ангийн тоог TVmaze-ийн бүртгэлээс автоматаар авлаа.</p>
              </div>
            </div>

            {seriesLoading && <div className="flex items-center gap-2 py-8 text-sm text-gray-400"><LoaderCircle size={18} className="animate-spin"/> Бодит Season / Episode мэдээлэл ачаалж байна...</div>}
            {seriesError && <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm leading-6 text-amber-200">{seriesError}</div>}

            {!seriesLoading && seasons.length > 0 && (
              <>
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                  <label className="block min-w-48 text-sm text-gray-400">Season сонгох
                    <select value={selectedSeason} onChange={(event) => handleSeasonChange(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#08090d] px-4 py-3 text-white outline-none focus:border-violet-500">
                      {seasons.map((season) => <option key={season.number} value={season.number}>Season {season.number} · {season.episodeCount} анги</option>)}
                    </select>
                  </label>
                  {activeSeason && <div className="text-right"><p className="text-2xl font-black text-white">{watchedCount} <span className="text-base font-medium text-gray-500">/ {activeSeason.episodeCount}</span></p><p className="text-xs text-gray-500">үзсэн анги</p></div>}
                </div>

                {activeSeason && (
                  <>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h3 className="text-lg font-bold">Season {activeSeason.number} — Episodes</h3>
                      <span className="text-xs text-gray-500">{activeSeason.episodeCount} бүртгэлтэй анги</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      {activeSeason.episodes.map((episode) => {
                        const watched = isEpisodeWatched(activeSeason.number, episode.number);
                        return (
                          <button key={episode.id} type="button" onClick={() => handleEpisodeClick(episode)} aria-pressed={watched} className={`flex min-h-24 flex-col items-start justify-between rounded-2xl border p-4 text-left transition ${watched ? "border-green-500/40 bg-green-500/15 text-green-300" : "border-white/10 bg-[#08090d] text-gray-300 hover:border-violet-500/60 hover:bg-violet-500/10"}`}>
                            <span className="flex w-full items-center justify-between gap-2 text-xs text-gray-500"><span>EP {episode.number}</span>{watched && <Check size={17} className="text-green-300"/>}</span>
                            <span className="mt-3 line-clamp-2 text-sm font-semibold">{episode.name}</span>
                            <span className="mt-2 text-[11px]">{watched ? "Watched" : "Mark watched"}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-4 text-xs text-gray-500">Зөвхөн мэдээллийн санд бүртгэлтэй ангиуд харагдана. Ногоон анги дээр дахин дарвал тэмдэглэгээ арилна.</p>
                  </>
                )}
              </>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5">
              <a href="https://www.tvmaze.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-violet-300">Episode data: TVmaze <ExternalLink size={12}/></a>
              <button type="button" onClick={() => { clearProgress(); }} className="text-sm text-gray-500 hover:text-red-300">Үзсэн тэмдэглэгээг арилгах</button>
            </div>
          </div>
        </section>
      )}

      {showTrailer && <section className="mx-auto max-w-5xl px-6 py-12"><h2 className="mb-5 text-2xl font-bold">{movie.title} — Trailer</h2>{movie.trailerId ? <div className="aspect-video overflow-hidden rounded-2xl"><iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(movie.trailerId)}?autoplay=1`} title={`${movie.title} trailer`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/></div> : <p className="text-gray-400">Энэ кинонд trailer ID нэмэгдээгүй байна.</p>}</section>}
    </main>
  );
}
