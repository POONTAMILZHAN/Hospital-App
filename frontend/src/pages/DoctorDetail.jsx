import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Star,
  Award,
  DollarSign,
  Languages,
  Calendar,
  FileBadge,
  ArrowLeft,
  Loader2,
  MessageSquare,
} from 'lucide-react'
import { doctorsApi } from '../services/api'
import { initials, avatarGradient, currency, fmtRelative } from '../utils/format'

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const DoctorDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [doctor, setDoctor] = useState(null)
  const [reviews, setReviews] = useState([])

  useEffect(() => {
    Promise.all([doctorsApi.get(id), doctorsApi.reviews(id)])
      .then(([d, r]) => {
        setDoctor(d.data)
        setReviews(r.data)
      })
      .catch(() => navigate('/doctors'))
    // eslint-disable-next-line
  }, [id])

  if (!doctor) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    )
  }

  const groupedAvailability = doctor.availability.reduce((acc, a) => {
    acc[a.day_of_week] = acc[a.day_of_week] || []
    acc[a.day_of_week].push(a)
    return acc
  }, {})

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="card overflow-hidden">
        <div className="h-32 bg-brand-gradient relative">
          <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top_left,white,transparent_40%)]" />
        </div>
        <div className="p-6 -mt-16">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-end gap-4">
              <div
                className={`w-28 h-28 rounded-2xl bg-gradient-to-br ${avatarGradient(doctor.user.full_name)} flex items-center justify-center text-white font-bold text-4xl shadow-xl ring-4 ring-white dark:ring-slate-900`}
              >
                {initials(doctor.user.full_name)}
              </div>
              <div className="pb-2">
                <h1 className="text-2xl font-bold">{doctor.user.full_name}</h1>
                <p className="text-brand-600 dark:text-brand-400 font-medium">{doctor.specialty}</p>
                <p className="text-sm text-slate-500 mt-1">{doctor.qualification}</p>
              </div>
            </div>
            <button
              onClick={() => navigate(`/doctors/${doctor.id}/book`)}
              className="btn-primary px-6 py-3"
            >
              <Calendar className="w-4 h-4" /> Book Appointment
            </button>
          </div>

          {doctor.total_reviews > 0 && (
            <div className="flex items-center gap-2 mt-4">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${n <= Math.round(doctor.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold">{doctor.rating.toFixed(1)}</span>
              <span className="text-sm text-slate-500">({doctor.total_reviews} reviews)</span>
            </div>
          )}

          {doctor.bio && (
            <div className="mt-6">
              <h2 className="font-semibold mb-2">About</h2>
              <p className="text-slate-600 dark:text-slate-400">{doctor.bio}</p>
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { icon: Award, label: 'Experience', value: `${doctor.experience_years} years` },
              { icon: DollarSign, label: 'Fee', value: currency(doctor.consultation_fee) },
              { icon: Languages, label: 'Languages', value: doctor.languages || '-' },
              { icon: FileBadge, label: 'Slot', value: `${doctor.slot_duration_minutes} min` },
            ].map((s) => (
              <div key={s.label} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <s.icon className="w-4 h-4 text-brand-500" />
                <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                <p className="font-semibold text-sm mt-0.5">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <h2 className="font-semibold mb-3">Availability</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {DAY_NAMES.map((name, i) => {
                const slots = groupedAvailability[i] || []
                return (
                  <div
                    key={name}
                    className={`rounded-xl p-3 text-center border ${
                      slots.length
                        ? 'border-brand-200 bg-brand-50 dark:bg-brand-500/10 dark:border-brand-500/20'
                        : 'border-slate-200 dark:border-slate-800 opacity-50'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{name}</p>
                    {slots.length ? (
                      slots.map((s) => (
                        <p key={s.id} className="text-[11px] mt-1 text-slate-600 dark:text-slate-400">
                          {s.start_time.slice(0, 5)}-{s.end_time.slice(0, 5)}
                        </p>
                      ))
                    ) : (
                      <p className="text-[11px] mt-1 text-slate-400">Closed</p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6 mt-6">
        <h2 className="font-semibold flex items-center gap-2 mb-4">
          <MessageSquare className="w-4 h-4" /> Patient Reviews
        </h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No reviews yet — be the first!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r.id} className="pb-4 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarGradient(r.patient.full_name)} flex items-center justify-center text-white text-xs font-bold`}
                  >
                    {initials(r.patient.full_name)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{r.patient.full_name}</p>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3 h-3 ${n <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                        />
                      ))}
                      <span className="text-xs text-slate-400 ml-2">{fmtRelative(r.created_at)}</span>
                    </div>
                  </div>
                </div>
                {r.comment && <p className="text-sm text-slate-700 dark:text-slate-300 ml-12">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default DoctorDetail
