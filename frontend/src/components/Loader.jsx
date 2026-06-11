import { useEffect, useState } from 'react'

const STEPS = [
  'Initializing model pipeline...',
  'Loading pretrained weights...',
  'Preprocessing image tensor...',
  'Running GAN inference...',
  'Post-processing output...',
  'Computing quality metrics...',
  'Saving enhanced image...',
]

export default function Loader({ module = 'satellite' }) {
  const [step, setStep] = useState(0)
  const [dots, setDots] = useState('')

  useEffect(() => {
    const si = setInterval(() => setStep(p => Math.min(p + 1, STEPS.length - 1)), 1200)
    const di = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 380)
    return () => { clearInterval(si); clearInterval(di) }
  }, [])

  return (
    <div className="flex flex-col items-center gap-8 py-14 px-6 animate-fadeup">
      {/* Ring */}
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full border-2 ring-outer" />
        <div className="absolute inset-1 rounded-full border-2 border-rv-border/20" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent ring-spin animate-spin-cw" />
        <div className="absolute inset-3 rounded-full border-[1.5px] border-transparent"
          style={{ borderTopColor:'#06b6d4', animation:'spin-ccw 1.8s linear infinite' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-rv-accent"
            style={{ boxShadow:'0 0 10px rgba(37,99,235,.9)' }} />
        </div>
      </div>

      <div className="text-center">
        <div className={`badge mb-2 ${module==='satellite' ? 'badge-blue' : 'badge-cyan'}`}>
          {module==='satellite' ? 'ESRGAN PROCESSING' : 'CYCLEGAN PROCESSING'}
        </div>
        <p className="text-base font-semibold text-rv-text">Enhancing image{dots}</p>
        <p className="text-xs text-rv-muted mt-1 font-mono">
          {module==='satellite' ? '4× Super-Resolution' : 'Thermal → Visible RGB'}
        </p>
      </div>

      {/* Log */}
      <div className="w-full max-w-xs panel p-4">
        <p className="sl mb-2">// process log</p>
        {STEPS.map((s, i) => (
          <div key={s} className={`text-xs font-mono py-0.5 transition-all ${
            i < step  ? 'text-rv-muted line-through decoration-rv-dim' :
            i === step ? 'text-rv-cyan font-medium' : 'text-rv-dim/50'
          }`}>
            {i < step ? '✓ ' : i === step ? '→ ' : '  '}{s}
          </div>
        ))}
      </div>
    </div>
  )
}
