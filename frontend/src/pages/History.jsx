import { useState, useEffect, useCallback } from 'react'
import {
  Clock, Satellite, Thermometer, Download, Trash2,
  RefreshCw, Filter, ChevronLeft, ChevronRight, BarChart2
} from 'lucide-react'
import { fetchHistory, deleteRecord, fetchStats } from '../utils/api.js'

const fmt = iso => iso ? new Date(iso).toLocaleString('en-US', {
  year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'
}) : '—'

const LIMIT = 20

export default function History() {
  const [rows,    setRows]    = useState([])
  const [total,   setTotal]   = useState(0)
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [err,     setErr]     = useState(null)
  const [filter,  setFilter]  = useState('all')
  const [offset,  setOffset]  = useState(0)

  const load = useCallback(async () => {
    setLoading(true); setErr(null)
    try {
      const params = { limit: LIMIT, offset }
      if (filter !== 'all') params.module = filter
      const [hist, st] = await Promise.all([fetchHistory(params), fetchStats()])
      setRows(hist.results); setTotal(hist.total); setStats(st)
    } catch(e) {
      setErr('Failed to load — is the backend running?')
    } finally { setLoading(false) }
  }, [filter, offset])

  useEffect(() => { load() }, [load])
  useEffect(() => { setOffset(0) }, [filter])

  const del = async id => {
    if (!confirm('Delete this record?')) return
    await deleteRecord(id); load()
  }

  const dl = (url, mod) => {
    const a = document.createElement('a')
    a.href = url; a.download = `${mod}_result_${Date.now()}.png`; a.click()
  }

  const pages = Math.ceil(total / LIMIT)
  const page  = Math.floor(offset / LIMIT) + 1

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fadeup">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Clock className="w-6 h-6 text-rv-muted" /> Processing History
          </h1>
          <p className="text-sm text-rv-muted mt-1">{total} record{total !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Filter tabs */}
          <div className="flex items-center gap-1 p-1 panel rounded-lg">
            <Filter className="w-3.5 h-3.5 text-rv-muted ml-2 mr-1" />
            {[['all','All'],['satellite','Satellite'],['thermal','Thermal']].map(([v,l]) => (
              <button key={v} onClick={() => setFilter(v)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                  filter===v ? 'bg-rv-blue text-white' : 'text-rv-muted hover:text-rv-text'
                }`}>{l}</button>
            ))}
          </div>
          <button onClick={load}
            className="btn-ghost p-2" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Stats strip */}
      {stats && (
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { icon:BarChart2, label:'Total Jobs',  val:stats.total,     col:'text-rv-accent' },
            { icon:Satellite, label:'Satellite',   val:stats.satellite, col:'text-blue-400'  },
            { icon:Thermometer,label:'Thermal',    val:stats.thermal,   col:'text-cyan-400'  },
          ].map(({ icon:Icon, label, val, col }) => (
            <div key={label} className="card p-4 flex items-center gap-3">
              <Icon className={`w-5 h-5 ${col}`} />
              <div>
                <p className="sl">{label}</p>
                <p className={`text-xl font-bold font-mono ${col}`}>{val}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      {err ? (
        <div className="card p-12 text-center">
          <p className="text-rv-red mb-3">{err}</p>
          <button onClick={load} className="btn-ghost mx-auto">Retry</button>
        </div>
      ) : loading ? (
        <div className="card p-16 flex items-center justify-center">
          <RefreshCw className="w-6 h-6 text-rv-muted animate-spin" />
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-16 text-center">
          <Clock className="w-12 h-12 text-rv-border mx-auto mb-4" />
          <p className="text-rv-muted font-medium">No records yet</p>
          <p className="text-sm text-rv-muted/60 mt-1">Process images to see them here</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-rv-border bg-rv-bg/60">
                  {['Preview','Module','Date','Resolution','Metrics','Time','Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 sl">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const sat = r.module_name === 'satellite'
                  return (
                    <tr key={r.id}
                      className={`border-b border-rv-border/30 hover:bg-rv-panel/40 transition-colors
                        ${i%2===0?'':'bg-rv-bg/20'}`}>
                      {/* Preview */}
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5">
                          <img src={r.input_image_url} alt="in"
                            className="w-11 h-11 object-cover rounded border border-rv-border"
                            onError={e=>{e.target.style.opacity='0.2'}} />
                          <img src={r.output_image_url} alt="out"
                            className="w-11 h-11 object-cover rounded border border-rv-accent/30"
                            onError={e=>{e.target.style.opacity='0.2'}} />
                        </div>
                      </td>
                      {/* Module */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {sat ? <Satellite className="w-4 h-4 text-blue-400"/>
                               : <Thermometer className="w-4 h-4 text-cyan-400"/>}
                          <span className={`text-xs font-mono capitalize ${sat?'text-blue-300':'text-cyan-300'}`}>
                            {r.module_name}
                          </span>
                        </div>
                      </td>
                      {/* Date */}
                      <td className="px-4 py-3 text-xs font-mono text-rv-muted whitespace-nowrap">
                        {fmt(r.created_at)}
                      </td>
                      {/* Resolution */}
                      <td className="px-4 py-3 text-xs font-mono">
                        {r.resolution_before && r.resolution_after
                          ? <span className="text-rv-muted">
                              {r.resolution_before}
                              <span className="text-rv-accent mx-1">→</span>
                              {r.resolution_after}
                            </span>
                          : <span className="text-rv-dim">—</span>
                        }
                      </td>
                      {/* Metrics */}
                      <td className="px-4 py-3 text-xs font-mono">
                        {r.psnr
                          ? <span>
                              <span className="text-cyan-400">{r.psnr}dB</span>
                              {r.ssim && <span className="text-purple-400 ml-2">{r.ssim.toFixed(3)}</span>}
                            </span>
                          : <span className="text-rv-dim">—</span>
                        }
                      </td>
                      {/* Time */}
                      <td className="px-4 py-3 text-xs font-mono text-amber-400">
                        {r.processing_time}s
                      </td>
                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button onClick={()=>dl(r.output_image_url, r.module_name)}
                            className="p-1.5 rounded hover:bg-rv-border transition-colors text-rv-muted hover:text-rv-text"
                            title="Download result">
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={()=>del(r.id)}
                            className="p-1.5 rounded hover:bg-red-950/40 transition-colors text-rv-muted hover:text-red-400"
                            title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs font-mono text-rv-muted">
            Page {page} / {pages} · {total} records
          </span>
          <div className="flex gap-2">
            <button onClick={()=>setOffset(Math.max(0,offset-LIMIT))} disabled={offset===0}
              className="btn-ghost py-1.5 px-3 disabled:opacity-40">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={()=>setOffset(offset+LIMIT)} disabled={offset+LIMIT>=total}
              className="btn-ghost py-1.5 px-3 disabled:opacity-40">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
