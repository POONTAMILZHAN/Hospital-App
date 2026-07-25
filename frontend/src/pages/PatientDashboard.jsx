import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CheckCircle, Clock, XCircle, Search, ArrowRight, Sparkles } from 'lucide-react'
import { adminApi, appointmentsApi } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import StatCard from '../components/StatCard'
import AppointmentCard from '../components/AppointmentCard'
import LoadingScreen from '../components/LoadingScreen'
import toast from 'react-hot-toast'

const PatientDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [upcoming, setUpcoming] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const [s, a] = await Promise.all([adminApi.stats(), appointmentsApi.list({ status: 'confirmed' })])
      setStats(s.data)
      const upcomingFiltered = a.data
        .filter((x) => new Date(x.scheduled_at) > new Date())
        .sort((x, y) => new Date(x.scheduled_at) - new Date(y.scheduled_at))
        .slice(0, 3)
      setUpcoming(upcomingFiltered)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const cancelApt = async (apt) => {
    if (!confirm('Cancel this appointment?')) return
    await appointmentsApi.cancel(apt.id)
    toast.success('Cancelled')
    load()
  }

  if (loading) return <LoadingScreen />

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="rounded-3xl bg-brand-gradient p-6 sm:p-8 text-white shadow-glow mb-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,white,transparent_40%)]" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-medium">
            <Sparkles className="w-3 h-3" /> Welcome back
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mt-3">Hi, {user.full_name.split(' ')[0]}!</h1>
          <p className="text-brand-50 mt-2">Manage your appointments and stay on top of your health.</p>
          <Link to="/doctors" className="inline-flex items-center gap-2 mt-6 bg-white text-brand-700 px-6 py-2.5 rounded-xl font-semibold hover:scale-105 transition-transform shadow-lg">
            <Search className="w-4 h-4" /> Find a Doctor
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Calendar} label="Total Appointments" value={stats?.total_appointments || 0} tint="brand" />
        <StatCard icon={Clock} label="Upcoming" value={stats?.upcoming_appointments || 0} tint="amber" />
        <StatCard icon={CheckCircle} label="Completed" value={stats?.completed_appointments || 0} tint="emerald" />
        <StatCard icon={XCircle} label="Cancelled" value={stats?.cancelled_appointments || 0} tint="rose" />
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Upcoming Appointments</h2>
        <Link to="/appointments" className="text-brand-600 text-sm font-medium hover:underline flex items-center gap-1">
          View all <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="font-medium">No upcoming appointments</p>
          <p className="text-sm text-slate-500 mt-1">Book your first appointment to get started</p>
          <Link to="/doctors" className="btn-primary mt-4 inline-flex">
            <Search className="w-4 h-4" /> Find Doctors
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((a) => (
            <AppointmentCard key={a.id} appointment={a} perspective="patient" onCancel={cancelApt} />
          ))}
        </div>
      )}
    </div>
  )
}

export default PatientDashboard
