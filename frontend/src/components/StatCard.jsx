const StatCard = ({ icon: Icon, label, value, trend, tint = 'brand' }) => {
  const tintMap = {
    brand: 'from-brand-500 to-accent-500',
    purple: 'from-purple-500 to-pink-500',
    amber: 'from-amber-500 to-orange-500',
    emerald: 'from-emerald-500 to-teal-500',
    rose: 'from-rose-500 to-pink-500',
  }
  return (
    <div className="card p-5 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="text-3xl font-bold mt-1 text-slate-900 dark:text-slate-100">{value}</p>
          {trend && <p className="text-xs text-slate-500 mt-2">{trend}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tintMap[tint]} text-white flex items-center justify-center shadow-md`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  )
}

export default StatCard
