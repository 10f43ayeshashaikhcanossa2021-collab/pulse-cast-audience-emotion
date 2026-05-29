import { getSeverityColor } from "../utils/helpers";

const SEVERITY_ICONS = { urgent: "🚨", warning: "⚠️", info: "ℹ️" };
const TYPE_LABELS = { anger_spike: "Anger Spike", confusion_wave: "Confusion Wave", disengagement: "Disengagement", mood_swing: "Mood Swing", distress: "Needs Attention" };

export default function ModeratorAlerts({ alerts, distressAlerts, resolveAlert }) {
  const active = alerts.filter(a => !a.resolved);
  const topAlert = active[0];

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 h-full flex flex-col">
      <h2 className="text-slate-100 font-semibold text-sm mb-3">Moderator Alerts</h2>

      {topAlert && (
        <div className="rounded-lg p-3 mb-3 border" style={{ backgroundColor: getSeverityColor(topAlert.severity) + "15", borderColor: getSeverityColor(topAlert.severity) + "50" }}>
          <div className="flex items-center gap-2">
            <span className="text-lg">{SEVERITY_ICONS[topAlert.severity]}</span>
            <div className="flex-1">
              <p className="text-xs font-semibold" style={{ color: getSeverityColor(topAlert.severity) }}>{TYPE_LABELS[topAlert.type]}</p>
              <p className="text-slate-300 text-xs mt-0.5">{topAlert.message}</p>
            </div>
          </div>
        </div>
      )}

      {distressAlerts.length > 0 && (
        <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3 mb-3">
          <p className="text-purple-400 text-xs font-semibold">🧠 Campus Safety Flag</p>
          <p className="text-slate-400 text-xs mt-1">A participant may need support. Reach out privately.</p>
          <div className="mt-1.5 text-xs text-slate-500">{distressAlerts[0]?.resources?.map((r, i) => <p key={i}>{r}</p>)}</div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-2">
        {active.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-24 text-slate-500 text-xs"><span className="text-2xl mb-1">✅</span>No active alerts</div>
        ) : active.map(alert => (
          <div key={alert.id} className="bg-slate-900 rounded-lg p-3 border border-slate-700">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <span>{SEVERITY_ICONS[alert.severity]}</span>
                  <span className="text-xs font-medium" style={{ color: getSeverityColor(alert.severity) }}>{TYPE_LABELS[alert.type]}</span>
                </div>
                <p className="text-slate-400 text-xs mt-1">{alert.message}</p>
                <p className="text-slate-600 text-xs mt-0.5">{new Date(alert.timestamp).toLocaleTimeString()}</p>
              </div>
              <button onClick={() => resolveAlert(alert.id)} className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-2 py-1 rounded shrink-0 transition-colors">Resolve</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}