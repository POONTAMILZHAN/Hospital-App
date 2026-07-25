import { useEffect, useState } from 'react'
import { Users, Stethoscope, Calendar, DollarSign, TrendingUp, Activity } from 'lucide-react'
import { adminApi } from '../services/api'
import StatCard from '../components/StatCard'
import LoadingScreen from '../components/LoadingScreen'
import { currency } from '../utils/format'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [trend, setTrend] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([adminApi.stats(), adminApi.trend(14)])
      .then(([s, t]) => {
        setStats(s.data)
        setTrend(t.data.map((d) => ({ date: d.date.slice(5), count: d.count })))
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingScreen />

  const statusData = [
    { name: 'Confirmed', value: stats.upcoming_appointments, color: '#3390fa' },
    { name: 'Completed', value: stats.completed_appointments, color: '#10b981' },
    { name: 'Cancelled', value: stats.cancelled_appointments, color: '#f43f5e' },
  ].filter((d) => d.value > 0)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="rounded-3xl bg-brand-gradient p-6 sm:p-8 text-white shadow-glow mb-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,white,transparent_40%)]" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-medium">
            <Activity className="w-3 h-3" /> Overview
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mt-3">Admin Dashboard</h1>
          <p className="text-brand-50 mt-2">Monitor bookings, doctors, users and revenue in real-time.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users} label="Total Patients" value={stats.total_patients || 0} tint="brand" />
        <StatCard icon={Stethoscope} label="Doctors" value={stats.total_doctors || 0} tint="purple" />
        <StatCard icon={Calendar} label="Appointments" value={stats.total_appointments} tint="amber" />
        <StatCard icon={DollarSign} label="Revenue" value={currency(stats.total_revenue || 0)} tint="emerald" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-500" /> Bookings — Last 14 Days
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trend}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3390fa" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#3390fa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="date" fontSize={12} stroke="#94a3b8" />
              <YAxis fontSize={12} stroke="#94a3b8" allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#3390fa"
                strokeWidth={3}
                dot={{ fill: '#3390fa', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold mb-4">Appointment Status</h2>
          {statusData.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-slate-500 py-12 text-sm">No data yet</p>
          )}
        </div>

        <div className="card p-6 lg:col-span-3">
          <h2 className="font-semibold mb-4">Appointments by Status</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="name" fontSize={12} stroke="#94a3b8" />
              <YAxis fontSize={12} stroke="#94a3b8" allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {statusData.map((entry, index) => (
                  <Cell key={`c-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
