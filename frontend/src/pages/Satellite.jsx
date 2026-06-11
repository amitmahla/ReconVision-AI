import { useState } from 'react'
import { Satellite, Zap, Download, RotateCcw, AlertCircle, Info } from 'lucide-react'
import Dropzone from '../components/Dropzone.jsx'
import CompareSlider from '../components/CompareSlider.jsx'
import Loader from '../components/Loader.jsx'
import Metrics from '../components/Metrics.jsx'
import { satelliteProcess } from '../utils/api.js'

const CFG = [
  ['Model',        'ESRGAN (Enhanced SRGAN)'],
  ['Architecture', 'RRDB — 23 residual blocks'],
  ['Scale Factor', '4× upscaling'],
  ['Loss',         'Perceptual + Adversarial'],
  ['Dataset',      'DIV2K / Flickr2K'],
  ['Output',       'PNG lossless'],
]

export default function SatellitePage() {
  const [file, setFile]       = useState(null)
  const [preview, setPreview] = useState(null)
  const [status, setStatus]   = useState('idle')   // idle | loading | done | error
  const [result, setResult]   = useState(null)
  const [error, setError]     = useState(null)

  const pick = f => {
    setFile(f); setResult(null); setError(null); setStatus('idle')
    setPreview(f ? URL.createObjectURL(f) : null)
  }

  const run = async () => {
    if (!file) return
    setStatus('loading'); setError(null)
    try {
      const data = await satelliteProcess(file)
      setResult(data); setStatus('done')
    } catch (e) {
      setError(e?.response?.data?.detail || e.message || 'Processing failed')
      setStatus('error')
    }
  }

  const reset = () => { pick(null); setStatus('idle') }

  const dl = () => {
    if (!result?.image_url) return
    const a = document.createElement('a')
    a.href = result.image_url
    a.download = `sat_enhanced_${Date.now()}.png`
    a.click()
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fadeup">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-950/50 border border-blue-600/30 flex items-center justify-center">
            <Satellite className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-blue-400 uppercase tracking-widest mb-0.5">Module 01</p>
            <h1 className="text-2xl font-bold">Satellite Super-Resolution</h1>
            <p className="text-sm text-rv-muted">ESRGAN · 4× upscaling · PSNR / SSIM</p>
          </div>
        </div>
        {status !== 'idle' && (
          <button onClick={reset} className="btn-ghost text-sm">
            <RotateCcw className="w-4 h-4" /> New Image
          </button>
        )}
      </div>

      {/* Body */}
      {status === 'loading' ? (
        <div className="card p-0"><Loader module="satellite" /></div>
      ) : status === 'done' && result ? (
        <div className="space-y-5">
          <div className="card p-5">
            <p className="sl mb-4">before / after — drag to compare</p>
            <CompareSlider before={preview || result.input_url} after={result.image_url}
              beforeLabel="ORIGINAL" afterLabel="ENHANCED 4×" />
          </div>
          <div className="card p-5">
            <Metrics data={result} module="satellite" />
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={dl} className="btn-primary">
              <Download className="w-4 h-4" /> Download Enhanced
            </button>
            <button onClick={reset} className="btn-ghost">
              <RotateCcw className="w-4 h-4" /> Process Another
            </button>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Upload */}
          <div className="card p-5 space-y-4">
            <p className="sl">input image</p>
            <Dropzone onFile={pick} preview={preview} label="Drop satellite image"
              hint="JPG, JPEG, PNG, TIF · any resolution" />
            <div>
              <p className="sl mb-2">accepted formats</p>
              <div className="flex gap-2 flex-wrap">
                {['JPG','JPEG','PNG','TIF','TIFF'].map(f=><span key={f} className="badge-blue">{f}</span>)}
              </div>
            </div>
          </div>

          {/* Config */}
          <div className="card p-5 flex flex-col gap-5">
            <div>
              <p className="sl mb-3">model configuration</p>
              <div className="space-y-2.5">
                {CFG.map(([k,v]) => (
                  <div key={k} className="flex justify-between py-1.5 border-b border-rv-border/40 last:border-0">
                    <span className="text-xs font-mono text-rv-muted">{k}</span>
                    <span className="text-xs font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 panel border-blue-700/30 bg-blue-950/10 rounded-lg">
              <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-blue-300/80 leading-relaxed">
                If ESRGAN weights are absent (<code>models/esrgan/RRDB_ESRGAN_x4.pth</code>),
                the system uses high-quality bicubic + CLAHE enhancement for demonstration.
              </p>
            </div>

            {(status === 'error') && (
              <div className="flex items-start gap-2.5 p-3 bg-red-950/30 border border-red-700/40 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-300">{error}</p>
              </div>
            )}

            <button onClick={run} disabled={!file || status==='loading'}
              className="btn-primary w-full justify-center py-3.5 text-base mt-auto">
              <Zap className="w-5 h-5" /> Enhance Image
            </button>
            {!file && <p className="text-center text-xs text-rv-muted -mt-2">Upload an image to continue</p>}
          </div>
        </div>
      )}
    </div>
  )
}
