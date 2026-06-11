import { useNavigate } from 'react-router-dom'
import { Satellite, Thermometer, ArrowRight, Eye, BarChart2, Database, Cpu, Zap, GitBranch } from 'lucide-react'

const MODULES = [
  {
    path: '/satellite',
    icon: Satellite,
    tag: 'MODULE 01',
    title: 'Satellite Super-Resolution',
    sub: 'ESRGAN · 4× Upscaling',
    desc: 'Transform low-resolution satellite imagery into sharp, high-resolution outputs using Enhanced Super-Resolution GAN. Includes PSNR and SSIM quality metrics.',
    stats: [{ l:'Scale', v:'4×' }, { l:'Model', v:'ESRGAN' }, { l:'Output', v:'HR PNG' }],
    fmts: ['JPG','JPEG','PNG','TIF'],
    border: 'border-blue-600/30 hover:border-blue-500/60',
    iconBox: 'bg-blue-950/50 border-blue-600/30',
    iconCol: 'text-blue-400',
    tagCol: 'text-blue-400',
    btn: 'bg-rv-blue hover:bg-blue-500',
    badge: 'badge-blue',
  },
  {
    path: '/thermal',
    icon: Thermometer,
    tag: 'MODULE 02',
    title: 'Thermal-to-Visible Translation',
    sub: 'CycleGAN · IR → RGB',
    desc: 'Convert thermal infrared images to naturalistic visible-spectrum RGB using unpaired image-to-image translation via CycleGAN.',
    stats: [{ l:'Task', v:'IR→RGB' }, { l:'Model', v:'CycleGAN' }, { l:'Output', v:'RGB PNG' }],
    fmts: ['JPG','PNG','BMP','TIF'],
    border: 'border-cyan-600/30 hover:border-cyan-500/60',
    iconBox: 'bg-cyan-950/50 border-cyan-600/30',
    iconCol: 'text-cyan-400',
    tagCol: 'text-cyan-400',
    btn: 'bg-cyan-700 hover:bg-cyan-600',
    badge: 'badge-cyan',
  },
]

const SPECS = [
  { icon:Cpu,       label:'AI Stack',   val:'PyTorch 2.x + OpenCV' },
  { icon:Zap,       label:'Backend',    val:'FastAPI + Python 3.11' },
  { icon:Database,  label:'Storage',    val:'PostgreSQL 15' },
  { icon:GitBranch, label:'Deploy',     val:'Docker Compose' },
]

const FEATURES = [
  { icon:Eye,      title:'Drag Comparison Slider', desc:'Interactively compare original vs processed with a smooth drag handle.' },
  { icon:BarChart2,title:'Quality Metrics',        desc:'PSNR, SSIM, resolution improvement and processing time for every job.' },
  { icon:Database, title:'Processing History',     desc:'Full audit trail — filter by module, paginate, download results anytime.' },
]

export default function Home() {
  const nav = useNavigate()
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 animate-fadeup">
      {/* Hero */}
      <div className="mb-12">
        <div className="flex flex-wrap gap-2 mb-5">
          <span className="badge-blue">CLASSIFICATION: UNCLASSIFIED // DEMO</span>
          <span className="badge-amber">GAN-POWERED AI</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
          ReconVision <span className="text-rv-accent">AI</span>
        </h1>
        <p className="text-lg text-rv-muted max-w-2xl leading-relaxed mb-6">
          Surveillance image enhancement platform powered by ESRGAN and CycleGAN.
          Super-resolve satellite imagery or translate thermal IR to visible RGB — all in one dashboard.
        </p>
        <div className="flex flex-wrap gap-2">
          {SPECS.map(({ icon:Icon, label, val }) => (
            <div key={label} className="flex items-center gap-2 px-3 py-2 panel text-xs font-mono">
              <Icon className="w-3.5 h-3.5 text-rv-muted" />
              <span className="text-rv-muted">{label}:</span>
              <span className="text-rv-text font-medium">{val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Module Cards */}
      <div className="grid md:grid-cols-2 gap-5 mb-10">
        {MODULES.map(m => {
          const Icon = m.icon
          return (
            <div key={m.path} onClick={() => nav(m.path)}
              className={`card border-2 ${m.border} p-6 cursor-pointer transition-all duration-300
                hover:bg-rv-panel/60 hover:shadow-2xl group`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl border ${m.iconBox} flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${m.iconCol}`} />
                  </div>
                  <div>
                    <p className={`text-[10px] font-mono uppercase tracking-widest ${m.tagCol}`}>{m.tag}</p>
                    <h2 className="text-lg font-bold text-rv-text leading-tight">{m.title}</h2>
                    <p className="text-xs text-rv-muted font-mono">{m.sub}</p>
                  </div>
                </div>
                <span className={`badge ${m.badge}`}>READY</span>
              </div>

              <p className="text-sm text-rv-muted leading-relaxed mb-4">{m.desc}</p>

              <div className="grid grid-cols-3 gap-2 mb-4">
                {m.stats.map(({ l, v }) => (
                  <div key={l} className="bg-rv-bg rounded-lg p-3 border border-rv-border/60">
                    <p className="sl">{l}</p>
                    <p className={`text-sm font-bold mt-0.5 ${m.iconCol}`}>{v}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 mb-4">
                <span className="text-[10px] font-mono text-rv-muted">INPUT:</span>
                {m.fmts.map(f => <span key={f} className={`badge ${m.badge}`}>{f}</span>)}
              </div>

              <button className={`w-full ${m.btn} text-white font-semibold py-3 rounded-lg
                flex items-center justify-center gap-2 transition-all shadow-lg group-hover:shadow-xl`}>
                Launch Module <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )
        })}
      </div>

      {/* Feature Strip */}
      <div className="grid sm:grid-cols-3 gap-4">
        {FEATURES.map(({ icon:Icon, title, desc }) => (
          <div key={title} className="card p-5">
            <Icon className="w-5 h-5 text-rv-accent mb-3" />
            <h3 className="font-semibold text-sm mb-1.5">{title}</h3>
            <p className="text-xs text-rv-muted leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
