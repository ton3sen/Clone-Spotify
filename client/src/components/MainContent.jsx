import React, { useState } from 'react';
import { Play, Pause, Heart, Clock, Search, Music, PlusCircle, ArrowRight } from 'lucide-react';
import { useMusicPlayer } from '../context/MusicPlayerContext';

export const MainContent = ({ activeTab, setActiveTab, selectedPlaylistId }) => {
  const { 
    songs, 
    playlists, 
    currentSong, 
    isPlaying, 
    playSong, 
    likedSongIds, 
    toggleLikeSong,
    user
  } = useMusicPlayer();

  const [searchQuery, setSearchQuery] = useState('');

  // Helpers
  const formatDuration = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return "Good morning";
    if (hr < 18) return "Good afternoon";
    return "Good evening";
  };

  // Find selected playlist details
  const activePlaylist = playlists.find(p => p.id === selectedPlaylistId);
  const playlistSongs = activePlaylist 
    ? songs.filter(s => activePlaylist.songIds?.includes(s.id))
    : [];

  // Filter songs for "Liked Songs"
  const likedSongs = songs.filter(s => likedSongIds.includes(s.id));

  // Filter songs for search
  const filteredSongs = songs.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.album.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- RENDER SECTIONS ---

  // 1. HOME DASHBOARD
  const renderHome = () => (
    <div className="animate-slideup" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Hero Welcome Header */}
      <div style={{
        padding: '32px',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, rgba(29,185,84,0.15) 0%, rgba(7,7,8,0) 100%)',
        border: '1px solid rgba(255,255,255,0.03)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <span style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--color-primary)', fontWeight: 700 }}>Welcome to Antify</span>
          <h1 style={{ fontSize: '38px', fontWeight: 800, marginTop: '8px', marginBottom: '12px' }}>{getGreeting()}{user ? `, ${user.name}` : ''}</h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', fontSize: '15px', lineHeight: '1.6' }}>
            Experience stunning design, crystal clear audio streaming, and custom playlist configurations. Start listening now.
          </p>
        </div>
        {/* Subtle decorative glow */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'var(--color-primary)',
          filter: 'blur(100px)',
          opacity: 0.15
        }}></div>
      </div>

      {/* Quick Access Grid */}
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '16px' }}>Quick Play</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '12px'
        }}>
          {songs.slice(0, 6).map((song) => {
            const isSongActive = currentSong?.id === song.id;
            return (
              <div 
                key={song.id}
                onClick={() => playSong(song)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'var(--transition-fast)',
                  border: '1px solid transparent',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                  e.currentTarget.querySelector('.quick-play-btn').style.opacity = '1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  e.currentTarget.querySelector('.quick-play-btn').style.opacity = '0';
                }}
              >
                <img src={song.coverUrl} alt={song.title} style={{ width: '64px', height: '64px', objectFit: 'cover' }} />
                <div style={{ flex: 1, overflow: 'hidden', paddingRight: '45px' }}>
                  <span style={{ fontWeight: 600, fontSize: '14px', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', color: isSongActive ? 'var(--color-primary)' : '#fff' }}>
                    {song.title}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {song.artist}
                  </span>
                </div>
                {/* Floating Play Button */}
                <button 
                  className="quick-play-btn"
                  style={{
                    position: 'absolute',
                    right: '16px',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--color-primary)',
                    color: '#000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                    opacity: 0,
                    transition: 'var(--transition-fast)'
                  }}
                >
                  {isSongActive && isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" style={{ marginLeft: '1px' }} />}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Featured Songs Grid */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Recommended for you</h2>
          <button style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
            See all <ArrowRight size={14} />
          </button>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: '16px'
        }}>
          {songs.map((song) => {
            const isSongActive = currentSong?.id === song.id;
            return (
              <div 
                key={song.id}
                onClick={() => playSong(song)}
                className="glass"
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'var(--transition-normal)',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-card-hover)';
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.querySelector('.card-play-btn').style.opacity = '1';
                  e.currentTarget.querySelector('.card-play-btn').style.transform = 'translateY(0)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--glass-bg)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.querySelector('.card-play-btn').style.opacity = '0';
                  e.currentTarget.querySelector('.card-play-btn').style.transform = 'translateY(8px)';
                }}
              >
                <div style={{ position: 'relative', marginBottom: '14px' }}>
                  <img 
                    src={song.coverUrl} 
                    alt={song.title} 
                    style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', borderRadius: '8px', boxShadow: '0 8px 16px rgba(0,0,0,0.4)' }} 
                  />
                  {/* Hover Card Play Button */}
                  <button 
                    className="card-play-btn"
                    style={{
                      position: 'absolute',
                      bottom: '8px',
                      right: '8px',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: 'var(--color-primary)',
                      color: '#000',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                      opacity: 0,
                      transform: 'translateY(8px)',
                      transition: 'var(--transition-fast)'
                    }}
                  >
                    {isSongActive && isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" style={{ marginLeft: '2px' }} />}
                  </button>
                </div>
                <span style={{ fontWeight: 700, fontSize: '15px', display: 'block', marginBottom: '4px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', color: isSongActive ? 'var(--color-primary)' : '#fff' }}>
                  {song.title}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {song.artist}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // 2. SEARCH SCREEN
  const renderSearch = () => (
    <div className="animate-slideup" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Search Input Box */}
      <div style={{
        position: 'relative',
        maxWidth: '450px',
        width: '100%'
      }}>
        <input 
          type="text" 
          placeholder="What do you want to listen to?" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '14px 16px 14px 48px',
            borderRadius: '500px',
            background: 'var(--bg-surface-hover)',
            border: '1px solid var(--border-color)',
            color: '#fff',
            fontSize: '15px',
            outline: 'none',
            transition: 'var(--transition-fast)'
          }}
          onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
          onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
        />
        <Search size={20} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
      </div>

      {searchQuery ? (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>Search Results</h2>
          {filteredSongs.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filteredSongs.map((song, index) => (
                <div 
                  key={song.id}
                  onClick={() => playSong(song)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: currentSong?.id === song.id ? 'var(--bg-surface-hover)' : 'transparent',
                    transition: 'var(--transition-fast)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                  onMouseLeave={(e) => {
                    if (currentSong?.id !== song.id) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <span style={{ width: '30px', color: 'var(--text-secondary)', fontSize: '14px' }}>{index + 1}</span>
                  <img src={song.coverUrl} alt={song.title} style={{ width: '40px', height: '40px', borderRadius: '4px', marginRight: '16px', objectFit: 'cover' }} />
                  <div style={{ flex: 1 }}>
                    <span style={{ display: 'block', fontWeight: 600, fontSize: '14px', color: currentSong?.id === song.id ? 'var(--color-primary)' : '#fff' }}>{song.title}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{song.artist}</span>
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '13px', marginRight: '24px' }}>{song.album}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{formatDuration(song.duration)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--text-secondary)' }}>
              <Music size={40} style={{ marginBottom: '12px', opacity: 0.5 }} />
              <p>No songs found matching "{searchQuery}"</p>
            </div>
          )}
        </div>
      ) : (
        /* Default Search Page Categories */
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>Browse All</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '16px'
          }}>
            {[
              { name: 'Pop', color: '#e8115b' },
              { name: 'Hip-Hop', color: '#bc5900' },
              { name: 'Rock', color: '#772020' },
              { name: 'K-Pop', color: '#148a08' },
              { name: 'Chill', color: '#2d46b9' },
              { name: 'Focus', color: '#503750' }
            ].map((cat, idx) => (
              <div 
                key={idx}
                style={{
                  height: '140px',
                  borderRadius: '12px',
                  background: cat.color,
                  padding: '16px',
                  fontWeight: 800,
                  fontSize: '18px',
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                }}
              >
                {cat.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // 3. PLAYLISTS & LIKED SONGS DETAIL VIEW
  const renderTracksTable = (title, bannerBg, coverUrl, description, songList) => {
    return (
      <div className="animate-slideup" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Banner header */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '24px',
          padding: '24px 0 12px 0',
          background: `linear-gradient(to bottom, ${bannerBg} 0%, rgba(7,7,8,0) 100%)`,
          borderRadius: '12px 12px 0 0'
        }}>
          {coverUrl ? (
            <img src={coverUrl} alt={title} style={{ width: '192px', height: '192px', borderRadius: '12px', objectFit: 'cover', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }} />
          ) : (
            <div style={{
              width: '192px',
              height: '192px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #450af5 0%, #c4efd9 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(0,0,0,0.5)'
            }}>
              <Heart size={80} fill="#fff" color="#fff" />
            </div>
          )}
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Playlist</span>
            <h1 style={{ fontSize: '48px', fontWeight: 800, lineHeight: 1 }}>{title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '8px' }}>{description}</p>
            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>{songList.length} songs</span>
          </div>
        </div>

        {/* Play Banner Button */}
        {songList.length > 0 && (
          <div style={{ display: 'flex', padding: '0 8px' }}>
            <button 
              onClick={() => playSong(songList[0])}
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'var(--color-primary)',
                color: '#000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 15px rgba(29, 185, 84, 0.4)',
                transform: 'scale(1)',
                transition: 'var(--transition-fast)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <Play size={24} fill="currentColor" style={{ marginLeft: '3px' }} />
            </button>
          </div>
        )}

        {/* Table of Songs */}
        <div style={{ display: 'flex', flexDirection: 'column', padding: '0 8px' }}>
          {/* Header row */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            padding: '10px 16px',
            borderBottom: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            fontSize: '12px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.8px',
            marginBottom: '8px'
          }}>
            <span style={{ width: '30px' }}>#</span>
            <span style={{ flex: 1 }}>Title</span>
            <span style={{ color: 'var(--text-secondary)', marginRight: '24px' }}>Album</span>
            <Clock size={16} />
          </div>

          {/* Song list rows */}
          {songList.length > 0 ? (
            songList.map((song, index) => {
              const isSongActive = currentSong?.id === song.id;
              const isLiked = likedSongIds.includes(song.id);
              return (
                <div 
                  key={song.id}
                  onClick={() => playSong(song)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: isSongActive ? 'var(--bg-surface-hover)' : 'transparent',
                    transition: 'var(--transition-fast)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                  onMouseLeave={(e) => {
                    if (!isSongActive) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <span style={{ width: '30px', color: 'var(--text-secondary)', fontSize: '14px' }}>{index + 1}</span>
                  <img src={song.coverUrl} alt={song.title} style={{ width: '40px', height: '40px', borderRadius: '4px', marginRight: '16px', objectFit: 'cover' }} />
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div>
                      <span style={{ display: 'block', fontWeight: 600, fontSize: '14px', color: isSongActive ? 'var(--color-primary)' : '#fff' }}>{song.title}</span>
                      <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{song.artist}</span>
                    </div>
                    {/* Tiny play state icon */}
                    {isSongActive && isPlaying && (
                      <div className="music-wave" style={{ scale: '0.8' }}>
                        <div className="music-wave-bar"></div>
                        <div className="music-wave-bar"></div>
                        <div className="music-wave-bar"></div>
                      </div>
                    )}
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '13px', marginRight: '24px' }}>{song.album}</span>
                  
                  {/* Action Heart button */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleLikeSong(song.id); }}
                    style={{ 
                      color: isLiked ? 'var(--color-primary)' : 'var(--text-muted)',
                      marginRight: '16px'
                    }}
                  >
                    <Heart size={16} fill={isLiked ? 'var(--color-primary)' : 'transparent'} />
                  </button>

                  <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{formatDuration(song.duration)}</span>
                </div>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--text-secondary)' }}>
              <Music size={40} style={{ marginBottom: '12px', opacity: 0.5 }} />
              <p>This playlist is empty.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return renderHome();
      case 'search':
        return renderSearch();
      case 'liked':
        return renderTracksTable('Liked Songs', 'rgba(69,10,245,0.25)', null, 'Songs you added to your favorites', likedSongs);
      case 'playlist':
        return activePlaylist 
          ? renderTracksTable(activePlaylist.name, 'rgba(45,70,185,0.25)', activePlaylist.coverUrl, activePlaylist.description, playlistSongs)
          : renderHome();
      default:
        return renderHome();
    }
  };

  return (
    <div className="main-content glass" style={{
      gridArea: 'main',
      borderRadius: '8px',
      padding: '24px',
      overflowY: 'auto',
      height: '100%',
      background: 'linear-gradient(to bottom, var(--bg-surface) 0%, var(--bg-base) 100%)'
    }}>
      {renderContent()}
    </div>
  );
};
