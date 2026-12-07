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
    <div className="space-y-5 text-white">
      {/* Health Telemetry Chart */}
      <section className="space-y-2 border-b border-[#272b34] pb-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-extrabold text-white uppercase">
            Inspected Component Health (%)
          </h2>
          <span className="font-mono text-xs text-[#9ca3af]">Uninspected excluded</span>
        </div>
        <div className="h-44 w-full rounded-lg bg-[#101216] p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 2 }}>
              <XAxis
                dataKey="name"
                tick={{ fill: '#d4d4d8', fontSize: 11 }}
                axisLine={{ stroke: '#272b34' }}
                tickLine={false}
                interval={0}
                angle={-22}
                textAnchor="end"
                height={42}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#9ca3af', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(249,115,22,0.1)' }}
                contentStyle={{
                  backgroundColor: '#15171c',
                  border: '1px solid #f97316',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#ffffff',
                }}
              />
              <Bar dataKey="health" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Component Maintenance Timeline */}
      <section className="space-y-2.5 border-b border-[#272b34] pb-4">
        <h3 className="font-display text-sm font-extrabold text-white uppercase">
          Component Maintenance Timeline
        </h3>
        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {timeline.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectComponent(item.componentId)}
              className="w-full px-4 py-3 text-left text-xs transition-colors hover:bg-[#15171c]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">{item.componentName}</span>
                <HealthBadge
                  status={item.healthStatus}
                  percentage={item.healthPercentage}
                  compact
                />
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-xs text-[#d4d4d8]">
                <span>Last Inspected: {item.lastInspection ?? 'None'}</span>
                <span>Last Replaced: {item.lastReplacement ?? 'Original'}</span>
                <span>Window: {item.estimatedReplacementWindow}</span>
                <span className="font-mono font-bold text-[#fb923c] tabular-nums">
                  Est. ₹{item.estimatedReplacementCost}
                </span>
              </div>
              <p className="mt-1 font-mono text-xs text-[#9ca3af]">
                Basis: {DATA_SOURCE_LABELS[item.ruleBasis].label}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Service History */}
      <section className="space-y-2.5 border-b border-[#272b34] pb-4">
        <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white uppercase">
          <History className="h-4 w-4 text-[#f97316]" />
          <span>Service History ({serviceHistory.length})</span>
        </h3>

        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {serviceHistory.map((srv) => (
            <div key={srv.id} className="space-y-1 px-4 py-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">{srv.title}</span>
                <span className="font-mono text-sm font-bold text-[#fb923c] tabular-nums">
                  ₹{srv.totalCost.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between font-mono text-xs text-[#9ca3af] tabular-nums">
                <span>
                  {srv.date} · {srv.odometerKm.toLocaleString('en-IN')} km
                </span>
                <span>Tech: {srv.performedBy}</span>
              </div>
              <p className="text-sm text-[#d4d4d8] [text-wrap:pretty]">{srv.notes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Compatible Vehicle Library */}
      <section className="space-y-2">
        <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white uppercase">
          <Layers className="h-4 w-4 text-[#9ca3af]" />
          <span>Compatible Vehicle Library</span>
        </h3>
        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {VEHICLE_CATALOGUE.map((entry) => (
            <div key={entry.id} className="px-4 py-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">
                  {entry.make} {entry.model} ({entry.modelYears})
                </span>
                <span
                  className={`font-mono text-xs font-bold uppercase ${
                    entry.status === 'Active Demo Twin' ? 'text-[#fb923c]' : 'text-[#9ca3af]'
                  }`}
                >
                  {entry.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#d4d4d8] [text-wrap:pretty]">{entry.notes}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
