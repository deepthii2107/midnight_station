export default function StationMenu({ playlist, currentIndex, isPlaying, onSelect, onClose }) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      {/* Tap-outside-to-close backdrop */}
      <div
        className="no-drag absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Slide-up panel */}
      <div className="no-drag animate-slide-up relative z-10 glass-morphism rounded-t-2xl max-h-[75%] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="text-white/90 font-semibold text-sm tracking-widest uppercase">
            Station List
          </h2>
          <button
            onClick={onClose}
            className="no-drag text-white/50 hover:text-white transition-colors text-lg leading-none"
          >
            ✕
          </button>
        </div>

        {/* Song rows */}
        <div className="overflow-y-auto flex-1 py-2">
          {playlist.map((song, index) => {
            const isActive = index === currentIndex

            return (
              <button
                key={index}
                onClick={() => onSelect(index)}
                className={[
                  'no-drag w-full text-left px-5 py-3',
                  'flex items-center gap-3',
                  'transition-all duration-200',
                  'active:scale-[0.98]',
                  isActive
                    ? 'bg-white/10 hover:bg-white/15'
                    : 'hover:bg-white/5',
                ].join(' ')}
              >
                {/* Track index / active chevron */}
                <span
                  className="text-xs w-5 text-center font-mono shrink-0"
                  style={{ color: isActive ? '#FFD700' : 'rgba(255,255,255,0.3)' }}
                >
                  {isActive ? '▶' : index + 1}
                </span>

                {/* Song info */}
                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm truncate"
                    style={{
                      color: isActive ? '#FFD700' : 'rgba(255,255,255,0.85)',
                      fontWeight: isActive ? 600 : 400,
                    }}
                  >
                    {song.title}
                  </p>
                  <p className="text-xs text-white/40 truncate mt-0.5">{song.artist}</p>
                </div>

                {/* Animated bars — only on the active + playing song */}
                {isActive && isPlaying && (
                  <div className="flex gap-[2px] items-end h-4 shrink-0">
                    <span
                      style={{
                        display: 'block',
                        width: '2px',
                        height: '8px',
                        background: '#FFD700',
                        borderRadius: '1px',
                        animation: 'bounce 0.8s infinite ease-in-out',
                        animationDelay: '0s',
                      }}
                    />
                    <span
                      style={{
                        display: 'block',
                        width: '2px',
                        height: '14px',
                        background: '#FFD700',
                        borderRadius: '1px',
                        animation: 'bounce 0.8s infinite ease-in-out',
                        animationDelay: '0.15s',
                      }}
                    />
                    <span
                      style={{
                        display: 'block',
                        width: '2px',
                        height: '6px',
                        background: '#FFD700',
                        borderRadius: '1px',
                        animation: 'bounce 0.8s infinite ease-in-out',
                        animationDelay: '0.3s',
                      }}
                    />
                  </div>
                )}

                {/* Static gold dot when active but paused */}
                {isActive && !isPlaying && (
                  <div
                    className="shrink-0 w-2 h-2 rounded-full"
                    style={{ background: '#FFD700', opacity: 0.7 }}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
