import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck, Info, AlertTriangle, CheckCircle } from 'lucide-react'
import { notificationsApi } from '../services/api'
import { fmtRelative } from '../utils/format'
import { useNavigate } from 'react-router-dom'

const iconFor = (type) => {
  switch (type) {
    case 'success':
      return <CheckCircle className="w-4 h-4 text-emerald-500" />
    case 'warning':
      return <AlertTriangle className="w-4 h-4 text-amber-500" />
    default:
      return <Info className="w-4 h-4 text-brand-500" />
  }
}

const NotificationBell = () => {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)
  const navigate = useNavigate()
  const ref = useRef()

  const load = async () => {
    try {
      const [notifs, count] = await Promise.all([notificationsApi.list(false), notificationsApi.unreadCount()])
      setItems(notifs.data)
      setUnread(count.data.count)
    } catch { /* ignore */ }
  }

  useEffect(() => {
    load()
    const id = setInterval(load, 30000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleClick = async (n) => {
    if (!n.is_read) {
      await notificationsApi.markRead(n.id)
      load()
    }
    if (n.link) navigate(n.link)
    setOpen(false)
  }

  const markAll = async () => {
    await notificationsApi.markAllRead()
    load()
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 card p-0 shadow-xl z-50 max-h-[500px] overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-semibold">Notifications</h3>
            {unread > 0 && (
              <button onClick={markAll} className="text-xs text-brand-600 hover:underline flex items-center gap-1">
                <CheckCheck className="w-3 h-3" /> Mark all read
              </button>
            )}
          </div>
          <div className="overflow-y-auto max-h-[400px]">
            {items.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                No notifications yet
              </div>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleClick(n)}
                  className={`w-full text-left p-4 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition ${
                    !n.is_read ? 'bg-brand-50/50 dark:bg-brand-500/5' : ''
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="mt-0.5">{iconFor(n.type)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{n.title}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{fmtRelative(n.created_at)}</p>
                    </div>
                    {!n.is_read && <div className="w-2 h-2 rounded-full bg-brand-500 mt-2" />}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell
