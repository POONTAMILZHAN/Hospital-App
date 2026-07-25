import { useEffect, useState } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { adminApi } from '../services/api'
import { initials, avatarGradient, fmtDate } from '../utils/format'

const AdminUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')

  useEffect(() => {
    adminApi.users()
      .then((r) => setUsers(r.data))
      .finally(() => setLoading(false))
  }, [])

  const filtered = users.filter((u) => {
    const matchQ = !q || u.full_name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase())
    const matchR = !role || u.role === role
    return matchQ && matchR
  })

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-1">User Management</h1>
      <p className="text-slate-500 text-sm mb-6">All registered users on the platform</p>

      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search users..."
            className="input pl-10"
          />
        </div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className="input w-auto">
          <option value="">All roles</option>
          <option value="patient">Patients</option>
          <option value="doctor">Doctors</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="text-left px-6 py-3 font-medium text-slate-600 dark:text-slate-300">User</th>
                  <th className="text-left px-6 py-3 font-medium text-slate-600 dark:text-slate-300">Role</th>
                  <th className="text-left px-6 py-3 font-medium text-slate-600 dark:text-slate-300">Phone</th>
                  <th className="text-left px-6 py-3 font-medium text-slate-600 dark:text-slate-300">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30"
                  >
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarGradient(u.full_name)} flex items-center justify-center text-white text-xs font-bold`}
                        >
                          {initials(u.full_name)}
                        </div>
                        <div>
                          <p className="font-medium">{u.full_name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={
                          u.role === 'admin'
                            ? 'badge-red'
                            : u.role === 'doctor'
                            ? 'badge-blue'
                            : 'badge-green'
                        }
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400">{u.phone || '-'}</td>
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400">{fmtDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <p className="p-8 text-center text-slate-500 text-sm">No users found</p>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminUsers
