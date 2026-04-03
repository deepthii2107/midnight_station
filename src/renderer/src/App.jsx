import { useState } from 'react'
import Player from './components/Player'
import StationMenu from './components/StationMenu'
import StarField from './components/StarField'
import { playlist } from './playlist'

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  // Called when user picks a song from Station List
  const handleSelectSong = (index) => {
    setCurrentIndex(index)
    setIsPlaying(true)   // force autoplay on selection
    setIsMenuOpen(false)
  }

  return (
    <div className="relative w-full h-full overflow-hidden draggable rounded-2xl">
      {/* ── Static starry-sky background ── */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{ backgroundImage: "url('images/starry-bg.png')" }}
      />

      {/* Dark overlay for depth */}
      <div className="absolute inset-0 bg-black/35 z-0" />

      {/* Twinkling stars layer */}
      <StarField />

      {/* Main player — receives & owns audio/play state */}
      <Player
        playlist={playlist}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        onOpenMenu={() => setIsMenuOpen(true)}
      />

      {/* Station list slide-up overlay */}
      {isMenuOpen && (
        <StationMenu
          playlist={playlist}
          currentIndex={currentIndex}
          isPlaying={isPlaying}
          onSelect={handleSelectSong}
          onClose={() => setIsMenuOpen(false)}
        />
      )}
    </div>
  )
}

export default App
