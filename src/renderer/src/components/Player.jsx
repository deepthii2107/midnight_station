import { useState, useRef, useEffect, useCallback } from 'react'

// ── Skip-Back icon  |◄◄  (vertical bar + two left triangles)
function IconSkipBack() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
      {/* Vertical bar on left */}
      <rect x="5" y="5" width="2" height="14" rx="1" />
      {/* Two left-pointing triangles */}
      <path d="M17 5L9.5 12 17 19V5z" />
    </svg>
  )
}

// ── Skip-Forward icon  ►►|  (two right triangles + vertical bar)
function IconSkipForward() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
      {/* Two right-pointing triangles */}
      <path d="M7 5l7.5 7L7 19V5z" />
      {/* Vertical bar on right */}
      <rect x="17" y="5" width="2" height="14" rx="1" />
    </svg>
  )
}

export default function Player({
  playlist,
  currentIndex,
  setCurrentIndex,
  isPlaying,
  setIsPlaying,
  onOpenMenu,
}) {
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isLiked, setIsLiked] = useState(false)

  // Crossfade artwork slots
  const [displayedImage, setDisplayedImage] = useState(playlist[currentIndex].imagePath)
  const [pendingImage, setPendingImage] = useState(playlist[currentIndex].imagePath)
  const [isFading, setIsFading] = useState(false)

  const audioRef = useRef(null)
  const currentSong = playlist[currentIndex]

  // ── Advance to next track (auto-loop)
  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % playlist.length)
    setIsPlaying(true)
  }, [playlist.length, setCurrentIndex, setIsPlaying])

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + playlist.length) % playlist.length)
    setIsPlaying(true)
  }

  // ── Crossfade artwork whenever song changes
  useEffect(() => {
    const img = playlist[currentIndex].imagePath
    setPendingImage(img)
    setIsFading(true)

    const t = setTimeout(() => {
      setDisplayedImage(img)
      setIsFading(false)
    }, 1500)

    return () => clearTimeout(t)
  }, [currentIndex])

  // ── Wire audio element events
  // The `ended` handler is captured fresh every render via the ref trick
  const handleNextRef = useRef(handleNext)
  useEffect(() => { handleNextRef.current = handleNext }, [handleNext])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onEnded = () => handleNextRef.current()
    const onTimeUpdate = () => setProgress(audio.currentTime)
    const onLoaded = () => {
      setProgress(0)
      setDuration(audio.duration)
    }

    audio.addEventListener('ended', onEnded)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoaded)

    return () => {
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoaded)
    }
  }, [currentIndex]) // re-bind when track changes so `src` reload is captured

  // ── React to isPlaying changes (lifted from App; includes autoplay from list)
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      // load() ensures the new src is ready before play()
      audio.load()
      audio.play().catch(() => {
        // Autoplay blocked by browser; revert flag so button shows Play
        setIsPlaying(false)
      })
    } else {
      audio.pause()
    }
  }, [isPlaying, currentIndex]) // eslint-disable-line react-hooks/exhaustive-deps

  const togglePlay = () => setIsPlaying(!isPlaying)

  const handleSeek = (e) => {
    const time = parseFloat(e.target.value)
    if (audioRef.current) audioRef.current.currentTime = time
    setProgress(time)
  }

  const formatTime = (t) => {
    if (!t || isNaN(t)) return '0:00'
    const m = Math.floor(t / 60)
    const s = Math.floor(t % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  // Shared style helpers
  const skipBtnStyle = { color: 'rgba(255,255,255,0.85)' }
  const skipBtnHover = (e) => {
    e.currentTarget.style.color = '#FFD700'
    e.currentTarget.style.filter = 'drop-shadow(0 0 7px rgba(255,215,0,0.85))'
  }
  const skipBtnLeave = (e) => {
    e.currentTarget.style.color = 'rgba(255,255,255,0.85)'
    e.currentTarget.style.filter = 'none'
  }

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-between p-6 pb-10">
      {/* Audio element — src resolved relative to publicDir root */}
      <audio ref={audioRef} src={currentSong.audioPath} preload="auto" />

      {/* ── Window chrome ── */}
      <div className="flex justify-between items-center w-full mt-4">
        <div className="w-10" />
        <div className="flex gap-4">
          <button
            onClick={() => window.api?.minimize()}
            className="no-drag text-white/50 hover:text-white transition-colors p-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14" strokeLinecap="round" />
            </svg>
          </button>
          <button
            onClick={() => window.api?.close()}
            className="no-drag text-white/50 hover:text-white transition-colors p-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Artwork Window with crossfade ── */}
      <div
        className="relative w-full mx-auto rounded-2xl overflow-hidden"
        style={{ height: '210px', marginTop: '12px', boxShadow: '0 8px 40px rgba(0,0,0,0.65)' }}
      >
        {/* Layer 1 — currently displayed artwork */}
        <img
          src={displayedImage}
          alt="song artwork"
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: 'cover',
          }}
        />
        {/* Layer 2 — incoming artwork fades in over 1.5 s */}
        <img
          src={pendingImage}
          alt="next artwork"
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: 'cover',
            opacity: isFading ? 1 : 0,
            transition: isFading ? 'opacity 1.5s ease-in-out' : 'none',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* ── Glass card ── */}
      <div className="glass-morphism rounded-3xl p-6 mt-4 mb-2 w-full text-center relative overflow-hidden">
        <h2 className="text-white text-xl font-bold tracking-wide mt-1 truncate">
          {currentSong.title}
        </h2>
        <p className="text-white/60 text-sm mt-1 mb-6 truncate">{currentSong.artist}</p>

        {/* Progress bar */}
        <div className="w-full relative mb-4 no-drag" style={{ height: '12px' }}>
          <input
            type="range"
            min="0"
            max={duration || 100}
            value={progress}
            onChange={handleSeek}
            className="w-full absolute inset-0 z-10 opacity-0 cursor-pointer"
            style={{ height: '12px' }}
          />
          <div className="h-1 bg-white/20 rounded-full w-full overflow-hidden" style={{ marginTop: '5px' }}>
            <div
              className="h-full rounded-full pointer-events-none"
              style={{
                width: `${duration ? (progress / duration) * 100 : 0}%`,
                background: '#FFD700',
                transition: 'width 0.1s linear',
              }}
            />
          </div>
          {/* Scrub thumb */}
          <div
            className="absolute rounded-full pointer-events-none"
            style={{
              top: '50%',
              transform: 'translate(-50%, -50%)',
              left: `${duration ? (progress / duration) * 100 : 0}%`,
              width: '12px', height: '12px',
              background: '#FFD700',
              boxShadow: '0 0 10px rgba(255,215,0,0.7)',
            }}
          />
        </div>

        {/* Timestamps */}
        <div className="flex justify-between text-xs tracking-wider text-white/40 mb-6 font-mono">
          <span>{formatTime(progress)}</span>
          <span>{formatTime(duration)}</span>
        </div>

        {/* ── Transport Controls ── */}
        <div className="flex justify-center items-center gap-8 no-drag mb-2">

          {/* Back */}
          <button
            onClick={handlePrev}
            className="no-drag focus:outline-none transition-all duration-200"
            style={skipBtnStyle}
            onMouseEnter={skipBtnHover}
            onMouseLeave={skipBtnLeave}
          >
            <IconSkipBack />
          </button>

          {/* Play / Pause */}
          <button
            onClick={togglePlay}
            className="no-drag w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none"
            style={{ background: '#FFFFFF', color: '#000', boxShadow: '0 0 20px rgba(255,215,0,0.55)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 0 30px rgba(255,215,0,0.9)'
              e.currentTarget.style.transform = 'scale(1.07)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 0 20px rgba(255,215,0,0.55)'
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            {isPlaying ? (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '3px' }}>
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          {/* Next */}
          <button
            onClick={handleNext}
            className="no-drag focus:outline-none transition-all duration-200"
            style={skipBtnStyle}
            onMouseEnter={skipBtnHover}
            onMouseLeave={skipBtnLeave}
          >
            <IconSkipForward />
          </button>
        </div>
      </div>

      {/* ── Bottom actions ── */}
      <div className="flex justify-between items-center w-full px-6">
        <button
          onClick={() => setIsLiked(!isLiked)}
          className={`no-drag focus:outline-none transition-colors ${
            isLiked ? 'text-gold' : 'text-white/40 hover:text-white'
          }`}
        >
          <svg width="24" height="24" viewBox="0 0 24 24"
            fill={isLiked ? 'currentColor' : 'none'}
            stroke="currentColor" strokeWidth="2"
          >
            <path
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          onClick={onOpenMenu}
          className="no-drag text-white/40 hover:text-white transition-colors focus:outline-none"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" />
            <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" />
            <line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
