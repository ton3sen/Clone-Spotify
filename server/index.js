import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup multer for memory storage (we will upload files directly to Firebase Storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // Limit: 15MB
  },
});

// Check if Firebase Service Account credentials exist
const SERVICE_ACCOUNT_PATH = process.env.FIREBASE_SERVICE_ACCOUNT || './firebase-service-account.json';
let db;
let bucket;
let isFirebaseConnected = false;

// Mock database for offline fallback mode
let mockSongs = [
  {
    id: "mock-1",
    title: "Lover",
    artist: "Taylor Swift",
    album: "Lover",
    duration: 221,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80",
    createdAt: new Date().toISOString()
  },
  {
    id: "mock-2",
    title: "Shape of You",
    artist: "Ed Sheeran",
    album: "÷ (Divide)",
    duration: 233,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&q=80",
    createdAt: new Date().toISOString()
  },
  {
    id: "mock-3",
    title: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    duration: 200,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    coverUrl: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=500&q=80",
    createdAt: new Date().toISOString()
  }
];

let mockPlaylists = [
  {
    id: "playlist-1",
    name: "My Favorite Hits",
    description: "Best songs of the decade",
    coverUrl: "https://images.unsplash.com/photo-1487180142328-054b783fc471?w=500&q=80",
    songIds: ["mock-1", "mock-2"],
    createdBy: "guest",
    createdAt: new Date().toISOString()
  }
];

try {
  let serviceAccount = null;

  if (fs.existsSync(SERVICE_ACCOUNT_PATH)) {
    serviceAccount = JSON.parse(fs.readFileSync(SERVICE_ACCOUNT_PATH, 'utf8'));
  } else if (process.env.FIREBASE_CREDENTIALS_JSON) {
    serviceAccount = JSON.parse(process.env.FIREBASE_CREDENTIALS_JSON);
  }

  if (serviceAccount && process.env.FIREBASE_STORAGE_BUCKET) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET
    });
    db = admin.firestore();
    bucket = admin.storage().bucket();
    isFirebaseConnected = true;
    console.log("🔥 Successfully connected to Firebase Admin SDK");
  } else {
    console.warn("⚠️ Firebase credentials not configured. Running in OFFLINE MOCK MODE. Setup firebase-service-account.json to connect to Firebase.");
  }
} catch (error) {
  console.error("❌ Error initializing Firebase Admin:", error.message);
  console.warn("⚠️ Falling back to OFFLINE MOCK MODE.");
}

// Middleware to check Firebase Admin token (optional for mock, mandatory for production)
const checkAuth = async (req, res, next) => {
  if (!isFirebaseConnected) {
    // If running in mock mode, bypass authentication with a mock user
    req.user = { uid: "guest", name: "Guest User", email: "guest@example.com" };
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: "Unauthorized. Missing authorization token." });
  }

  const idToken = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error("Auth Token Verification Error:", error.message);
    res.status(403).json({ error: "Forbidden. Invalid token." });
  }
};

// --- API ROUTES ---

// Healthcheck
app.get('/api/status', (req, res) => {
  res.json({
    status: "online",
    firebaseConnected: isFirebaseConnected,
    mode: isFirebaseConnected ? "firebase" : "mock-data"
  });
});

// Get all songs
app.get('/api/songs', async (req, res) => {
  try {
    if (isFirebaseConnected) {
      const snapshot = await db.collection('songs').orderBy('createdAt', 'desc').get();
      const songs = [];
      snapshot.forEach(doc => {
        songs.push({ id: doc.id, ...doc.data() });
      });
      return res.json(songs);
    } else {
      return res.json(mockSongs);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload song (Admin / Authenticated User)
app.post('/api/songs/upload', checkAuth, upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'cover', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, artist, album, duration } = req.body;
    
    if (!title || !artist) {
      return res.status(400).json({ error: "Title and Artist are required." });
    }

    const files = req.files;
    if (!files || !files.audio) {
      return res.status(400).json({ error: "Audio file (.mp3) is required." });
    }

    const audioFile = files.audio[0];
    const coverFile = files.cover ? files.cover[0] : null;

    let audioUrl = "";
    let coverUrl = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80"; // Default cover

    if (isFirebaseConnected) {
      const timestamp = Date.now();
      
      // Upload audio
      const audioFileName = `audio/${timestamp}_${path.basename(audioFile.originalname)}`;
      const audioBlob = bucket.file(audioFileName);
      const audioBlobStream = audioBlob.createWriteStream({
        metadata: { contentType: audioFile.mimetype }
      });

      const audioUploadPromise = new Promise((resolve, reject) => {
        audioBlobStream.on('error', (err) => reject(err));
        audioBlobStream.on('finish', async () => {
          await audioBlob.makePublic();
          const publicUrl = `https://storage.googleapis.com/${bucket.name}/${audioFileName}`;
          resolve(publicUrl);
        });
        audioBlobStream.end(audioFile.buffer);
      });

      audioUrl = await audioUploadPromise;

      // Upload cover if exists
      if (coverFile) {
        const coverFileName = `covers/${timestamp}_${path.basename(coverFile.originalname)}`;
        const coverBlob = bucket.file(coverFileName);
        const coverBlobStream = coverBlob.createWriteStream({
          metadata: { contentType: coverFile.mimetype }
        });

        const coverUploadPromise = new Promise((resolve, reject) => {
          coverBlobStream.on('error', (err) => reject(err));
          coverBlobStream.on('finish', async () => {
            await coverBlob.makePublic();
            const publicUrl = `https://storage.googleapis.com/${bucket.name}/${coverFileName}`;
            resolve(publicUrl);
          });
          coverBlobStream.end(coverFile.buffer);
        });

        coverUrl = await coverUploadPromise;
      }

      // Save song data to Firestore
      const songData = {
        title,
        artist,
        album: album || "Single",
        duration: parseInt(duration) || 180,
        audioUrl,
        coverUrl,
        uploadedBy: req.user.uid,
        createdAt: new Date().toISOString()
      };

      const docRef = await db.collection('songs').add(songData);
      return res.status(201).json({ id: docRef.id, ...songData });

    } else {
      // In offline mock mode, use base64 placeholders or external URLs
      const newSong = {
        id: `mock-${Date.now()}`,
        title,
        artist,
        album: album || "Single",
        duration: parseInt(duration) || 180,
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", // mock audio
        coverUrl: coverFile ? "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&q=80" : coverUrl,
        createdAt: new Date().toISOString()
      };
      mockSongs.unshift(newSong);
      return res.status(201).json(newSong);
    }

  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: error.message });
  }
});

// --- PLAYLIST ROUTES ---

// Get all playlists
app.get('/api/playlists', async (req, res) => {
  try {
    if (isFirebaseConnected) {
      const snapshot = await db.collection('playlists').get();
      const playlists = [];
      snapshot.forEach(doc => {
        playlists.push({ id: doc.id, ...doc.data() });
      });
      return res.json(playlists);
    } else {
      return res.json(mockPlaylists);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new playlist
app.post('/api/playlists', checkAuth, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Playlist name is required." });
    }

    const playlistData = {
      name,
      description: description || "",
      coverUrl: "https://images.unsplash.com/photo-1487180142328-054b783fc471?w=500&q=80",
      songIds: [],
      createdBy: req.user.uid,
      createdAt: new Date().toISOString()
    };

    if (isFirebaseConnected) {
      const docRef = await db.collection('playlists').add(playlistData);
      return res.status(201).json({ id: docRef.id, ...playlistData });
    } else {
      const newPlaylist = {
        id: `playlist-${Date.now()}`,
        ...playlistData
      };
      mockPlaylists.push(newPlaylist);
      return res.status(201).json(newPlaylist);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add song to playlist
app.post('/api/playlists/:id/add', checkAuth, async (req, res) => {
  try {
    const playlistId = req.params.id;
    const { songId } = req.body;

    if (!songId) {
      return res.status(400).json({ error: "songId is required" });
    }

    if (isFirebaseConnected) {
      const playlistRef = db.collection('playlists').doc(playlistId);
      const playlist = await playlistRef.get();
      
      if (!playlist.exists) {
        return res.status(404).json({ error: "Playlist not found." });
      }

      const songIds = playlist.data().songIds || [];
      if (songIds.includes(songId)) {
        return res.status(400).json({ error: "Song already in playlist." });
      }

      await playlistRef.update({
        songIds: [...songIds, songId]
      });

      return res.json({ success: true, songIds: [...songIds, songId] });
    } else {
      const playlist = mockPlaylists.find(p => p.id === playlistId);
      if (!playlist) {
        return res.status(404).json({ error: "Playlist not found." });
      }

      if (playlist.songIds.includes(songId)) {
        return res.status(400).json({ error: "Song already in playlist." });
      }

      playlist.songIds.push(songId);
      return res.json({ success: true, songIds: playlist.songIds });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
