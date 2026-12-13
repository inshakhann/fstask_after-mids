const ICONS = { success: '✅', danger: '⚠️', warning: '🔔', info: 'ℹ️' };

// Props: toasts = [{ id, msg, type }]
export default function Toasts({ toasts }) {
  return (
    <div className="toast-box" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`alert alert-${t.type} shadow border-0 rounded-4 py-2 px-3 mb-2 fade show`}>
          {ICONS[t.type] ?? '✅'} {t.msg}
        </div>
      ))}
    </div>
  );
}
