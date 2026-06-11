import { Clock, Maximize2, TrendingUp, BarChart2, Activity, HardDrive } from 'lucide-react'

function M({ icon:Icon, label, value, color }) {
  return (
    <div className="metric flex flex-col gap-1">
      <Icon className={`w-4 h-4 ${color} mb-0.5`} />
      <span className="sl">{label}</span>
      <span className={`text-xl font-bold font-mono ${color}`}>{value}</span>
    </div>
  )
}

export default function Metrics({ data, module }) {
  if (!data) return null
  const sat = module === 'satellite'
  return (
    <div>
      <p className="sl mb-3">processing metrics</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <M icon={Clock}    label="Proc. Time"  value={`${data.processing_time}s`}    color="text-amber-400" />
        <M icon={Maximize2}label="Input Res."  value={sat ? data.resolution_before : data.input_resolution}  color="text-blue-400" />
        <M icon={TrendingUp}label="Output Res." value={sat ? data.resolution_after  : data.output_resolution} color="text-green-400" />
        {sat && <M icon={BarChart2} label="PSNR" value={data.psnr ? `${data.psnr}dB` : '—'} color="text-cyan-400" />}
        {sat && <M icon={Activity}  label="SSIM" value={data.ssim ? data.ssim.toFixed(4) : '—'} color="text-purple-400" />}
        <M icon={HardDrive} label="File Size" value={data.file_size_kb ? `${data.file_size_kb}KB` : '—'} color="text-rv-muted" />
      </div>
    </div>
  )
}
