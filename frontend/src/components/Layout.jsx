import { NavLink } from 'react-router-dom'
import { Home, Satellite, Thermometer, Clock, Radio, Menu, X } from 'lucide-react'
import { useState } from 'react'

const NAV = [
  { to:'/',          icon:Home,        label:'Overview',   end:true },
  { to:'/satellite', icon:Satellite,   label:'Satellite SR'         },
  { to:'/thermal',   icon:Thermometer, label:'Thermal→RGB'          },
  { to:'/history',   icon:Clock,       label:'History'              },
]

export default function Layout({ children }) {
  const [open, setOpen] = useState(false)
  const now = new Date().toISOString().slice(0,19).replace('T',' ')

  return (
    <div className="min-h-screen bg-rv-bg bg-grid flex flex-col">
      {/* ── Top Bar ── */}
      <header className="sticky top-0 z-50 bg-rv-bg/90 backdrop-blur-md border-b border-rv-border">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-8 h-8 rounded-lg bg-blue-900/40 border border-blue-600/50 flex items-center justify-center group-hover:border-blue-500 transition-colors">
                <Radio className="w-4 h-4 text-rv-accent" />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rv-green dot-blink" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide leading-none">ReconVision AI</p>
              <p className="text-[10px] font-mono text-rv-muted mt-0.5 leading-none">GAN IMAGE PLATFORM</p>
            </div>
          </NavLink>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV.map(({ to, icon: Icon, label, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-900/30 text-rv-accent border border-blue-700/40'
                      : 'text-rv-muted hover:text-rv-text hover:bg-rv-panel'
                  }`
                }>
                <Icon className="w-4 h-4" />{label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 panel">
            <span className="w-1.5 h-1.5 rounded-full bg-rv-green dot-blink" />
            <span className="text-[10px] font-mono text-rv-muted tracking-wider">ONLINE</span>
          </div>

          <button className="md:hidden p-2 rounded-lg hover:bg-rv-panel text-rv-muted"
            onClick={() => setOpen(!open)}>
            {open ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-rv-border">
            {NAV.map(({ to, icon: Icon, label, end }) => (
              <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-5 py-3 text-sm font-medium border-b border-rv-border/40 ${
                    isActive ? 'text-rv-accent bg-blue-900/20' : 'text-rv-muted'
                  }`
                }>
                <Icon className="w-4 h-4" />{label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-rv-border py-3 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2">
          <span className="text-[11px] font-mono text-rv-muted">
            RECONVISION AI v1.0 // ESRGAN + CYCLEGAN
          </span>
          <span className="text-[11px] font-mono text-rv-muted">{now} UTC</span>
        </div>
      </footer>
    </div>
  )
}
