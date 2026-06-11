import { useState, useRef, useCallback, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function CompareSlider({ before, after, beforeLabel='ORIGINAL', afterLabel='ENHANCED' }) {
  const [pos, setPos] = useState(50)
  const [dragging, setDragging] = useState(false)
  const ref = useRef(null)

  const clamp = useCallback(e => {
    if (!ref.current) return
    const { left, width } = ref.current.getBoundingClientRect()
    const cx = e.touches ? e.touches[0].clientX : e.clientX
    setPos(Math.max(2, Math.min(98, ((cx - left) / width) * 100)))
  }, [])

  useEffect(() => {
    const mm = e => dragging && clamp(e)
    const mu = () => setDragging(false)
    window.addEventListener('mousemove', mm)
    window.addEventListener('mouseup',   mu)
    window.addEventListener('touchmove', mm, { passive: false })
    window.addEventListener('touchend',  mu)
    return () => {
      window.removeEventListener('mousemove', mm)
      window.removeEventListener('mouseup',   mu)
      window.removeEventListener('touchmove', mm)
      window.removeEventListener('touchend',  mu)
    }
  }, [dragging, clamp])

  return (
    <div ref={ref} className="cmp-root rounded-xl"
      onMouseDown={e => { setDragging(true); clamp(e) }}
      onTouchStart={e => { setDragging(true); clamp(e) }}>

      {/* After (base) */}
      <img src={after} alt="after" className="w-full object-contain block max-h-[420px]" draggable={false} />

      {/* Before (clipped) */}
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <img src={before} alt="before"
          className="object-contain block max-h-[420px]"
          style={{ width: `${100 / (pos / 100)}%`, minWidth: '100%', maxWidth: 'none' }}
          draggable={false} />
      </div>

      {/* Labels */}
      <div className="img-tag left-3 bg-black/80 border border-white/10 text-white/80">{beforeLabel}</div>
      <div className="img-tag right-3 bg-blue-900/80 border border-blue-500/30 text-blue-200">{afterLabel}</div>

      {/* Handle */}
      <div className="cmp-handle" style={{ left: `calc(${pos}% - 1.5px)` }}>
        <div className="cmp-knob">
          <ChevronLeft  className="w-3 h-3 text-white absolute left-2" />
          <ChevronRight className="w-3 h-3 text-white absolute right-2" />
        </div>
      </div>
    </div>
  )
}
