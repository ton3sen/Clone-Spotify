import React from 'react';
import { Home, Search, Library, PlusSquare, Heart, Music, LogIn, LogOut, UploadCloud } from 'lucide-react';
import { useMusicPlayer } from '../context/MusicPlayerContext';

export const Sidebar = ({ activeTab, setActiveTab, onOpenLogin, onOpenUpload, selectedPlaylistId, setSelectedPlaylistId }) => {
  const { user, playlists, likedSongIds, mockLogout } = useMusicPlayer();

  const handlePlaylistClick = (playlistId) => {
    setSelectedPlaylistId(playlistId);
    setActiveTab('playlist');
  };

  return (
    <div className="sidebar glass" style={{
      gridArea: 'sidebar',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: '8px',
      padding: '24px 16px',
      gap: '24px',
      height: '100%',
      overflowY: 'auto'
    }}>
      {/* Brand Logo */}
      <div className="logo" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        paddingLeft: '8px',
        marginBottom: '8px'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: 'var(--color-primary-gradient)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(29, 185, 84, 0.4)'
        }}>
          <Music size={22} color="#000" strokeWidth={2.5} />
        </div>
        <span style={{
          fontSize: '22px',
          fontWeight: 800,
          letterSpacing: '-0.5px',
          background: 'linear-gradient(to right, #fff, #b3b3b3)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>Antify</span>
      </div>

      {/* Navigation Group */}
      <div className="nav-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button 
          onClick={() => { setActiveTab('home'); setSelectedPlaylistId(null); }}
          className="nav-item" 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: 600,
            color: activeTab === 'home' ? '#fff' : 'var(--text-secondary)',
            background: activeTab === 'home' ? 'var(--bg-surface-hover)' : 'transparent',
            width: '100%',
            textAlign: 'left'
          }}
        >
          <Home size={20} /> Home
        </button>

        <button 
          onClick={() => { setActiveTab('search'); setSelectedPlaylistId(null); }}
          className="nav-item" 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: 600,
            color: activeTab === 'search' ? '#fff' : 'var(--text-secondary)',
            background: activeTab === 'search' ? 'var(--bg-surface-hover)' : 'transparent',
            width: '100%',
            textAlign: 'left'
          }}
        >
          <Search size={20} /> Search
        </button>
      </div>

      <hr style={{ border: 'none', height: '1px', backgroundColor: 'var(--border-color)' }} />

      {/* Playlists & Library */}
      <div className="library-group" style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 8px',
          color: 'var(--text-secondary)'
        }}>
          <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase' }}>Your Library</span>
          <Library size={18} />
        </div>

        <div className="library-items" style={{ display: 'flex', flexDirection: 'column', gap: '6px', overflowY: 'auto' }}>
          {/* Liked Songs Shortcut */}
          <button 
            onClick={() => { setActiveTab('liked'); setSelectedPlaylistId(null); }}
            className="nav-item" 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '14px',
              color: activeTab === 'liked' ? '#fff' : 'var(--text-secondary)',
              background: activeTab === 'liked' ? 'var(--bg-surface-hover)' : 'transparent',
              width: '100%',
              textAlign: 'left'
            }}
          >
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              background: 'linear-gradient(135deg, #450af5 0%, #c4efd9 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Heart size={14} fill="#fff" color="#fff" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 600 }}>Liked Songs</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{likedSongIds.length} songs</span>
            </div>
          </button>

          {/* User Playlists */}
          {playlists.map((playlist) => (
            <button 
              key={playlist.id}
              onClick={() => handlePlaylistClick(playlist.id)}
              className="nav-item" 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '14px',
                color: activeTab === 'playlist' && selectedPlaylistId === playlist.id ? '#fff' : 'var(--text-secondary)',
                background: activeTab === 'playlist' && selectedPlaylistId === playlist.id ? 'var(--bg-surface-hover)' : 'transparent',
                width: '100%',
                textAlign: 'left'
              }}
            >
              <img 
                src={playlist.coverUrl} 
                alt={playlist.name} 
                style={{ width: '28px', height: '28px', borderRadius: '4px', objectFit: 'cover' }} 
              />
              <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{playlist.name}</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Playlist</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Upload button for Admin */}
      <button 
        onClick={onOpenUpload}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          padding: '12px',
          borderRadius: '12px',
          background: 'rgba(255,255,255,0.04)',
          border: '1px dashed var(--glass-border)',
          fontSize: '14px',
          fontWeight: 600,
          color: 'var(--text-secondary)'
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'var(--color-primary)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--glass-border)'; }}
      >
        <UploadCloud size={18} /> Upload Track
      </button>

      {/* User Session Pinned Bottom */}
      <div className="user-profile" style={{
        marginTop: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 8px 0 8px',
        borderTop: '1px solid var(--border-color)'
      }}>
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
              <img 
                src={user.photoUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80"} 
                alt="user avatar" 
                style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} 
              />
              <span style={{ fontSize: '14px', fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{user.name}</span>
            </div>
            <button onClick={mockLogout} style={{ color: 'var(--text-secondary)' }} title="Sign Out">
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <button 
            onClick={onOpenLogin}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              background: 'var(--bg-surface-hover)',
              fontSize: '14px',
              fontWeight: 600
            }}
          >
            <LogIn size={16} /> Sign In
          </button>
        )}
      </div>
    </div>
  );
};
