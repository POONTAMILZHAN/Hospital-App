import { Link } from 'react-router-dom'
import {
  Stethoscope,
  Calendar,
  Shield,
  Zap,
  Star,
  Users,
  ArrowRight,
  Heart,
  Video,
  Bell,
  CheckCircle,
} from 'lucide-react'

const features = [
  {
    icon: Calendar,
    title: 'Smart Booking',
    desc: 'Real-time slot availability, instant confirmation, and conflict-free scheduling.',
    color: 'from-brand-500 to-accent-500',
  },
  {
    icon: Video,
    title: 'Video Consultations',
    desc: 'Meet doctors online with secure video calls, or in-person — your choice.',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: Bell,
    title: 'Live Notifications',
    desc: 'Get instant updates on bookings, prescriptions and appointment status.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    desc: 'JWT-based auth, role-based access, and encrypted medical records.',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    icon: Star,
    title: 'Verified Doctors',
    desc: 'Only board-certified specialists across cardiology, neurology, pediatrics and more.',
    color: 'from-rose-500 to-pink-500',
  },
  {
    icon: Zap,
    title: 'Digital Prescriptions',
    desc: 'Prescriptions generated instantly after every consultation.',
    color: 'from-indigo-500 to-blue-500',
  },
]

const stats = [
  { label: 'Certified Doctors', value: '8+', icon: Stethoscope },
  { label: 'Specialties', value: '8', icon: Heart },
  { label: 'Happy Patients', value: '1k+', icon: Users },
  { label: 'Avg Rating', value: '4.8', icon: Star },
]

const Landing = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      {/* Hero */}
      <section className="pt-16 pb-20 text-center relative">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-10 left-1/4 w-72 h-72 bg-brand-500/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute top-40 right-1/4 w-72 h-72 bg-accent-500/20 rounded-full blur-3xl animate-pulse-slow" />
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-500/10 border border-brand-200/50 dark:border-brand-500/20 text-brand-700 dark:text-brand-300 text-xs font-medium mb-6 animate-fade-in">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Trusted by patients across the country
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight animate-slide-up">
          Your Health, <br className="hidden sm:block" />
          <span className="gradient-text">Booked in Seconds</span>
        </h1>
        <p className="mt-6 text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto animate-slide-up">
          Discover certified doctors, book appointments instantly, and manage your healthcare journey — all in one modern, secure platform.
        </p>

        <div className="mt-8 flex items-center justify-center gap-3 flex-wrap animate-slide-up">
          <Link to="/signup" className="btn-primary px-6 py-3">
            Get Started Free <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/login" className="btn-secondary px-6 py-3">
            Sign In
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {stats.map((s) => (
            <div key={s.label} className="card p-4">
              <s.icon className="w-5 h-5 text-brand-500 mx-auto" />
              <p className="text-2xl font-bold mt-2 gradient-text">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold">
            Everything you need, <span className="gradient-text">nothing you don't</span>
          </h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            A modern, opinionated appointment system built for real-world hospital workflows.
          </p>
        </div>

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="card p-6 hover:shadow-xl transition-all hover:-translate-y-1 group">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}
              >
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="mt-4 font-semibold text-lg">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section className="py-20">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Heart,
              title: 'For Patients',
              points: ['Find doctors by specialty', 'Book in seconds', 'Track medical history', 'Rate & review'],
              tint: 'from-rose-500/10 to-pink-500/10',
            },
            {
              icon: Stethoscope,
              title: 'For Doctors',
              points: ['Manage schedule', 'View appointments', 'Digital prescriptions', 'Patient records'],
              tint: 'from-brand-500/10 to-accent-500/10',
            },
            {
              icon: Shield,
              title: 'For Admins',
              points: ['Onboard doctors', 'Monitor bookings', 'Revenue analytics', 'User management'],
              tint: 'from-purple-500/10 to-indigo-500/10',
            },
          ].map((role) => (
            <div key={role.title} className={`rounded-2xl border border-slate-200 dark:border-slate-800 p-6 bg-gradient-to-br ${role.tint}`}>
              <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center">
                <role.icon className="w-6 h-6 text-brand-600" />
              </div>
              <h3 className="mt-4 font-bold text-xl">{role.title}</h3>
              <ul className="mt-4 space-y-2">
                {role.points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="rounded-3xl bg-brand-gradient p-12 text-center text-white shadow-glow relative overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,white,transparent_40%)]" />
          <h2 className="text-3xl sm:text-4xl font-bold relative">Ready to take control of your health?</h2>
          <p className="mt-3 text-brand-50 relative">Join MediCare today — signup takes less than 30 seconds.</p>
          <Link
            to="/signup"
            className="mt-8 inline-flex items-center gap-2 bg-white text-brand-700 px-8 py-3 rounded-xl font-semibold hover:scale-105 transition-transform shadow-lg"
          >
            Create Account <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-slate-500 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Stethoscope className="w-4 h-4 text-brand-500" />
          <span className="font-semibold">MediCare</span>
        </div>
        <p>Built with React, FastAPI, Tailwind. A demo hospital appointment booking system.</p>
      </footer>
    </div>
  )
}

export default Landing
