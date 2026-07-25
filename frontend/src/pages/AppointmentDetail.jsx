import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Stethoscope,
  FileText,
  Video,
  MapPin,
  Pill,
  Star,
  Loader2,
  X,
  Check,
} from 'lucide-react'
import { appointmentsApi, reviewsApi } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { fmtDate, fmtTime, statusColor, initials, avatarGradient } from '../utils/format'
import toast from 'react-hot-toast'

const AppointmentDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [apt, setApt] = useState(null)
  const [presc, setPresc] = useState(null)
  const [showRx, setShowRx] = useState(false)
  const [showReview, setShowReview] = useState(false)
  const [showComplete, setShowComplete] = useState(false)
  const [rxForm, setRxForm] = useState({ medications: '', instructions: '', follow_up_date: '' })
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [completeForm, setCompleteForm] = useState({ diagnosis: '', notes: '' })
  const [saving, setSaving] = useState(false)

  const load = () => {
    appointmentsApi.get(id).then((r) => {
      setApt(r.data)
      appointmentsApi.getPrescription(id).then((rp) => setPresc(rp.data)).catch(() => {})
    }).catch(() => navigate(-1))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line
  }, [id])

  const cancel = async () => {
    if (!confirm('Cancel this appointment?')) return
    await appointmentsApi.cancel(id)
    toast.success('Appointment cancelled')
    load()
  }

  const complete = async () => {
    setSaving(true)
    try {
      await appointmentsApi.update(id, { status: 'completed', ...completeForm })
      toast.success('Marked as completed')
      setShowComplete(false)
      load()
    } finally {
      setSaving(false)
    }
  }

  const submitRx = async () => {
    setSaving(true)
    try {
      await appointmentsApi.createPrescription(id, rxForm)
      toast.success('Prescription issued')
      setShowRx(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const submitReview = async () => {
    setSaving(true)
    try {
      await reviewsApi.create({ appointment_id: parseInt(id), ...reviewForm })
      toast.success('Thank you for your review!')
      setShowReview(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit')
    } finally {
      setSaving(false)
    }
  }

  if (!apt) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    )
  }

  const isPatient = user.role === 'patient'
  const isDoctor = user.role === 'doctor'
  const isUpcoming = ['confirmed', 'pending'].includes(apt.status) && new Date(apt.scheduled_at) > new Date()
  const isCompleted = apt.status === 'completed'

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="card p-6">
        <div className="flex justify-between items-start mb-4 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Appointment #{apt.id}</h1>
            <p className="text-slate-500 mt-1">Booked on {fmtDate(apt.created_at)}</p>
          </div>
          <span className={`${statusColor(apt.status)} !text-sm !px-3 !py-1`}>{apt.status.toUpperCase()}</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 mt-6">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <User className="w-3 h-3" /> Patient
            </p>
            <div className="flex items-center gap-3 mt-2">
              <div
                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${avatarGradient(apt.patient.full_name)} flex items-center justify-center text-white font-bold text-sm`}
              >
                {initials(apt.patient.full_name)}
              </div>
              <div>
                <p className="font-semibold">{apt.patient.full_name}</p>
                <p className="text-xs text-slate-500">{apt.patient.email}</p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <Stethoscope className="w-3 h-3" /> Doctor
            </p>
            <div className="flex items-center gap-3 mt-2">
              <div
                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${avatarGradient(apt.doctor.user.full_name)} flex items-center justify-center text-white font-bold text-sm`}
              >
                {initials(apt.doctor.user.full_name)}
              </div>
              <div>
                <p className="font-semibold">{apt.doctor.user.full_name}</p>
                <p className="text-xs text-brand-600">{apt.doctor.specialty}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            <Calendar className="w-4 h-4 text-brand-500" />
            <p className="text-xs text-slate-500 mt-1">Date</p>
            <p className="font-semibold text-sm">{fmtDate(apt.scheduled_at)}</p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            <Clock className="w-4 h-4 text-brand-500" />
            <p className="text-xs text-slate-500 mt-1">Time</p>
            <p className="font-semibold text-sm">{fmtTime(apt.scheduled_at)}</p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            {apt.appointment_type === 'video' ? (
              <Video className="w-4 h-4 text-brand-500" />
            ) : (
              <MapPin className="w-4 h-4 text-brand-500" />
            )}
            <p className="text-xs text-slate-500 mt-1">Type</p>
            <p className="font-semibold text-sm capitalize">{apt.appointment_type.replace('_', ' ')}</p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            <Clock className="w-4 h-4 text-brand-500" />
            <p className="text-xs text-slate-500 mt-1">Duration</p>
            <p className="font-semibold text-sm">{apt.duration_minutes} min</p>
          </div>
        </div>

        {(apt.reason || apt.symptoms) && (
          <div className="mt-6 space-y-3">
            {apt.reason && (
              <div>
                <p className="text-xs font-medium text-slate-500">Reason</p>
                <p className="text-sm mt-1">{apt.reason}</p>
              </div>
            )}
            {apt.symptoms && (
              <div>
                <p className="text-xs font-medium text-slate-500">Symptoms</p>
                <p className="text-sm mt-1">{apt.symptoms}</p>
              </div>
            )}
          </div>
        )}

        {(apt.diagnosis || apt.notes) && (
          <div className="mt-6 p-4 rounded-xl bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/20">
            <p className="text-xs font-semibold text-brand-700 dark:text-brand-300 mb-2">Clinical Notes</p>
            {apt.diagnosis && (
              <div className="mb-2">
                <p className="text-xs font-medium text-slate-500">Diagnosis</p>
                <p className="text-sm">{apt.diagnosis}</p>
              </div>
            )}
            {apt.notes && (
              <div>
                <p className="text-xs font-medium text-slate-500">Notes</p>
                <p className="text-sm">{apt.notes}</p>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 flex-wrap">
          {apt.meeting_link && isUpcoming && (
            <a href={apt.meeting_link} target="_blank" rel="noreferrer" className="btn-primary">
              <Video className="w-4 h-4" /> Join Video Call
            </a>
          )}
          {isUpcoming && (
            <button onClick={cancel} className="btn-secondary text-rose-600">
              <X className="w-4 h-4" /> Cancel Appointment
            </button>
          )}
          {isDoctor && apt.status === 'confirmed' && (
            <button onClick={() => setShowComplete(true)} className="btn-primary">
              <Check className="w-4 h-4" /> Mark Completed
            </button>
          )}
          {isDoctor && isCompleted && !presc && (
            <button onClick={() => setShowRx(true)} className="btn-secondary">
              <Pill className="w-4 h-4" /> Add Prescription
            </button>
          )}
          {isPatient && isCompleted && !apt.review && (
            <button onClick={() => setShowReview(true)} className="btn-secondary">
              <Star className="w-4 h-4" /> Leave Review
            </button>
          )}
        </div>
      </div>

      {presc && (
        <div className="card p-6 mt-6">
          <h2 className="font-semibold flex items-center gap-2 mb-4">
            <Pill className="w-4 h-4 text-emerald-500" /> Prescription
          </h2>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Medications</p>
              <p className="text-sm whitespace-pre-wrap mt-1">{presc.medications}</p>
            </div>
            {presc.instructions && (
              <div>
                <p className="text-xs font-medium text-slate-500">Instructions</p>
                <p className="text-sm whitespace-pre-wrap mt-1">{presc.instructions}</p>
              </div>
            )}
            {presc.follow_up_date && (
              <div>
                <p className="text-xs font-medium text-slate-500">Follow-up Date</p>
                <p className="text-sm mt-1">{presc.follow_up_date}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Complete modal */}
      {showComplete && (
        <Modal title="Complete Appointment" onClose={() => setShowComplete(false)}>
          <label className="label">Diagnosis</label>
          <input
            className="input mb-3"
            value={completeForm.diagnosis}
            onChange={(e) => setCompleteForm({ ...completeForm, diagnosis: e.target.value })}
          />
          <label className="label">Notes</label>
          <textarea
            rows="4"
            className="input"
            value={completeForm.notes}
            onChange={(e) => setCompleteForm({ ...completeForm, notes: e.target.value })}
          />
          <button onClick={complete} disabled={saving} className="btn-primary w-full mt-4">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Mark Completed'}
          </button>
        </Modal>
      )}

      {/* Prescription modal */}
      {showRx && (
        <Modal title="Issue Prescription" onClose={() => setShowRx(false)}>
          <label className="label">Medications *</label>
          <textarea
            rows="4"
            required
            className="input mb-3"
            placeholder="e.g.&#10;Paracetamol 500mg - 1 tab, 3 times daily x 5 days&#10;Amoxicillin 250mg - 1 tab, 2 times daily x 7 days"
            value={rxForm.medications}
            onChange={(e) => setRxForm({ ...rxForm, medications: e.target.value })}
          />
          <label className="label">Instructions</label>
          <textarea
            rows="3"
            className="input mb-3"
            placeholder="Take with food. Avoid alcohol..."
            value={rxForm.instructions}
            onChange={(e) => setRxForm({ ...rxForm, instructions: e.target.value })}
          />
          <label className="label">Follow-up Date</label>
          <input
            type="date"
            className="input"
            value={rxForm.follow_up_date}
            onChange={(e) => setRxForm({ ...rxForm, follow_up_date: e.target.value })}
          />
          <button onClick={submitRx} disabled={saving || !rxForm.medications} className="btn-primary w-full mt-4">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Prescription'}
          </button>
        </Modal>
      )}

      {/* Review modal */}
      {showReview && (
        <Modal title="Leave a Review" onClose={() => setShowReview(false)}>
          <label className="label">Your Rating</label>
          <div className="flex gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setReviewForm({ ...reviewForm, rating: n })}
                className="hover:scale-110 transition"
              >
                <Star
                  className={`w-8 h-8 ${n <= reviewForm.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                />
              </button>
            ))}
          </div>
          <label className="label">Comment (optional)</label>
          <textarea
            rows="4"
            className="input"
            placeholder="Share your experience..."
            value={reviewForm.comment}
            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
          />
          <button onClick={submitReview} disabled={saving} className="btn-primary w-full mt-4">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Review'}
          </button>
        </Modal>
      )}
    </div>
  )
}

const Modal = ({ title, children, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
    <div className="card p-6 w-full max-w-lg shadow-2xl animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">{title}</h3>
        <button onClick={onClose} className="btn-ghost !p-1.5">
          <X className="w-4 h-4" />
        </button>
      </div>
      {children}
    </div>
  </div>
)

export default AppointmentDetail
