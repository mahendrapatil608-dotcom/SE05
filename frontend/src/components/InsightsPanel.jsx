export default function InsightsPanel({ insights }) {
  if (!insights?.length) return null;

  const styles = {
    success: 'border-green-500/20 bg-green-500/5',
    warning: 'border-amber-500/20 bg-amber-500/5',
    danger: 'border-rose-500/20 bg-rose-500/5',
    info: 'border-blue-500/20 bg-blue-500/5'
  };

  const textStyles = {
    success: 'text-green-300',
    warning: 'text-amber-300',
    danger: 'text-rose-300',
    info: 'text-blue-300'
  };

  return (
    <div className="card p-5">
      <h3 className="font-display font-bold text-white mb-4 flex items-center gap-2">
        <span>💡</span> Smart Insights
      </h3>
      <div className="space-y-3">
        {insights.map((insight, i) => (
          <div
            key={i}
            className={`flex items-start gap-3 p-3 rounded-xl border ${styles[insight.type]} animate-fade-in`}
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <span className="text-base shrink-0 mt-0.5">{insight.icon}</span>
            <p className={`text-sm leading-relaxed ${textStyles[insight.type]}`}>{insight.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
