import { useEffect, useState } from 'react'
import { Plus, Loader2, X } from 'lucide-react'
import { doctorsApi } from '../services/api'
import DoctorCard from '../components/DoctorCard'
import toast from 'react-hot-toast'

const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: '',
    specialty: '',
    qualification: '',
    experience_years: 0,
    consultation_fee: 100,
    bio: '',
    languages: '',
    slot_duration_minutes: 30,
  })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    doctorsApi.list()
      .then((r) => setDoctors(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await doctorsApi.create(form)
      toast.success('Doctor onboarded')
      setShowForm(false)
      setForm({
        email: '', password: '', full_name: '', phone: '', specialty: '', qualification: '',
        experience_years: 0, consultation_fee: 100, bio: '', languages: '', slot_duration_minutes: 30,
      })
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Doctors</h1>
          <p className="text-slate-500 text-sm mt-1">Onboard and manage doctors</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Doctor
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((d) => (
            <DoctorCard key={d.id} doctor={d} />
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="card p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Onboard New Doctor</h3>
              <button onClick={() => setShowForm(false)} className="btn-ghost !p-1.5">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="label">Full Name *</label>
                <input required className="input" value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
              </div>
              <div>
                <label className="label">Email *</label>
                <input required type="email" className="input" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="label">Password *</label>
                <input required minLength="6" className="input" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="label">Specialty *</label>
                <input required className="input" value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
              </div>
              <div>
                <label className="label">Qualification *</label>
                <input required className="input" value={form.qualification}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
              </div>
              <div>
                <label className="label">Experience (yrs)</label>
                <input type="number" className="input" value={form.experience_years}
                  onChange={(e) => setForm({ ...form, experience_years: parseInt(e.target.value || 0) })} />
              </div>
              <div>
                <label className="label">Fee ($)</label>
                <input type="number" className="input" value={form.consultation_fee}
                  onChange={(e) => setForm({ ...form, consultation_fee: parseFloat(e.target.value || 0) })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Languages</label>
                <input className="input" value={form.languages}
                  placeholder="English, Spanish"
                  onChange={(e) => setForm({ ...form, languages: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Bio</label>
                <textarea rows="3" className="input" value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </div>
              <button type="submit" disabled={saving} className="btn-primary sm:col-span-2 py-3">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Doctor'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDoctors
