import { useEffect, useState } from 'react'
import { Loader2, Calendar } from 'lucide-react'
import { appointmentsApi } from '../services/api'
import AppointmentCard from '../components/AppointmentCard'
import toast from 'react-hot-toast'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'confirmed', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('confirmed')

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

  const complete = async (apt) => {
    await appointmentsApi.update(apt.id, { status: 'completed' })
    toast.success('Marked completed')
    load()
  }

  const cancel = async (apt) => {
    if (!confirm('Cancel this appointment?')) return
    await appointmentsApi.update(apt.id, { status: 'cancelled', cancellation_reason: 'Cancelled by doctor' })
    toast.success('Cancelled')
    load()
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Appointments</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your patient appointments</p>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto">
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
            <AppointmentCard
              key={a.id}
              appointment={a}
              perspective="doctor"
              onComplete={complete}
              onCancel={cancel}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default DoctorAppointments
