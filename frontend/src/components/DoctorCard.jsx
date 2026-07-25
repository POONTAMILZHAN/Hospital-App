import { Link } from 'react-router-dom'
import { Star, Award, Calendar, DollarSign, Languages } from 'lucide-react'
import { initials, avatarGradient, currency } from '../utils/format'

const DoctorCard = ({ doctor }) => {
  const u = doctor.user
  return (
    <div className="card p-5 hover:shadow-xl transition-all hover:-translate-y-1 group">
      <div className="flex items-start gap-4">
        <div
          className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${avatarGradient(u.full_name)} flex items-center justify-center text-white font-bold text-lg shadow-md flex-shrink-0`}
        >
          {initials(u.full_name)}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 truncate">{u.full_name}</h3>
          <p className="text-sm text-brand-600 dark:text-brand-400 font-medium">{doctor.specialty}</p>
          <p className="text-xs text-slate-500 mt-1 truncate">{doctor.qualification}</p>
          {doctor.total_reviews > 0 && (
            <div className="flex items-center gap-1 mt-2">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="text-sm font-semibold">{doctor.rating.toFixed(1)}</span>
              <span className="text-xs text-slate-500">({doctor.total_reviews})</span>
            </div>
          )}
        </div>
      </div>

      {doctor.bio && (
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-4 line-clamp-2">{doctor.bio}</p>
      )}

      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="text-center">
          <Award className="w-4 h-4 mx-auto text-slate-400" />
          <p className="text-xs mt-1 text-slate-500">Experience</p>
          <p className="text-sm font-semibold">{doctor.experience_years}y</p>
        </div>
        <div className="text-center border-x border-slate-100 dark:border-slate-800">
          <DollarSign className="w-4 h-4 mx-auto text-slate-400" />
          <p className="text-xs mt-1 text-slate-500">Fee</p>
          <p className="text-sm font-semibold">{currency(doctor.consultation_fee)}</p>
        </div>
        <div className="text-center">
          <Languages className="w-4 h-4 mx-auto text-slate-400" />
          <p className="text-xs mt-1 text-slate-500">Languages</p>
          <p className="text-sm font-semibold truncate" title={doctor.languages}>
            {doctor.languages ? doctor.languages.split(',')[0] : '-'}
          </p>
        </div>
      </div>

      <Link
        to={`/doctors/${doctor.id}`}
        className="btn-primary w-full mt-4 group-hover:scale-[1.02] transition-transform"
      >
        <Calendar className="w-4 h-4" />
        Book Appointment
      </Link>
    </div>
  )
}

export default DoctorCard
