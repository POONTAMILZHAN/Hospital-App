import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CheckCircle, XCircle, DollarSign, ArrowRight, Star, User, TrendingUp } from 'lucide-react'
import { adminApi, appointmentsApi, doctorsApi } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import StatCard from '../components/StatCard'
import AppointmentCard from '../components/AppointmentCard'
import LoadingScreen from '../components/LoadingScreen'
import { currency, fmtDate } from '../utils/format'
import toast from 'react-hot-toast'

const DoctorDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [today, setToday] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const now = new Date()
      const start = new Date(now.setHours(0, 0, 0, 0)).toISOString()
      const end = new Date(now.setHours(23, 59, 59, 999)).toISOString()

      const [s, p, a] = await Promise.all([
        adminApi.stats(),
        doctorsApi.me(),
        appointmentsApi.list({ from_date: start, to_date: end }),
      ])
      setStats(s.data)
      setProfile(p.data)
      setToday(a.data.sort((x, y) => new Date(x.scheduled_at) - new Date(y.scheduled_at)))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const markComplete = async (apt) => {
    await appointmentsApi.update(apt.id, { status: 'completed' })
    toast.success('Marked as completed')
    load()
  }

  if (loading) return <LoadingScreen />

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="rounded-3xl bg-brand-gradient p-6 sm:p-8 text-white shadow-glow mb-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,white,transparent_40%)]" />
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-brand-50 text-sm">{fmtDate(new Date().toISOString())}</p>
            <h1 className="text-3xl sm:text-4xl font-bold mt-1">Good day, Dr. {user.full_name.split(' ').pop()}!</h1>
            <p className="text-brand-50 mt-2">
              You have <span className="font-bold">{today.filter((a) => a.status === 'confirmed').length}</span> confirmed appointments today.
            </p>
          </div>
          {profile && profile.total_reviews > 0 && (
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 text-center">
              <div className="flex items-center gap-1 justify-center">
                <Star className="w-5 h-5 fill-amber-300 text-amber-300" />
                <span className="text-2xl font-bold">{profile.rating.toFixed(1)}</span>
              </div>
              <p className="text-xs text-brand-50">{profile.total_reviews} reviews</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Calendar} label="Total Appointments" value={stats?.total_appointments || 0} tint="brand" />
        <StatCard icon={TrendingUp} label="Upcoming" value={stats?.upcoming_appointments || 0} tint="amber" />
        <StatCard icon={CheckCircle} label="Completed" value={stats?.completed_appointments || 0} tint="emerald" />
        <StatCard icon={DollarSign} label="Total Earnings" value={currency(stats?.total_revenue || 0)} tint="purple" />
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Today's Schedule</h2>
        <Link
          to="/doctor/appointments"
          className="text-brand-600 text-sm font-medium hover:underline flex items-center gap-1"
        >
          All appointments <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {today.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="font-medium">No appointments today</p>
          <p className="text-sm text-slate-500 mt-1">Enjoy your day off!</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {today.map((a) => (
            <AppointmentCard key={a.id} appointment={a} perspective="doctor" onComplete={markComplete} />
          ))}
        </div>
      )}
    </div>
  )
}

export default DoctorDashboard
