import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Loader2, Calendar } from 'lucide-react'
import { appointmentsApi } from '../services/api'
import AppointmentCard from '../components/AppointmentCard'
import toast from 'react-hot-toast'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'confirmed', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')

  const load = async () => {
    setLoading(true)
    try {
      const params = tab === 'all' ? {} : { status: tab }
      const r = await appointmentsApi.list(params)
      setAppointments(r.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line
  }, [tab])

  const cancelApt = async (apt) => {
    if (!confirm('Cancel this appointment?')) return
    await appointmentsApi.cancel(apt.id)
    toast.success('Cancelled')
    load()
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">My Appointments</h1>
          <p className="text-slate-500 text-sm mt-1">View, track, and manage your bookings</p>
        </div>
        <Link to="/doctors" className="btn-primary">
          <Search className="w-4 h-4" /> Book New
        </Link>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
              tab === t.key
                ? 'bg-brand-gradient text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
        </div>
      ) : appointments.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="font-medium">No appointments found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {appointments.map((a) => (
            <AppointmentCard key={a.id} appointment={a} perspective="patient" onCancel={cancelApt} />
          ))}
        </div>
      )}
    </div>
  )
}

export default PatientAppointments
