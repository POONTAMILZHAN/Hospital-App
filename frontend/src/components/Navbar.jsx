import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { LogOut, Moon, Sun, User, Menu, X, Stethoscope } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import NotificationBell from './NotificationBell'
import { initials, avatarGradient } from '../utils/format'

const Navbar = () => {
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenu, setUserMenu] = useState(false)

  const homeLink =
    user?.role === 'admin' ? '/admin' : user?.role === 'doctor' ? '/doctor' : user ? '/patient' : '/'

  const navLinks = user
    ? user.role === 'patient'
      ? [
          { to: '/patient', label: 'Dashboard' },
          { to: '/doctors', label: 'Find Doctors' },
          { to: '/appointments', label: 'My Appointments' },
        ]
      : user.role === 'doctor'
      ? [
          { to: '/doctor', label: 'Dashboard' },
          { to: '/doctor/appointments', label: 'Appointments' },
          { to: '/doctor/schedule', label: 'Schedule' },
        ]
      : [
          { to: '/admin', label: 'Dashboard' },
          { to: '/admin/users', label: 'Users' },
          { to: '/admin/doctors', label: 'Doctors' },
        ]
    : []

  return (
    <nav className="sticky top-0 z-40 backdrop-blur-lg bg-white/70 dark:bg-slate-950/70 border-b border-slate-200/60 dark:border-slate-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to={homeLink} className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-brand-gradient flex items-center justify-center shadow-md shadow-brand-500/30 group-hover:scale-110 transition-transform">
              <Stethoscope className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-bold gradient-text">MediCare</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-brand-600 bg-brand-50 dark:text-brand-400 dark:bg-brand-500/10'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {user ? (
              <>
                <NotificationBell />
                <div className="relative">
                  <button
                    onClick={() => setUserMenu(!userMenu)}
                    className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <div
                      className={`w-8 h-8 rounded-full bg-gradient-to-br ${avatarGradient(user.full_name)} flex items-center justify-center text-white text-xs font-bold`}
                    >
                      {initials(user.full_name)}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-slate-700 dark:text-slate-200">
                      {user.full_name.split(' ')[0]}
                    </span>
                  </button>
                  {userMenu && (
                    <div
                      className="absolute right-0 mt-2 w-56 card p-2 shadow-xl z-50"
                      onMouseLeave={() => setUserMenu(false)}
                    >
                      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{user.full_name}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                        <span className="badge-blue mt-1 inline-block">{user.role}</span>
                      </div>
                      <button
                        onClick={() => {
                          setUserMenu(false)
                          navigate('/profile')
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                      >
                        <User className="w-4 h-4" /> Profile
                      </button>
                      <button
                        onClick={() => {
                          setUserMenu(false)
                          logout()
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-rose-50 text-rose-600 dark:hover:bg-rose-500/10"
                      >
                        <LogOut className="w-4 h-4" /> Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="btn-ghost">Login</Link>
                <Link to="/signup" className="btn-primary">Get Started</Link>
              </div>
            )}

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 space-y-1">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400' : 'text-slate-600 dark:text-slate-300'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            {!user && (
              <>
                <Link to="/login" className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-200">
                  Login
                </Link>
                <Link to="/signup" className="block px-4 py-2 text-sm font-semibold text-brand-600">
                  Get Started
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
