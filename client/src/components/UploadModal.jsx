import React, { useState } from 'react';
import { X, UploadCloud, FileAudio, Image as ImageIcon } from 'lucide-react';
import { useMusicPlayer } from '../context/MusicPlayerContext';

export const UploadModal = ({ isOpen, onClose }) => {
  const { authToken, refreshData } = useMusicPlayer();
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('');
  const [duration, setDuration] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  if (!isOpen) return null;

  const handleAudioChange = (e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      setAudioFile(file);
      
      // Auto fill title if empty
      if (!title) {
        const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        setTitle(nameWithoutExt);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!title || !artist || !audioFile) {
      setError('Please fill in title, artist, and select an audio file.');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('artist', artist);
    formData.append('album', album);
    formData.append('duration', duration || 180);
    formData.append('audio', audioFile);
    if (coverFile) {
      formData.append('cover', coverFile);
    }

    try {
      const headers = {};
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${API_URL}/songs/upload`, {
        method: 'POST',
        headers,
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload song');
      }

      setSuccess(true);
      setTitle('');
      setArtist('');
      setAlbum('');
      setDuration('');
      setAudioFile(null);
      setCoverFile(null);
      
      setTimeout(() => {
        onClose();
        refreshData();
      }, 1500);

    } catch (err) {
      setError(err.message || 'An error occurred during upload.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(0,0,0,0.85)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      backdropFilter: 'blur(8px)'
    }}>
      <div className="glass animate-slideup" style={{
        maxWidth: '500px',
        width: '90%',
        borderRadius: '16px',
        padding: '32px',
        position: 'relative',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        {/* Close Button */}
        <button onClick={onClose} style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-secondary)' }}>
          <X size={20} />
        </button>

        <h2 style={{ fontSize: '24px', fontWeight: 800, textAlign: 'center', marginBottom: '8px' }}>Upload Track</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '24px' }}>
          Add your custom MP3 track to the player library
        </p>

        {error && (
          <div style={{
            background: 'rgba(235, 94, 85, 0.1)',
            border: '1px solid rgba(235, 94, 85, 0.3)',
            borderRadius: '8px',
            padding: '12px',
            fontSize: '13px',
            color: '#eb5e55',
            marginBottom: '16px',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{
            background: 'rgba(29, 185, 84, 0.1)',
            border: '1px solid rgba(29, 185, 84, 0.3)',
            borderRadius: '8px',
            padding: '12px',
            fontSize: '13px',
            color: 'var(--color-primary)',
            marginBottom: '16px',
            textAlign: 'center',
            fontWeight: 600
          }}>
            🎉 Track uploaded successfully! Reloading...
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          {/* Custom File Upload Dropzone for Audio */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Audio File (.mp3) *</span>
            <label style={{
              border: '2px dashed var(--glass-border)',
              borderRadius: '8px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              background: 'rgba(255,255,255,0.01)',
              transition: 'var(--transition-fast)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
            >
              <input type="file" accept="audio/mp3" onChange={handleAudioChange} style={{ display: 'none' }} />
              <FileAudio size={32} style={{ color: audioFile ? 'var(--color-primary)' : 'var(--text-secondary)', marginBottom: '8px' }} />
              <span style={{ fontSize: '13px', fontWeight: 600, color: audioFile ? '#fff' : 'var(--text-secondary)' }}>
                {audioFile ? audioFile.name : 'Select MP3 Track'}
              </span>
              {audioFile && (
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              )}
            </label>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            {/* Title */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Title *</span>
              <input 
                type="text" 
                placeholder="Song Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  padding: '12px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-surface-hover)',
                  border: '1px solid var(--border-color)',
                  color: '#fff',
                  outline: 'none'
                }}
              />
            </div>

            {/* Artist */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Artist *</span>
              <input 
                type="text" 
                placeholder="Artist Name"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                style={{
                  padding: '12px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-surface-hover)',
                  border: '1px solid var(--border-color)',
                  color: '#fff',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            {/* Album */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Album</span>
              <input 
                type="text" 
                placeholder="Album Name"
                value={album}
                onChange={(e) => setAlbum(e.target.value)}
                style={{
                  padding: '12px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-surface-hover)',
                  border: '1px solid var(--border-color)',
                  color: '#fff',
                  outline: 'none'
                }}
              />
            </div>

            {/* Duration */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Duration (seconds)</span>
              <input 
                type="number" 
                placeholder="e.g. 180"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                style={{
                  padding: '12px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-surface-hover)',
                  border: '1px solid var(--border-color)',
                  color: '#fff',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Cover File Upload Dropzone */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Cover Art Image (Optional)</span>
            <label style={{
              border: '2px dashed var(--glass-border)',
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              cursor: 'pointer',
              background: 'rgba(255,255,255,0.01)',
              transition: 'var(--transition-fast)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
            >
              <input type="file" accept="image/*" onChange={(e) => e.target.files.length > 0 && setCoverFile(e.target.files[0])} style={{ display: 'none' }} />
              <ImageIcon size={22} style={{ color: coverFile ? 'var(--color-primary)' : 'var(--text-secondary)' }} />
              <span style={{ fontSize: '13px', fontWeight: 600, color: coverFile ? '#fff' : 'var(--text-secondary)' }}>
                {coverFile ? coverFile.name : 'Select Cover Image'}
              </span>
            </label>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ width: '100%', padding: '12px', borderRadius: '8px', marginTop: '12px' }}
            disabled={loading}
          >
            {loading ? 'Uploading and Processing...' : 'Upload Track'}
          </button>
        </form>
      </div>
    </div>
  );
};
