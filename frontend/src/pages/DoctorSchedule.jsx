import { useEffect, useState } from 'react'
import { Plus, Trash2, Loader2, Save } from 'lucide-react'
import { doctorsApi } from '../services/api'
import toast from 'react-hot-toast'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const DoctorSchedule = () => {
  const [profile, setProfile] = useState(null)
  const [newSlot, setNewSlot] = useState({ day_of_week: 0, start_time: '09:00', end_time: '17:00' })
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ specialty: '', qualification: '', consultation_fee: 0, bio: '', experience_years: 0, languages: '', slot_duration_minutes: 30 })

  const load = () => {
    doctorsApi.me().then((r) => {
      setProfile(r.data)
      setForm({
        specialty: r.data.specialty,
        qualification: r.data.qualification,
        consultation_fee: r.data.consultation_fee,
        bio: r.data.bio || '',
        experience_years: r.data.experience_years,
        languages: r.data.languages || '',
        slot_duration_minutes: r.data.slot_duration_minutes,
      })
    })
  }

  useEffect(load, [])

  const addSlot = async () => {
    try {
      await doctorsApi.addAvailability(newSlot)
      toast.success('Availability added')
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed')
    }
  }

  const removeSlot = async (id) => {
    if (!confirm('Remove this slot?')) return
    await doctorsApi.removeAvailability(id)
    toast.success('Removed')
    load()
  }

  const saveProfile = async () => {
    try {
      await doctorsApi.updateMe(form)
      toast.success('Profile saved')
      setEditing(false)
      load()
    } catch {
      toast.error('Save failed')
    }
  }

  if (!profile) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    )
  }

  const groupedByDay = profile.availability.reduce((acc, a) => {
    acc[a.day_of_week] = acc[a.day_of_week] || []
    acc[a.day_of_week].push(a)
    return acc
  }, {})

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">Schedule & Profile</h1>
      <p className="text-slate-500 text-sm mt-1">Manage your working hours and professional details</p>

      <div className="card p-6 mt-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold">Professional Profile</h2>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="btn-secondary">Edit</button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => setEditing(false)} className="btn-ghost">Cancel</button>
              <button onClick={saveProfile} className="btn-primary"><Save className="w-4 h-4" /> Save</button>
            </div>
          )}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Specialty</label>
            <input className="input" disabled={!editing} value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
          </div>
          <div>
            <label className="label">Qualification</label>
            <input className="input" disabled={!editing} value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
          </div>
          <div>
            <label className="label">Experience (years)</label>
            <input type="number" className="input" disabled={!editing} value={form.experience_years}
              onChange={(e) => setForm({ ...form, experience_years: parseInt(e.target.value || 0) })} />
          </div>
          <div>
            <label className="label">Consultation Fee ($)</label>
            <input type="number" className="input" disabled={!editing} value={form.consultation_fee}
              onChange={(e) => setForm({ ...form, consultation_fee: parseFloat(e.target.value || 0) })} />
          </div>
          <div>
            <label className="label">Slot Duration (min)</label>
            <input type="number" className="input" disabled={!editing} value={form.slot_duration_minutes}
              onChange={(e) => setForm({ ...form, slot_duration_minutes: parseInt(e.target.value || 30) })} />
          </div>
          <div>
            <label className="label">Languages</label>
            <input className="input" disabled={!editing} value={form.languages}
              placeholder="English, Spanish"
              onChange={(e) => setForm({ ...form, languages: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Bio</label>
            <textarea rows="3" className="input" disabled={!editing} value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="card p-6 mt-6">
        <h2 className="font-semibold mb-4">Weekly Availability</h2>

        <div className="grid gap-3 mb-6">
          {DAYS.map((day, i) => (
            <div key={day} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div className="w-24 font-medium text-sm">{day}</div>
              <div className="flex-1 flex flex-wrap gap-2">
                {(groupedByDay[i] || []).map((s) => (
                  <div key={s.id} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 text-sm">
                    {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                    <button onClick={() => removeSlot(s.id)} className="ml-1 hover:text-rose-600">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {!groupedByDay[i] && <span className="text-xs text-slate-400">No hours set</span>}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
          <h3 className="font-medium mb-3 text-sm">Add availability slot</h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={newSlot.day_of_week}
              onChange={(e) => setNewSlot({ ...newSlot, day_of_week: parseInt(e.target.value) })}
              className="input"
            >
              {DAYS.map((d, i) => (
                <option key={d} value={i}>{d}</option>
              ))}
            </select>
            <input
              type="time"
              value={newSlot.start_time}
              onChange={(e) => setNewSlot({ ...newSlot, start_time: e.target.value })}
              className="input"
            />
            <input
              type="time"
              value={newSlot.end_time}
              onChange={(e) => setNewSlot({ ...newSlot, end_time: e.target.value })}
              className="input"
            />
            <button onClick={addSlot} className="btn-primary">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DoctorSchedule
