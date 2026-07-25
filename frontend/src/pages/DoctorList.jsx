import { useEffect, useState } from 'react'
import { Search, SlidersHorizontal, Loader2, X } from 'lucide-react'
import { doctorsApi } from '../services/api'
import DoctorCard from '../components/DoctorCard'

const DoctorList = () => {
  const [doctors, setDoctors] = useState([])
  const [specialties, setSpecialties] = useState([])
  const [filters, setFilters] = useState({
    q: '',
    specialty: '',
    min_experience: '',
    max_fee: '',
    sort_by: 'rating',
  })
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''))
      const r = await doctorsApi.list(params)
      setDoctors(r.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    doctorsApi.specialties().then((r) => setSpecialties(r.data))
  }, [])

  useEffect(() => {
    const id = setTimeout(load, 300)
    return () => clearTimeout(id)
    // eslint-disable-next-line
  }, [filters])

  const reset = () => setFilters({ q: '', specialty: '', min_experience: '', max_fee: '', sort_by: 'rating' })

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Find Your Doctor</h1>
        <p className="text-slate-500 mt-1">Browse certified specialists and book your appointment instantly.</p>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            className="input pl-10"
            placeholder="Search by doctor name, specialty..."
          />
        </div>
        <select
          value={filters.sort_by}
          onChange={(e) => setFilters({ ...filters, sort_by: e.target.value })}
          className="input w-auto"
        >
          <option value="rating">Top Rated</option>
          <option value="experience">Most Experienced</option>
          <option value="fee">Lowest Fee</option>
          <option value="name">A-Z</option>
        </select>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary ${showFilters ? '!bg-brand-50 !text-brand-700 dark:!bg-brand-500/10 dark:!text-brand-300' : ''}`}
        >
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </button>
      </div>

      {showFilters && (
        <div className="card p-4 mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="label">Specialty</label>
            <select
              value={filters.specialty}
              onChange={(e) => setFilters({ ...filters, specialty: e.target.value })}
              className="input"
            >
              <option value="">All specialties</option>
              {specialties.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Min. Experience (yrs)</label>
            <input
              type="number"
              min="0"
              value={filters.min_experience}
              onChange={(e) => setFilters({ ...filters, min_experience: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Max Fee ($)</label>
            <input
              type="number"
              min="0"
              value={filters.max_fee}
              onChange={(e) => setFilters({ ...filters, max_fee: e.target.value })}
              className="input"
            />
          </div>
          <button onClick={reset} className="btn-ghost">
            <X className="w-4 h-4" /> Reset
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
        </div>
      ) : doctors.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-slate-500">No doctors match your search. Try adjusting the filters.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-500 mb-4">{doctors.length} doctor{doctors.length > 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {doctors.map((d) => (
              <DoctorCard key={d.id} doctor={d} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default DoctorList
