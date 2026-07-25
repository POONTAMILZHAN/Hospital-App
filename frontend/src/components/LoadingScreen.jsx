import { Stethoscope } from 'lucide-react'

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-16 h-16 rounded-2xl bg-brand-gradient flex items-center justify-center shadow-glow animate-pulse-slow">
        <Stethoscope className="w-8 h-8 text-white" strokeWidth={2.5} />
      </div>
      <p className="text-slate-500 text-sm">Loading MediCare...</p>
    </div>
  </div>
)

export default LoadingScreen
