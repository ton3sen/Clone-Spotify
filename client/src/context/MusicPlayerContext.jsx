import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { isFirebaseConfigured, auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';

const MusicPlayerContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const MusicPlayerProvider = ({ children }) => {
  // Authentication State
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Player State
  const [songs, setSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [queue, setQueue] = useState([]);
  const [likedSongIds, setLikedSongIds] = useState(() => {
    const saved = localStorage.getItem('spotify_liked_songs');
    return saved ? JSON.parse(saved) : [];
  });

  const audioRef = useRef(null);

  // Initialize HTML5 Audio
  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.volume = volume;

    const audio = audioRef.current;

    const onTimeUpdate = () => setProgress(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onEnded = () => nextSong();

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.pause();
    };
  }, [queue, songs, currentSong]); // Re-attach listener dependencies safely

  // Handle Authentication (Firebase or Local Mock)
  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          setUser({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
            email: firebaseUser.email,
            photoUrl: firebaseUser.photoURL
          });
          const token = await firebaseUser.getIdToken();
          setAuthToken(token);
        } else {
          setUser(null);
          setAuthToken(null);
        }
        setLoadingAuth(false);
      });
      return unsubscribe;
    } else {
      // Mock user for offline mode
      const savedUser = localStorage.getItem('spotify_mock_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      setLoadingAuth(false);
    }
  }, []);

  // Sync volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Sync play/pause state
  useEffect(() => {
    if (!audioRef.current || !currentSong) return;

    if (isPlaying) {
      audioRef.current.play().catch(err => {
        console.error("Playback error:", err);
        setIsPlaying(false);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentSong]);

  // Fetch initial songs and playlists
  const fetchData = async () => {
    try {
      const songsRes = await fetch(`${API_URL}/songs`);
      const songsData = await songsRes.json();
      setSongs(songsData);

      const playlistsRes = await fetch(`${API_URL}/playlists`);
      const playlistsData = await playlistsRes.json();
      setPlaylists(playlistsData);
    } catch (error) {
      console.warn("⚠️ API offline or failed, falling back to mock UI content:", error.message);
      // Hardcoded fallback UI mock data if backend server is not running
      const mockSongsList = [
        {
          id: "mock-1",
          title: "Lover",
          artist: "Taylor Swift",
          album: "Lover",
          duration: 221,
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
          coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80"
        },
        {
          id: "mock-2",
          title: "Shape of You",
          artist: "Ed Sheeran",
          album: "÷ (Divide)",
          duration: 233,
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
          coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&q=80"
        },
        {
          id: "mock-3",
          title: "Blinding Lights",
          artist: "The Weeknd",
          album: "After Hours",
          duration: 200,
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
          coverUrl: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=500&q=80"
        }
      ];
      setSongs(mockSongsList);
      setPlaylists([
        {
          id: "playlist-1",
          name: "My Favorite Hits",
          description: "Best songs of the decade",
          coverUrl: "https://images.unsplash.com/photo-1487180142328-054b783fc471?w=500&q=80",
          songIds: ["mock-1", "mock-2"]
        }
      ]);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Save liked songs to LocalStorage
  useEffect(() => {
    localStorage.setItem('spotify_liked_songs', JSON.stringify(likedSongIds));
  }, [likedSongIds]);

  // Player Actions
  const playSong = (song) => {
    if (!song) return;
    
    if (currentSong && currentSong.id === song.id) {
      togglePlay();
      return;
    }

    if (audioRef.current) {
      audioRef.current.src = song.audioUrl;
      audioRef.current.load();
    }
    
    setCurrentSong(song);
    setIsPlaying(true);
    setProgress(0);

    // Update queue context: load all next songs from current listing
    const currentIndex = songs.findIndex(s => s.id === song.id);
    if (currentIndex !== -1) {
      setQueue(songs.slice(currentIndex + 1));
    }
  };

  const togglePlay = () => {
    if (!currentSong && songs.length > 0) {
      playSong(songs[0]);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const nextSong = () => {
    if (queue.length > 0) {
      const next = queue[0];
      const newQueue = queue.slice(1);
      setQueue(newQueue);
      
      if (audioRef.current) {
        audioRef.current.src = next.audioUrl;
        audioRef.current.load();
      }
      setCurrentSong(next);
      setIsPlaying(true);
      setProgress(0);
    } else {
      // Loop back to start or stop
      setIsPlaying(false);
      setProgress(0);
    }
  };

  const prevSong = () => {
    // Basic implementation: reset track if played > 3s, else find previous in list
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      setProgress(0);
    } else {
      const currentIndex = songs.findIndex(s => s.id === currentSong?.id);
      if (currentIndex > 0) {
        const prev = songs[currentIndex - 1];
        if (audioRef.current) {
          audioRef.current.src = prev.audioUrl;
          audioRef.current.load();
        }
        setCurrentSong(prev);
        setIsPlaying(true);
        setProgress(0);
        
        // rebuild queue
        setQueue(songs.slice(currentIndex));
      }
    }
  };

  const seek = (seconds) => {
    if (audioRef.current && currentSong) {
      audioRef.current.currentTime = seconds;
      setProgress(seconds);
    }
  };

  const handleVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
  };

  const toggleLikeSong = (songId) => {
    if (likedSongIds.includes(songId)) {
      setLikedSongIds(likedSongIds.filter(id => id !== songId));
    } else {
      setLikedSongIds([...likedSongIds, songId]);
    }
  };

  const mockLogin = (email, password) => {
    const mockUser = {
      uid: "mock-user-123",
      name: email.split('@')[0],
      email: email,
      photoUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80"
    };
    setUser(mockUser);
    localStorage.setItem('spotify_mock_user', JSON.stringify(mockUser));
  };

  const mockLogout = () => {
    setUser(null);
    setAuthToken(null);
    localStorage.removeItem('spotify_mock_user');
    if (isFirebaseConfigured && auth) {
      auth.signOut();
    }
  };

  return (
    <MusicPlayerContext.Provider value={{
      user,
      authToken,
      loadingAuth,
      songs,
      playlists,
      currentSong,
      isPlaying,
      volume,
      progress,
      duration,
      queue,
      likedSongIds,
      playSong,
      togglePlay,
      nextSong,
      prevSong,
      seek,
      handleVolumeChange,
      toggleLikeSong,
      mockLogin,
      mockLogout,
      refreshData: fetchData
    }}>
      {children}
    </MusicPlayerContext.Provider>
  );
};

export const useMusicPlayer = () => useContext(MusicPlayerContext);
