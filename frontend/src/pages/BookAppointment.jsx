import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, ChevronLeft, ChevronRight, Loader2, Video, MapPin } from 'lucide-react'
import { doctorsApi, appointmentsApi } from '../services/api'
import { initials, avatarGradient, currency } from '../utils/format'
import toast from 'react-hot-toast'

const BookAppointment = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [doctor, setDoctor] = useState(null)
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [slots, setSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [type, setType] = useState('in_person')
  const [reason, setReason] = useState('')
  const [symptoms, setSymptoms] = useState('')
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)

  const dateStr = (d) => d.toISOString().split('T')[0]

  const loadSlots = async (date) => {
    setLoading(true)
    setSelectedSlot(null)
    try {
      const r = await doctorsApi.slots(id, dateStr(date))
      setSlots(r.data.slots)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    doctorsApi.get(id).then((r) => setDoctor(r.data))
  }, [id])

  useEffect(() => {
    loadSlots(selectedDate)
    // eslint-disable-next-line
  }, [selectedDate, id])

  const changeDate = (delta) => {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() + delta)
    if (d >= new Date().setHours(0, 0, 0, 0)) setSelectedDate(d)
  }

  const book = async () => {
    if (!selectedSlot) return toast.error('Please select a time slot')
    setBooking(true)
    try {
      const r = await appointmentsApi.book({
        doctor_id: parseInt(id),
        scheduled_at: selectedSlot,
        appointment_type: type,
        reason,
        symptoms,
      })
      toast.success('Appointment booked successfully!')
      navigate(`/appointments/${r.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Booking failed')
    } finally {
      setBooking(false)
    }
  }

  if (!doctor) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    )
  }

  const isToday = selectedDate.toDateString() === new Date().toDateString()

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-500" /> Select Date
            </h2>
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => changeDate(-1)}
                disabled={isToday}
                className="btn-ghost !p-2 disabled:opacity-30"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="text-center">
                <p className="text-lg font-semibold">
                  {selectedDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
                <p className="text-xs text-slate-500">
                  {isToday ? "Today" : selectedDate.toLocaleDateString('en-US', { year: 'numeric' })}
                </p>
              </div>
              <button onClick={() => changeDate(1)} className="btn-ghost !p-2">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2 mt-4">
              {[...Array(7)].map((_, i) => {
                const d = new Date()
                d.setDate(d.getDate() + i)
                const active = dateStr(d) === dateStr(selectedDate)
                return (
                  <button
                    key={i}
                    onClick={() => setSelectedDate(d)}
                    className={`rounded-xl p-3 text-center transition ${
                      active
                        ? 'bg-brand-gradient text-white shadow-md'
                        : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700'
                    }`}
                  >
                    <p className="text-[10px] font-medium uppercase opacity-70">
                      {d.toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <p className="text-lg font-bold">{d.getDate()}</p>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold mb-4">Available Time Slots</h2>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
              </div>
            ) : slots.length === 0 ? (
              <p className="text-slate-500 text-sm py-4 text-center">
                Doctor is not available on this day. Please choose another date.
              </p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {slots.map((slot) => {
                  const time = new Date(slot.start).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                  })
                  const active = selectedSlot === slot.start
                  return (
                    <button
                      key={slot.start}
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot.start)}
                      className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                        active
                          ? 'bg-brand-gradient text-white shadow-md'
                          : slot.available
                          ? 'bg-slate-50 hover:bg-brand-50 hover:text-brand-700 dark:bg-slate-800 dark:hover:bg-brand-500/10 dark:hover:text-brand-300'
                          : 'bg-slate-100 text-slate-400 line-through cursor-not-allowed dark:bg-slate-800/50'
                      }`}
                    >
                      {time}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="card p-6">
            <h2 className="font-semibold mb-4">Consultation Type</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setType('in_person')}
                className={`p-4 rounded-xl border-2 transition ${
                  type === 'in_person'
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <MapPin className="w-5 h-5 mx-auto text-brand-500" />
                <p className="font-medium mt-2">In-Person</p>
                <p className="text-xs text-slate-500 mt-1">Visit the clinic</p>
              </button>
              <button
                onClick={() => setType('video')}
                className={`p-4 rounded-xl border-2 transition ${
                  type === 'video'
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <Video className="w-5 h-5 mx-auto text-brand-500" />
                <p className="font-medium mt-2">Video Call</p>
                <p className="text-xs text-slate-500 mt-1">Online consultation</p>
              </button>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold mb-4">Reason for Visit</h2>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. General checkup, follow-up..."
              className="input mb-3"
            />
            <label className="label">Symptoms (optional)</label>
            <textarea
              rows="3"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Describe any symptoms you're experiencing..."
              className="input"
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-20">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div
                className={`w-14 h-14 rounded-xl bg-gradient-to-br ${avatarGradient(doctor.user.full_name)} flex items-center justify-center text-white font-bold`}
              >
                {initials(doctor.user.full_name)}
              </div>
              <div>
                <h3 className="font-bold">{doctor.user.full_name}</h3>
                <p className="text-sm text-brand-600">{doctor.specialty}</p>
              </div>
            </div>

            <div className="py-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Date</span>
                <span className="font-medium">
                  {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Time</span>
                <span className="font-medium">
                  {selectedSlot
                    ? new Date(selectedSlot).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      })
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Duration</span>
                <span className="font-medium">{doctor.slot_duration_minutes} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Type</span>
                <span className="font-medium capitalize">{type.replace('_', ' ')}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-medium">Consultation Fee</span>
              <span className="text-2xl font-bold gradient-text">{currency(doctor.consultation_fee)}</span>
            </div>

            <button
              onClick={book}
              disabled={!selectedSlot || booking}
              className="btn-primary w-full mt-4 py-3"
            >
              {booking ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Booking'}
            </button>
            <p className="text-[11px] text-center text-slate-400 mt-2">
              By booking, you agree to MediCare's terms of service
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookAppointment
