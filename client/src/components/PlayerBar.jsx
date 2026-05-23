import React from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Heart, Shuffle, Repeat } from 'lucide-react';
import { useMusicPlayer } from '../context/MusicPlayerContext';

export const PlayerBar = () => {
  const { 
    currentSong, 
    isPlaying, 
    togglePlay, 
    nextSong, 
    prevSong, 
    volume, 
    progress, 
    duration, 
    seek, 
    handleVolumeChange, 
    likedSongIds, 
    toggleLikeSong 
  } = useMusicPlayer();

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const isLiked = currentSong && likedSongIds.includes(currentSong.id);

  return (
    <div className="player-bar glass" style={{
      gridArea: 'player',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      borderRadius: '8px',
      height: '100%',
      zIndex: 10
    }}>
      {/* Current Song Details */}
      <div className="song-details" style={{ display: 'flex', alignItems: 'center', gap: '14px', width: '30%', minWidth: '180px' }}>
        {currentSong ? (
          <>
            <img 
              src={currentSong.coverUrl} 
              alt={currentSong.title} 
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '6px',
                objectFit: 'cover',
                boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                animation: isPlaying ? 'pulseGlow 2s infinite alternate' : 'none'
              }} 
            />
            <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentSong.title}
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentSong.artist}
              </span>
            </div>
            
            <button 
              onClick={() => toggleLikeSong(currentSong.id)} 
              style={{ 
                color: isLiked ? 'var(--color-primary)' : 'var(--text-secondary)',
                marginLeft: '8px',
                transition: 'transform 0.1s'
              }}
              onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.8)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
            >
              <Heart size={18} fill={isLiked ? 'var(--color-primary)' : 'transparent'} />
            </button>

            {/* Micro-animation: Soundwave */}
            {isPlaying && (
              <div className="music-wave" style={{ marginLeft: '12px' }}>
                <div className="music-wave-bar"></div>
                <div className="music-wave-bar"></div>
                <div className="music-wave-bar"></div>
                <div className="music-wave-bar"></div>
              </div>
            )}
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '6px', background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}></div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Select a song to start listening</span>
          </div>
        )}
      </div>

      {/* Playback Controls & Progress Bar */}
      <div className="controls-and-progress" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        width: '40%'
      }}>
        {/* Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button style={{ color: 'var(--text-muted)' }} disabled><Shuffle size={16} /></button>
          <button 
            onClick={prevSong} 
            style={{ color: currentSong ? 'var(--text-secondary)' : 'var(--text-muted)' }} 
            disabled={!currentSong}
          >
            <SkipBack size={20} fill="currentColor" />
          </button>
          
          <button 
            onClick={togglePlay}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: '#fff',
              color: '#000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 10px rgba(255,255,255,0.15)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.06)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" style={{ marginLeft: '2px' }} />}
          </button>

          <button 
            onClick={nextSong} 
            style={{ color: currentSong ? 'var(--text-secondary)' : 'var(--text-muted)' }} 
            disabled={!currentSong}
          >
            <SkipForward size={20} fill="currentColor" />
          </button>
          <button style={{ color: 'var(--text-muted)' }} disabled><Repeat size={16} /></button>
        </div>

        {/* Progress Bar Slider */}
        <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '8px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', minWidth: '32px', textAlign: 'right' }}>
            {formatTime(progress)}
          </span>
          <input 
            type="range" 
            min={0}
            max={duration || 100}
            value={progress}
            onChange={(e) => seek(parseFloat(e.target.value))}
            style={{
              flex: 1,
              height: '4px',
              borderRadius: '2px',
              background: 'rgba(255,255,255,0.1)',
              outline: 'none',
              cursor: 'pointer',
              accentColor: 'var(--color-primary)'
            }}
            disabled={!currentSong}
          />
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', minWidth: '32px' }}>
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Volume & Additional utilities */}
      <div className="volume-controls" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: '12px',
        width: '30%'
      }}>
        <button style={{ color: 'var(--text-secondary)' }}>
          {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <input 
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={handleVolumeChange}
          style={{
            width: '100px',
            height: '4px',
            borderRadius: '2px',
            background: 'rgba(255,255,255,0.1)',
            outline: 'none',
            cursor: 'pointer',
            accentColor: '#fff'
          }}
        />
      </div>
    </div>
  );
};
