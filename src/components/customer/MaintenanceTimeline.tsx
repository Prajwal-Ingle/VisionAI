import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { History, Layers } from 'lucide-react';
import { VEHICLE_CATALOGUE } from '../../data/demoVehicle';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';
import {
  buildMaintenanceTimeline,
  DATA_SOURCE_LABELS,
} from '../../utils/aiRecommendationEngine';
import { HEALTH_STYLE_MAP, HealthBadge } from '../ui/HealthBadge';

export function MaintenanceTimeline() {
  const vehicle = useAutoPilotStore((s) => s.vehicle);
  const serviceHistory = useAutoPilotStore((s) => s.serviceHistory);
  const selectComponent = useAutoPilotStore((s) => s.selectComponent);

  const timeline = buildMaintenanceTimeline(vehicle);
  const chartData = vehicle.components
    .filter((c) => c.healthPercentage !== null)
    .map((c) => ({
      name: c.shortLabel,
      health: c.healthPercentage ?? 0,
      color: HEALTH_STYLE_MAP[c.healthStatus].hex,
    }));

  return (
    <div className="space-y-4">
      {/* Health Telemetry Chart */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
            Inspected Component Health (%)
          </h4>
          <span className="text-[10px] text-slate-500">Uninspected parts excluded</span>
        </div>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 6, right: 8, left: -24, bottom: 2 }}>
              <XAxis
                dataKey="name"
                tick={{ fill: '#94a3b8', fontSize: 9 }}
                axisLine={{ stroke: '#1e293b' }}
                tickLine={false}
                interval={0}
                angle={-22}
                textAnchor="end"
                height={38}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#64748b', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(34,211,238,0.08)' }}
                contentStyle={{
                  backgroundColor: '#0b101b',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  fontSize: '11px',
                  color: '#e2e8f0',
                }}
              />
              <Bar dataKey="health" radius={[3, 3, 0, 0]}>
                {chartData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Component Maintenance Timeline */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5">
        <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
          Component Maintenance Timeline
        </h4>
        <div className="space-y-2">
          {timeline.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectComponent(item.componentId)}
              className="w-full rounded border border-slate-800 bg-slate-900/55 p-2.5 text-left text-xs transition hover:border-slate-700"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-100">{item.componentName}</span>
                <HealthBadge
                  status={item.healthStatus}
                  percentage={item.healthPercentage}
                  compact
                />
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-[11px] text-slate-400">
                <span>Last Inspected: {item.lastInspection ?? 'None'}</span>
                <span>Last Replaced: {item.lastReplacement ?? 'Original'}</span>
                <span>Window: {item.estimatedReplacementWindow}</span>
                <span className="font-mono text-cyan-300 tabular-nums">
                  Est. ₹{item.estimatedReplacementCost}
                </span>
              </div>
              <p className="mt-1 text-[10px] text-slate-500">
                Basis: {DATA_SOURCE_LABELS[item.ruleBasis].label}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Service History */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5">
        <div className="flex items-center gap-1.5">
          <History className="h-3.5 w-3.5 text-cyan-400" />
          <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
            Service History ({serviceHistory.length})
          </h4>
        </div>

        <div className="space-y-2">
          {serviceHistory.map((srv) => (
            <div
              key={srv.id}
              className="rounded border border-slate-800 bg-slate-900/55 p-2.5 text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white">{srv.title}</span>
                <span className="font-mono text-[11px] text-cyan-300 tabular-nums">
                  ₹{srv.totalCost.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                <span>
                  {srv.date} · {srv.odometerKm.toLocaleString('en-IN')} km
                </span>
                <span>Tech: {srv.performedBy}</span>
              </div>
              <p className="text-[11px] text-slate-300">{srv.notes}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Reusable Vehicle Assembly Catalogue */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2">
        <div className="flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-slate-400" />
          <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
            Compatible Vehicle Library
          </h4>
        </div>
        <div className="space-y-1.5">
          {VEHICLE_CATALOGUE.map((entry) => (
            <div
              key={entry.id}
              className="rounded border border-slate-800/80 bg-slate-900/40 p-2 text-[11px]"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200">
                  {entry.make} {entry.model} ({entry.modelYears})
                </span>
                <span
                  className={`font-mono text-[9px] uppercase ${
                    entry.status === 'Active Demo Twin' ? 'text-cyan-300' : 'text-slate-500'
                  }`}
                >
                  {entry.status}
                </span>
              </div>
              <p className="mt-0.5 text-slate-400">{entry.notes}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
