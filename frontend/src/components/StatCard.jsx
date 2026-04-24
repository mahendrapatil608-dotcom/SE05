export default function StatCard({ title, value, icon, trend, trendLabel, color = 'green', loading }) {
  const colorMap = {
    green: 'bg-green-500/10 text-green-400 border-green-500/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20'
  };

  if (loading) {
    return (
      <div className="stat-card">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-8 w-36 rounded mt-2" />
        <div className="skeleton h-3 w-20 rounded mt-1" />
      </div>
    );
  }

  return (
    <div className="stat-card group">
      {/* Background glow */}
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-500 ${
        color === 'green' ? 'bg-green-500' : color === 'rose' ? 'bg-rose-500' : color === 'blue' ? 'bg-blue-500' : 'bg-amber-500'
      }`} />

      <div className="flex items-start justify-between">
        <p className="text-zinc-400 text-sm font-medium">{title}</p>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center border text-lg ${colorMap[color]}`}>
          {icon}
        </div>
      </div>

      <div>
        <p className="text-2xl font-display font-bold text-white tracking-tight">{value}</p>
        {trendLabel && (
          <p className={`text-xs mt-1 font-medium ${
            trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-rose-400' : 'text-zinc-500'
          }`}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '•'} {trendLabel}
          </p>
        )}
      </div>
    </div>
  );
}
