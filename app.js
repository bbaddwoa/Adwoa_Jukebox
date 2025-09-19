import express from "express";
import db from "#db/client";

const app = express();

// Middleware
app.use(express.json());

// Tracks routes
app.get("/tracks", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM tracks ORDER BY id");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching tracks:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/tracks/:id", async (req, res) => {
  const { id } = req.params;

  // Validate ID is a number
  if (isNaN(parseInt(id))) {
    return res.status(400).json({ error: "ID must be a number" });
  }

  try {
    const result = await db.query("SELECT * FROM tracks WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Track not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching track:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Playlists routes
app.get("/playlists", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM playlists ORDER BY id");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching playlists:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/playlists", async (req, res) => {
  // Validate request body exists
  if (!req.body) {
    return res.status(400).json({ error: "Request body is required" });
  }

  const { name, description } = req.body;

  // Validate required fields
  if (!name || !description) {
    return res.status(400).json({ error: "Name and description are required" });
  }

  try {
    const result = await db.query(
      "INSERT INTO playlists (name, description) VALUES ($1, $2) RETURNING *",
      [name, description]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating playlist:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/playlists/:id", async (req, res) => {
  const { id } = req.params;

  // Validate ID is a number
  if (isNaN(parseInt(id))) {
    return res.status(400).json({ error: "ID must be a number" });
  }

  try {
    const result = await db.query("SELECT * FROM playlists WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching playlist:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Playlist tracks routes
app.get("/playlists/:id/tracks", async (req, res) => {
  const { id } = req.params;

  // Validate ID is a number
  if (isNaN(parseInt(id))) {
    return res.status(400).json({ error: "ID must be a number" });
  }

  try {
    // Check if playlist exists
    const playlistCheck = await db.query(
      "SELECT id FROM playlists WHERE id = $1",
      [id]
    );
    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    // Get all tracks in the playlist
    const result = await db.query(
      `
      SELECT t.* 
      FROM tracks t
      JOIN playlists_tracks pt ON t.id = pt.track_id
      WHERE pt.playlist_id = $1
      ORDER BY t.id
    `,
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching playlist tracks:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/playlists/:id/tracks", async (req, res) => {
  const { id } = req.params;

  // Validate playlist ID is a number
  if (isNaN(parseInt(id))) {
    return res.status(400).json({ error: "Playlist ID must be a number" });
  }

  // Validate request body exists
  if (!req.body) {
    return res.status(400).json({ error: "Request body is required" });
  }

  const { trackId } = req.body;

  // Validate trackId exists
  if (trackId === undefined) {
    return res.status(400).json({ error: "trackId is required" });
  }

  // Validate trackId is a number
  if (isNaN(parseInt(trackId))) {
    return res.status(400).json({ error: "trackId must be a number" });
  }

  try {
    // Check if playlist exists
    const playlistCheck = await db.query(
      "SELECT id FROM playlists WHERE id = $1",
      [id]
    );
    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    // Check if track exists
    const trackCheck = await db.query("SELECT id FROM tracks WHERE id = $1", [
      trackId,
    ]);
    if (trackCheck.rows.length === 0) {
      return res.status(400).json({ error: "Track does not exist" });
    }

    // Check if track is already in playlist (due to unique constraint)
    const existingRelation = await db.query(
      "SELECT id FROM playlists_tracks WHERE playlist_id = $1 AND track_id = $2",
      [id, trackId]
    );

    if (existingRelation.rows.length > 0) {
      return res.status(400).json({ error: "Track is already in playlist" });
    }

    // Add track to playlist
    const result = await db.query(
      "INSERT INTO playlists_tracks (playlist_id, track_id) VALUES ($1, $2) RETURNING *",
      [id, trackId]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error adding track to playlist:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default app;
