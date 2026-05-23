import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { MainContent } from './components/MainContent';
import { PlayerBar } from './components/PlayerBar';
import { LoginModal } from './components/LoginModal';
import { UploadModal } from './components/UploadModal';
import { MusicPlayerProvider } from './context/MusicPlayerContext';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);
  
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  return (
    <MusicPlayerProvider>
      <div className="app-container">
        
        {/* Navigation Sidebar */}
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab}
          onOpenLogin={() => setIsLoginOpen(true)}
          onOpenUpload={() => setIsUploadOpen(true)}
          selectedPlaylistId={selectedPlaylistId}
          setSelectedPlaylistId={setSelectedPlaylistId}
        />

        {/* Dynamic Main View */}
        <MainContent 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedPlaylistId={selectedPlaylistId}
        />

        {/* Music Player bar pinned at bottom */}
        <PlayerBar />

        {/* Login Overlay */}
        <LoginModal 
          isOpen={isLoginOpen} 
          onClose={() => setIsLoginOpen(false)} 
        />

        {/* Upload Overlay */}
        <UploadModal 
          isOpen={isUploadOpen} 
          onClose={() => setIsUploadOpen(false)} 
        />

      </div>
    </MusicPlayerProvider>
  );
}

export default App;
