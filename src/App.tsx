import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { CrowdfundingLanding } from './components/landing/CrowdfundingLanding';
import { Header } from './components/layout/Header';
import { LiturgicalRibbon } from './components/layout/LiturgicalRibbon';
import { SidebarNav } from './components/layout/SidebarNav';
import { Footer } from './components/layout/Footer';
import { OverviewModule } from './components/modules/OverviewModule';
import { SpiritualChannelModule } from './components/modules/SpiritualChannelModule';
import { TripModule } from './components/modules/TripModule';
import { FundraiserModule } from './components/modules/FundraiserModule';
import { AttendanceModule } from './components/modules/AttendanceModule';
import { ClassesCalendarModule } from './components/modules/ClassesCalendarModule';
import { StudyModule } from './components/modules/StudyModule';
import { CommunityRoomsModule } from './components/modules/CommunityRoomsModule';
import { NewsModule } from './components/modules/NewsModule';
import { SearchModal } from './components/common/SearchModal';
import { JitsiVideoModal } from './components/common/JitsiVideoModal';
import { PersistentMediaPlayer } from './components/common/PersistentMediaPlayer';
import { CheckCircle2 } from 'lucide-react';

const MainLayout: React.FC = () => {
  const {
    viewMode,
    activeTab,
    setIsSearchModalOpen,
    activeMeetingForCall,
    setActiveMeetingForCall,
    currentEpisode,
    toastMessage
  } = useApp();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const isMainAudiovisualHome = activeTab === 'canal_espiritual';

  // Global keyboard shortcut: Ctrl+K or Cmd+K to open Search in Portal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsSearchModalOpen]);

  return (
    <div className={currentEpisode ? 'pb-20' : ''}>
      {viewMode === 'landing' ? (
        <CrowdfundingLanding />
      ) : (
        <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-stone-800">
          {/* Liturgical Season Atmospheric Ribbon (shown on secondary proseminar modules) */}
          {!isMainAudiovisualHome && <LiturgicalRibbon />}

          {/* Main Portal Header */}
          <Header
            onToggleMobileNav={() => setIsMobileNavOpen(!isMobileNavOpen)}
            isMobileNavOpen={isMobileNavOpen}
          />

          {/* Mobile Drawer Navigation */}
          {isMobileNavOpen && (
            <div className="md:hidden border-b border-stone-200 bg-white p-4 shadow-lg animate-in slide-in-from-top-4 duration-200">
              <SidebarNav onItemClick={() => setIsMobileNavOpen(false)} />
            </div>
          )}

          {/* Main Content Body */}
          <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-start">
              {/* Desktop Sidebar Navigation */}
              <div className="hidden md:block">
                <SidebarNav />
              </div>

              {/* Dynamic Module Content View */}
              <main className="flex-1 w-full min-w-0">
                {activeTab === 'inicio' && <OverviewModule />}
                {activeTab === 'canal_espiritual' && <SpiritualChannelModule />}
                {activeTab === 'inmersion' && <TripModule />}
                {activeTab === 'recaudacion' && <FundraiserModule />}
                {activeTab === 'asistencia' && <AttendanceModule />}
                {activeTab === 'calendario_clases' && <ClassesCalendarModule />}
                {activeTab === 'estudio' && <StudyModule />}
                {activeTab === 'salas_cartelera' && <CommunityRoomsModule />}
                {activeTab === 'noticias' && <NewsModule />}
              </main>
            </div>
          </div>

          {/* Footer */}
          <Footer />

          {/* Video Call Modal */}
          <JitsiVideoModal
            meeting={activeMeetingForCall}
            onClose={() => setActiveMeetingForCall(null)}
          />
        </div>
      )}

      {/* Global Search Modal */}
      <SearchModal />

      {/* Persistent Spotify-Style Audio & Video Streaming Bar */}
      <PersistentMediaPlayer />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed right-5 z-50 bg-stone-900/95 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center space-x-3 text-xs backdrop-blur-md border border-stone-700 animate-in slide-in-from-bottom-5 duration-200 ${
            currentEpisode ? 'bottom-24' : 'bottom-5'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
