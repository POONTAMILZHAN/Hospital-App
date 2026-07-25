import { Calendar, Clock, FileText, Video, MapPin, X, Check, Star } from 'lucide-react'
import { fmtDateTime, fmtDate, statusColor, initials, avatarGradient } from '../utils/format'
import { Link } from 'react-router-dom'

const AppointmentCard = ({ appointment, perspective = 'patient', onCancel, onComplete, onReview }) => {
  const other = perspective === 'patient' ? appointment.doctor.user : appointment.patient
  const isUpcoming =
    ['confirmed', 'pending'].includes(appointment.status) &&
    new Date(appointment.scheduled_at) > new Date()

  return (
    <div className="card p-5 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between gap-4 flex-wrap sm:flex-nowrap">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${avatarGradient(other.full_name)} flex items-center justify-center text-white font-bold flex-shrink-0`}
          >
            {initials(other.full_name)}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 truncate">
              {perspective === 'patient' ? other.full_name : other.full_name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {perspective === 'patient' ? appointment.doctor.specialty : other.email}
            </p>
            <div className="flex items-center gap-3 mt-2 text-sm text-slate-600 dark:text-slate-400 flex-wrap">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {fmtDate(appointment.scheduled_at)}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {new Date(appointment.scheduled_at).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </span>
              <span className="flex items-center gap-1">
                {appointment.appointment_type === 'video' ? (
                  <><Video className="w-3.5 h-3.5" /> Video</>
                ) : (
                  <><MapPin className="w-3.5 h-3.5" /> In-person</>
                )}
              </span>
            </div>
          </div>
        </div>
        <span className={statusColor(appointment.status)}>{appointment.status}</span>
      </div>

      {(appointment.reason || appointment.symptoms) && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm">
          {appointment.reason && (
            <p className="text-slate-700 dark:text-slate-300">
              <span className="font-medium">Reason:</span> {appointment.reason}
            </p>
          )}
          {appointment.symptoms && perspective !== 'patient' && (
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              <span className="font-medium">Symptoms:</span> {appointment.symptoms}
            </p>
          )}
        </div>
      )}

      {appointment.diagnosis && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            <span className="font-medium">Diagnosis:</span> {appointment.diagnosis}
          </p>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 flex-wrap">
        <Link to={`/appointments/${appointment.id}`} className="btn-ghost text-xs">
          <FileText className="w-3.5 h-3.5" /> Details
        </Link>
        {appointment.meeting_link && isUpcoming && (
          <a href={appointment.meeting_link} target="_blank" rel="noreferrer" className="btn-secondary text-xs">
            <Video className="w-3.5 h-3.5" /> Join
          </a>
        )}
        {isUpcoming && onCancel && (
          <button onClick={() => onCancel(appointment)} className="btn-ghost text-xs text-rose-600">
            <X className="w-3.5 h-3.5" /> Cancel
          </button>
        )}
        {perspective !== 'patient' && appointment.status === 'confirmed' && onComplete && (
          <button onClick={() => onComplete(appointment)} className="btn-primary text-xs">
            <Check className="w-3.5 h-3.5" /> Complete
          </button>
        )}
        {perspective === 'patient' && appointment.status === 'completed' && onReview && !appointment.review && (
          <button onClick={() => onReview(appointment)} className="btn-secondary text-xs">
            <Star className="w-3.5 h-3.5" /> Review
          </button>
        )}
      </div>
    </div>
  )
}

export default AppointmentCard
