import { useState } from 'react'
import { Thermometer, Zap, Download, RotateCcw, AlertCircle, Info, Eye } from 'lucide-react'
import Dropzone from '../components/Dropzone.jsx'
import CompareSlider from '../components/CompareSlider.jsx'
import Loader from '../components/Loader.jsx'
import Metrics from '../components/Metrics.jsx'
import { thermalProcess } from '../utils/api.js'

const CFG = [
  ['Model',         'CycleGAN (Cycle-Consistent GAN)'],
  ['Generator',     'ResNet-9 residual blocks'],
  ['Task',          'Thermal IR → Visible RGB'],
  ['Training',      'Unpaired image translation'],
  ['Norm Layer',    'Instance Normalization'],
  ['Output',        'PNG lossless'],
]

export default function ThermalPage() {
  const [file, setFile]       = useState(null)
  const [preview, setPreview] = useState(null)
  const [status, setStatus]   = useState('idle')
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
      const data = await thermalProcess(file)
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
    a.download = `thermal_visible_${Date.now()}.png`
    a.click()
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fadeup">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-950/50 border border-cyan-600/30 flex items-center justify-center">
            <Thermometer className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest mb-0.5">Module 02</p>
            <h1 className="text-2xl font-bold">Thermal-to-Visible Translation</h1>
            <p className="text-sm text-rv-muted">CycleGAN · IR → RGB · Unpaired translation</p>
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
        <div className="card p-0"><Loader module="thermal" /></div>
      ) : status === 'done' && result ? (
        <div className="space-y-5">
          {/* Side-by-side preview */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="card p-4">
              <p className="sl mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                Thermal Input (IR)
              </p>
              <img src={preview || result.input_url} alt="thermal"
                className="w-full rounded-lg object-contain max-h-60 bg-black" />
            </div>
            <div className="card p-4">
              <p className="sl mb-3 flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-cyan-400" /> Generated Visible (RGB)
              </p>
              <img src={result.image_url} alt="visible"
                className="w-full rounded-lg object-contain max-h-60 bg-rv-bg" />
            </div>
          </div>

          {/* Comparison */}
          <div className="card p-5">
            <p className="sl mb-4">interactive comparison — drag to compare</p>
            <CompareSlider before={preview || result.input_url} after={result.image_url}
              beforeLabel="THERMAL IR" afterLabel="VISIBLE RGB" />
          </div>

          <div className="card p-5">
            <Metrics data={result} module="thermal" />
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={dl} className="btn-cyan">
              <Download className="w-4 h-4" /> Download Visible Image
            </button>
            <button onClick={reset} className="btn-ghost">
              <RotateCcw className="w-4 h-4" /> Process Another
            </button>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card p-5 space-y-4">
            <p className="sl">thermal input image</p>
            <Dropzone onFile={pick} preview={preview} label="Drop thermal IR image"
              hint="JPG, PNG, BMP, TIF · grayscale or false-color" />
            <div>
              <p className="sl mb-2">accepted formats</p>
              <div className="flex gap-2 flex-wrap">
                {['JPG','PNG','BMP','TIF','TIFF'].map(f=><span key={f} className="badge-cyan">{f}</span>)}
              </div>
            </div>
          </div>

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

            <div className="p-3 bg-cyan-950/20 border border-cyan-700/30 rounded-lg">
              <p className="text-xs text-cyan-300/80 leading-relaxed">
                <span className="font-semibold">Tip:</span> Best results with grayscale or false-color thermal
                imagery from FLIR, Seek Thermal, or similar IR sensors.
              </p>
            </div>

            {status === 'error' && (
              <div className="flex items-start gap-2.5 p-3 bg-red-950/30 border border-red-700/40 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-300">{error}</p>
              </div>
            )}

            <button onClick={run} disabled={!file || status==='loading'}
              className="btn-cyan w-full justify-center py-3.5 text-base mt-auto">
              <Zap className="w-5 h-5" /> Translate to Visible
            </button>
            {!file && <p className="text-center text-xs text-rv-muted -mt-2">Upload a thermal image to continue</p>}
          </div>
        </div>
      )}
    </div>
  )
}
