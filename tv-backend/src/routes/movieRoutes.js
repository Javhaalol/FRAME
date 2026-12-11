import express from "express";
import sql from "../config/database.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const router = express.Router();
const uploadDir = path.resolve(process.cwd(), "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    cb(allowed.includes(file.mimetype) ? null : new Error("Only JPG, PNG, and WEBP images are allowed."), allowed.includes(file.mimetype));
  },
});

function getYouTubeId(value = "") {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.hostname.includes("youtu.be")) return url.pathname.slice(1) || null;
    if (url.searchParams.get("v")) return url.searchParams.get("v");
    const match = url.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/);
    return match?.[1] || null;
  } catch {
    return value.trim() || null;
  }
}

function publicImageUrl(req, filename) {
  return `${req.protocol}://${req.get("host")}/uploads/${filename}`;
}

// GET all movies
router.get("/", async (_req, res) => {
  try {
    const movies = await sql`SELECT * FROM movies ORDER BY created_at DESC NULLS LAST, title ASC`;
    res.json({ success: true, count: movies.length, movies });
  } catch (error) {
    console.error("GET movies:", error);
    res.status(500).json({ success: false, message: "Failed to fetch movies." });
  }
});

// GET one movie
router.get("/:id", async (req, res) => {
  try {
    const rows = await sql`SELECT * FROM movies WHERE id = ${req.params.id} LIMIT 1`;
    if (!rows.length) return res.status(404).json({ success: false, message: "Movie not found." });
    res.json({ success: true, movie: rows[0] });
  } catch (error) {
    console.error("GET movie:", error);
    res.status(500).json({ success: false, message: "Failed to fetch movie." });
  }
});

// CREATE movie (poster can be uploaded file or image URL)
router.post("/", upload.single("poster"), async (req, res) => {
  try {
    const { title, year, genre, rating, type, image, backdrop, description, trailer, trailer_id, watch_url, tvmaze_id } = req.body;
    if (!title?.trim() || !year || !genre?.trim() || !type?.trim()) {
      return res.status(400).json({ success: false, message: "Title, year, genre and type are required." });
    }
    const poster = req.file ? publicImageUrl(req, req.file.filename) : (image || "").trim();
    if (!poster) return res.status(400).json({ success: false, message: "Upload a poster or provide a poster URL." });

    const id = crypto.randomUUID();
    const rows = await sql`
      INSERT INTO movies (id, title, year, genre, rating, type, image, backdrop, description, trailer_id, watch_url, tvmaze_id)
      VALUES (${id}, ${title.trim()}, ${Number(year)}, ${genre.trim()}, ${Number(rating) || 0}, ${type.trim()}, ${poster}, ${backdrop || poster}, ${description || ""}, ${getYouTubeId(trailer || trailer_id)}, ${watch_url || null}, ${tvmaze_id ? Number(tvmaze_id) : null})
      RETURNING *
    `;
    res.status(201).json({ success: true, message: "Movie added.", movie: rows[0] });
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    console.error("CREATE movie:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to add movie." });
  }
});

// UPDATE movie
router.put("/:id", upload.single("poster"), async (req, res) => {
  try {
    const { title, year, genre, rating, type, image, backdrop, description, trailer, trailer_id, watch_url } = req.body;
    const poster = req.file ? publicImageUrl(req, req.file.filename) : image;
    const rows = await sql`
      UPDATE movies SET
        title = COALESCE(${title || null}, title),
        year = COALESCE(${year ? Number(year) : null}, year),
        genre = COALESCE(${genre || null}, genre),
        rating = COALESCE(${rating !== undefined && rating !== "" ? Number(rating) : null}, rating),
        type = COALESCE(${type || null}, type),
        image = COALESCE(${poster || null}, image),
        backdrop = COALESCE(${backdrop || null}, backdrop),
        description = COALESCE(${description ?? null}, description),
        trailer_id = COALESCE(${trailer || trailer_id || null}, trailer_id),
        watch_url = COALESCE(${watch_url || null}, watch_url)
      WHERE id = ${req.params.id}
      RETURNING *
    `;
    if (!rows.length) return res.status(404).json({ success: false, message: "Movie not found." });
    res.json({ success: true, movie: rows[0] });
  } catch (error) {
    console.error("UPDATE movie:", error);
    res.status(500).json({ success: false, message: "Failed to update movie." });
  }
});

// DELETE movie
router.delete("/:id", async (req, res) => {
  try {
    const rows = await sql`DELETE FROM movies WHERE id = ${req.params.id} RETURNING id`;
    if (!rows.length) return res.status(404).json({ success: false, message: "Movie not found." });
    res.json({ success: true, message: "Movie deleted." });
  } catch (error) {
    console.error("DELETE movie:", error);
    res.status(500).json({ success: false, message: "Failed to delete movie." });
  }
});

export default router;
