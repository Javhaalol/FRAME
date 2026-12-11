"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus, Plus, Upload, X, Search, Check } from "lucide-react";
import { API_URL } from "../lib/api";

const initialForm = { title: "", year: "", genre: "Action", rating: "", type: "Movie", image: "", backdrop: "", description: "", trailer: "", watch_url: "", tvmaze_id: "" };
const inputClass = "w-full rounded-xl border border-white/10 bg-[#08090d] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500";

export default function AddMoviePage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [posterFile, setPosterFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tvSearch, setTvSearch] = useState("");
  const [tvResults, setTvResults] = useState([]);
  const [selectedShow, setSelectedShow] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    return () => { if (preview.startsWith("blob:")) URL.revokeObjectURL(preview); };
  }, [preview]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value, ...(name === "title" && selectedShow && value.trim() !== selectedShow.name ? { tvmaze_id: "" } : {}) }));
    if (name === "title" && selectedShow && value.trim() !== selectedShow.name) setSelectedShow(null);
    if (name === "image") { setPosterFile(null); setPreview(value); }
    if (name === "type" && value === "Movie") {
      setSelectedShow(null);
      setTvResults([]);
      setTvSearch("");
      setForm((current) => ({ ...current, tvmaze_id: "" }));
    }
  }

  function choosePoster(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("JPG, PNG эсвэл WEBP зураг сонгоно уу."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Зургийн хэмжээ 5MB-аас бага байх ёстой."); return; }
    setError("");
    setPosterFile(file);
    setPreview(URL.createObjectURL(file));
    setForm((current) => ({ ...current, image: "" }));
  }

  async function searchSeries() {
    if (tvSearch.trim().length < 2) { setSearchError("Цувралын нэрийг 2-оос дээш тэмдэгтээр оруулна уу."); return; }
    setSearching(true);
    setSearchError("");
    setSelectedShow(null);
    setForm((current) => ({ ...current, tvmaze_id: "" }));
    try {
      const response = await fetch(`${API_URL}/api/tvshows/search?q=${encodeURIComponent(tvSearch.trim())}`);
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Цуврал хайхад алдаа гарлаа.");
      setTvResults(data.results || []);
      if (!data.results?.length) setSearchError("Ийм нэртэй цуврал олдсонгүй.");
    } catch (err) {
      setSearchError(err.message || "TV мэдээллийн сантай холбогдож чадсангүй.");
    } finally {
      setSearching(false);
    }
  }

  function selectShow(show) {
    setSelectedShow(show);
    setTvResults([]);
    setForm((current) => ({
      ...current,
      title: show.name,
      year: show.year ? String(show.year) : current.year,
      genre: show.genres?.[0] || current.genre,
      image: show.image || current.image,
      backdrop: show.image || current.backdrop,
      description: show.summary || current.description,
      tvmaze_id: String(show.id),
    }));
    if (show.image) { setPosterFile(null); setPreview(show.image); }
    setSearchError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (["Series", "Anime"].includes(form.type) && !selectedShow && !form.tvmaze_id) {
      setError("Цувралынхаа нэрийг хайж, зөв үр дүнг сонгоно уу. Ингэснээр Season болон Episode-ийн тоо зөв байна.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value));
      if (posterFile) body.append("poster", posterFile);
      const response = await fetch(`${API_URL}/api/movies`, { method: "POST", body });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Кино нэмэхэд алдаа гарлаа.");
      router.push(`/movie/${data.movie.id}`);
      router.refresh();
    } catch (err) {
      setError(err.message || "Backend-тэй холбогдож чадсангүй.");
    } finally { setLoading(false); }
  }

  const isSeries = ["Series", "Anime"].includes(form.type);

  return (
    <main className="min-h-screen bg-[#08090d] px-5 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"><ArrowLeft size={18}/> Back to Discover</Link>
        <div className="mb-8"><p className="text-xs font-bold tracking-[3px] text-violet-400">YOUR COLLECTION</p><h1 className="mt-2 text-4xl font-black">Add new title</h1><p className="mt-3 text-sm text-gray-500">Кино Neon database-д хадгалагдана. Цувралын улирал, ангийн тоог албан мэдээллийн сангаас авна.</p></div>
        <form onSubmit={handleSubmit} className="grid gap-8 rounded-3xl border border-white/[0.06] bg-[#111218] p-6 md:grid-cols-[1fr_260px] md:p-9">
          <div className="space-y-5">
            <label className="block text-sm text-gray-400">Movie / Series title<input required name="title" value={form.title} onChange={updateField} placeholder="Enter title..." className={inputClass + " mt-2"}/></label>
            <div className="grid grid-cols-2 gap-4">
              <label className="text-sm text-gray-400">Release year<input required type="number" min="1888" max="2100" name="year" value={form.year} onChange={updateField} placeholder="2026" className={inputClass + " mt-2"}/></label>
              <label className="text-sm text-gray-400">Rating / 10<input type="number" min="0" max="10" step="0.1" name="rating" value={form.rating} onChange={updateField} placeholder="8.5" className={inputClass + " mt-2"}/></label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <label className="text-sm text-gray-400">Genre<select name="genre" value={form.genre} onChange={updateField} className={inputClass + " mt-2"}>{["Action","Drama","Sci-Fi","Fantasy","Thriller","Animation","Comedy","Horror","Adventure","Crime","Romance"].map((item)=><option key={item}>{item}</option>)}</select></label>
              <label className="text-sm text-gray-400">Type<select name="type" value={form.type} onChange={updateField} className={inputClass + " mt-2"}><option>Movie</option><option>Series</option><option>Anime</option></select></label>
            </div>

            {isSeries && (
              <section className="rounded-2xl border border-violet-500/20 bg-violet-500/[0.06] p-5">
                <div className="mb-3 flex items-center gap-2 font-semibold text-white"><Search size={18} className="text-violet-400"/> Цувралаа мэдээллийн сангаас сонгох</div>
                <p className="mb-3 text-xs leading-5 text-gray-400">Зөв нэрийг сонгосноор тухайн цувралын Season болон Episode-ийн бодит жагсаалтыг автоматаар авна.</p>
                <div className="flex gap-2">
                  <input value={tvSearch} onChange={(event)=>setTvSearch(event.target.value)} placeholder="Жишээ: Breaking Bad" className={inputClass}/>
                  <button type="button" onClick={() => searchSeries()} disabled={searching} className="shrink-0 rounded-xl bg-violet-600 px-4 font-bold hover:bg-violet-500 disabled:opacity-50">{searching ? "..." : "Хайх"}</button>
                </div>
                {searchError && <p className="mt-3 text-sm text-amber-300">{searchError}</p>}
                {tvResults.length > 0 && <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">{tvResults.map((show)=><button type="button" key={show.id} onClick={()=>selectShow(show)} className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#08090d] p-3 text-left hover:border-violet-500/60">{show.image ? <img src={show.image} alt="" className="h-16 w-11 rounded-lg object-cover"/> : <div className="h-16 w-11 rounded-lg bg-white/5"/>}<span className="min-w-0 flex-1"><span className="block font-semibold text-white">{show.name}</span><span className="text-xs text-gray-500">{show.year || "Year unknown"} · {(show.genres || []).join(", ")}</span></span><span className="text-xs text-violet-300">Сонгох</span></button>)}</div>}
                {selectedShow && <div className="mt-3 flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300"><Check size={17}/> {selectedShow.name} сонгогдлоо · TVmaze ID: {selectedShow.id}</div>}
              </section>
            )}

            <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><ImagePlus size={18} className="text-violet-400"/> Poster зураг</div>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold hover:bg-violet-500"><Upload size={17}/> Компьютероос зураг сонгох<input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePoster} className="hidden"/></label>
              <p className="my-3 text-center text-xs text-gray-500">эсвэл poster URL оруулах</p>
              <input type="url" name="image" value={form.image} onChange={updateField} placeholder="https://example.com/poster.jpg" className={inputClass}/>
              {posterFile && <div className="mt-3 flex items-center justify-between text-xs text-gray-400"><span className="truncate">{posterFile.name}</span><button type="button" onClick={()=>{setPosterFile(null);setPreview("");}} aria-label="Remove poster"><X size={16}/></button></div>}
            </div>
            <label className="block text-sm text-gray-400">Backdrop image URL<input type="url" name="backdrop" value={form.backdrop} onChange={updateField} placeholder="https://example.com/backdrop.jpg" className={inputClass + " mt-2"}/></label>
            <label className="block text-sm text-gray-400">Description<textarea name="description" value={form.description} onChange={updateField} rows={4} placeholder="Write a short description..." className={inputClass + " mt-2 resize-y"}/></label>
            <label className="block text-sm text-gray-400">YouTube trailer URL or ID<input name="trailer" value={form.trailer} onChange={updateField} placeholder="https://youtube.com/watch?v=..." className={inputClass + " mt-2"}/></label>
            <label className="block text-sm text-gray-400">Watch link (optional)<input type="url" name="watch_url" value={form.watch_url} onChange={updateField} placeholder="https://..." className={inputClass + " mt-2"}/></label>
            {error && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
            <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-4 font-bold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"><Plus size={19}/>{loading ? "Saving..." : "Add to FRAME"}</button>
          </div>
          <aside><p className="mb-3 text-sm font-semibold text-gray-400">Poster preview</p><div className="aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-[#08090d]">{preview ? <img src={preview} alt="Poster preview" className="h-full w-full object-cover"/> : <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-600"><ImagePlus size={34}/><span className="text-xs">No poster selected</span></div>}</div><p className="mt-3 text-xs leading-5 text-gray-500">Зураг 5MB хүртэл, JPG / PNG / WEBP форматтай байна.</p></aside>
        </form>
      </div>
    </main>
  );
}
