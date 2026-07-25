import { format, formatDistanceToNow, parseISO } from 'date-fns'

export const fmtDate = (d) => (d ? format(parseISO(d), 'MMM d, yyyy') : '')
export const fmtTime = (d) => (d ? format(parseISO(d), 'h:mm a') : '')
export const fmtDateTime = (d) => (d ? format(parseISO(d), 'MMM d, yyyy · h:mm a') : '')
export const fmtRelative = (d) => (d ? formatDistanceToNow(parseISO(d), { addSuffix: true }) : '')

export const statusColor = (status) => {
  return (
    {
      confirmed: 'badge-blue',
      pending: 'badge-yellow',
      completed: 'badge-green',
      cancelled: 'badge-red',
      no_show: 'badge-gray',
    }[status] || 'badge-gray'
  )
}

export const currency = (v) => `$${Number(v || 0).toFixed(2)}`

export const initials = (name) => {
  if (!name) return '?'
  const parts = name.replace(/^Dr\.?\s+/i, '').split(' ')
  return (parts[0][0] + (parts[parts.length - 1][0] || '')).toUpperCase()
}

export const avatarGradient = (seed) => {
  const gradients = [
    'from-brand-500 to-accent-500',
    'from-purple-500 to-pink-500',
    'from-amber-500 to-orange-500',
    'from-emerald-500 to-cyan-500',
    'from-rose-500 to-purple-500',
    'from-indigo-500 to-blue-500',
  ]
  const idx = (seed?.length || 0) % gradients.length
  return gradients[idx]
}
