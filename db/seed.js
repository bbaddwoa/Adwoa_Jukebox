import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  console.log("🧹 Clearing existing data...");

  // Clear existing data in reverse order due to foreign key constraints
  await db.query("DELETE FROM playlists_tracks");
  await db.query("DELETE FROM playlists");
  await db.query("DELETE FROM tracks");

  console.log("🎵 Seeding tracks...");

  // Insert 20+ tracks with realistic data
  const tracksData = [
    ["Bohemian Rhapsody", 355000],
    ["Stairway to Heaven", 482000],
    ["Hotel California", 391000],
    ["Sweet Child O' Mine", 356000],
    ["Smells Like Teen Spirit", 301000],
    ["Imagine", 183000],
    ["Billie Jean", 294000],
    ["Like a Rolling Stone", 369000],
    ["Purple Haze", 170000],
    ["Hey Jude", 431000],
    ["Thunder Road", 290000],
    ["Born to Run", 270000],
    ["Yesterday", 125000],
    ["What's Going On", 231000],
    ["Respect", 147000],
    ["Good Vibrations", 218000],
    ["God Only Knows", 178000],
    ["I Want to Hold Your Hand", 145000],
    ["Dancing Queen", 230000],
    ["Waterloo Sunset", 214000],
    ["A Day in the Life", 337000],
    ["Bridge Over Troubled Water", 295000],
  ];

  const trackInserts = tracksData.map((track, index) =>
    db.query(
      "INSERT INTO tracks (name, duration_ms) VALUES ($1, $2) RETURNING id",
      track
    )
  );

  const trackResults = await Promise.all(trackInserts);
  const trackIds = trackResults.map((result) => result.rows[0].id);
  console.log(`✅ Inserted ${trackIds.length} tracks`);

  console.log("📂 Seeding playlists...");

  // Insert 10+ playlists with variety
  const playlistsData = [
    ["Classic Rock Hits", "The greatest rock anthems of all time"],
    ["60s Nostalgia", "Take a trip back to the swinging sixties"],
    ["Beatles Collection", "The best of the Fab Four"],
    ["Chill Vibes", "Relaxing songs for any mood"],
    ["Road Trip Essentials", "Perfect songs for long drives"],
    ["Party Starters", "Get the party going with these bangers"],
    ["Acoustic Sessions", "Stripped down and intimate performances"],
    ["Golden Oldies", "Timeless classics that never get old"],
    ["Rock Legends", "Iconic tracks from rock's greatest artists"],
    ["Feel Good Favorites", "Songs guaranteed to lift your spirits"],
    ["Epic Ballads", "Emotional and powerful ballads"],
    ["Greatest Hits Mix", "A compilation of chart-topping favorites"],
  ];

  const playlistInserts = playlistsData.map((playlist) =>
    db.query(
      "INSERT INTO playlists (name, description) VALUES ($1, $2) RETURNING id",
      playlist
    )
  );

  const playlistResults = await Promise.all(playlistInserts);
  const playlistIds = playlistResults.map((result) => result.rows[0].id);
  console.log(`✅ Inserted ${playlistIds.length} playlists`);

  console.log("🔗 Creating playlist-track relationships...");

  // Create 15+ playlist_track relationships
  // Mix tracks across different playlists to create variety
  const playlistTrackRelations = [
    // Classic Rock Hits
    [playlistIds[0], trackIds[0]], // Bohemian Rhapsody
    [playlistIds[0], trackIds[1]], // Stairway to Heaven
    [playlistIds[0], trackIds[2]], // Hotel California
    [playlistIds[0], trackIds[3]], // Sweet Child O' Mine

    // 60s Nostalgia
    [playlistIds[1], trackIds[5]], // Imagine
    [playlistIds[1], trackIds[8]], // Purple Haze
    [playlistIds[1], trackIds[12]], // Yesterday
    [playlistIds[1], trackIds[15]], // Good Vibrations

    // Beatles Collection
    [playlistIds[2], trackIds[9]], // Hey Jude
    [playlistIds[2], trackIds[12]], // Yesterday
    [playlistIds[2], trackIds[17]], // I Want to Hold Your Hand
    [playlistIds[2], trackIds[20]], // A Day in the Life

    // Chill Vibes
    [playlistIds[3], trackIds[5]], // Imagine
    [playlistIds[3], trackIds[21]], // Bridge Over Troubled Water
    [playlistIds[3], trackIds[19]], // Waterloo Sunset

    // Road Trip Essentials
    [playlistIds[4], trackIds[10]], // Thunder Road
    [playlistIds[4], trackIds[11]], // Born to Run
    [playlistIds[4], trackIds[2]], // Hotel California

    // Party Starters
    [playlistIds[5], trackIds[6]], // Billie Jean
    [playlistIds[5], trackIds[18]], // Dancing Queen
    [playlistIds[5], trackIds[4]], // Smells Like Teen Spirit

    // Additional relationships for variety
    [playlistIds[6], trackIds[13]], // What's Going On
    [playlistIds[7], trackIds[14]], // Respect
    [playlistIds[8], trackIds[7]], // Like a Rolling Stone
    [playlistIds[9], trackIds[16]], // God Only Knows
    [playlistIds[10], trackIds[1]], // Stairway to Heaven
    [playlistIds[11], trackIds[0]], // Bohemian Rhapsody
  ];

  const relationshipInserts = playlistTrackRelations.map(
    ([playlistId, trackId]) =>
      db.query(
        "INSERT INTO playlists_tracks (playlist_id, track_id) VALUES ($1, $2)",
        [playlistId, trackId]
      )
  );

  await Promise.all(relationshipInserts);
  console.log(
    `✅ Created ${playlistTrackRelations.length} playlist-track relationships`
  );

  console.log("📊 Seeding summary:");

  // Get counts to verify seeding
  const trackCount = await db.query("SELECT COUNT(*) FROM tracks");
  const playlistCount = await db.query("SELECT COUNT(*) FROM playlists");
  const relationshipCount = await db.query(
    "SELECT COUNT(*) FROM playlists_tracks"
  );

  console.log(`   📀 Tracks: ${trackCount.rows[0].count}`);
  console.log(`   📂 Playlists: ${playlistCount.rows[0].count}`);
  console.log(`   🔗 Relationships: ${relationshipCount.rows[0].count}`);
}
