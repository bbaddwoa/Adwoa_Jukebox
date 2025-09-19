-- Drop tables if they exist (in reverse order due to foreign key constraints)
DROP TABLE IF EXISTS playlists_tracks;
DROP TABLE IF EXISTS playlists;
DROP TABLE IF EXISTS tracks;

-- Create playlists table
CREATE TABLE playlists (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL
);

-- Create tracks table
CREATE TABLE tracks (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    duration_ms INTEGER NOT NULL
);

-- Create playlists_tracks junction table
CREATE TABLE playlists_tracks (
    id SERIAL PRIMARY KEY,
    playlist_id INTEGER NOT NULL,
    track_id INTEGER NOT NULL,
    
    -- Foreign key constraints with CASCADE DELETE
    CONSTRAINT fk_playlists_tracks_playlist
        FOREIGN KEY (playlist_id) 
        REFERENCES playlists(id) 
        ON DELETE CASCADE,
    
    CONSTRAINT fk_playlists_tracks_track
        FOREIGN KEY (track_id) 
        REFERENCES tracks(id) 
        ON DELETE CASCADE,
    
    -- Unique constraint to ensure each track can only be in a playlist once
    CONSTRAINT unique_playlist_track 
        UNIQUE (playlist_id, track_id)
);

-- Create indexes for better performance on foreign keys
CREATE INDEX idx_playlists_tracks_playlist_id ON playlists_tracks(playlist_id);
CREATE INDEX idx_playlists_tracks_track_id ON playlists_tracks(track_id);
