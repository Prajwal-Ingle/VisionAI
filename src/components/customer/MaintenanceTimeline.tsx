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
    <div className="space-y-5">
      {/* Health Telemetry Chart */}
      <section className="space-y-2 border-b border-[#d6d2c7] pb-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#15181c] uppercase">
            Inspected Component Health (%)
          </h2>
          <span className="text-xs text-[#555d69]">Uninspected excluded</span>
        </div>
        <div className="h-44 w-full rounded-md bg-[#f7f6f2] p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 2 }}>
              <XAxis
                dataKey="name"
                tick={{ fill: '#3d434d', fontSize: 11 }}
                axisLine={{ stroke: '#b8b3a6' }}
                tickLine={false}
                interval={0}
                angle={-22}
                textAnchor="end"
                height={42}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#555d69', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(29,78,216,0.08)' }}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #b8b3a6',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#15181c',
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
      </section>

      {/* Component Maintenance Timeline */}
      <section className="space-y-2.5 border-b border-[#d6d2c7] pb-4">
        <h3 className="font-display text-sm font-bold text-[#15181c] uppercase">
          Component Maintenance Timeline
        </h3>
        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-white">
          {timeline.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectComponent(item.componentId)}
              className="w-full p-3 text-left text-xs transition-colors hover:bg-[#f7f6f2]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#15181c]">{item.componentName}</span>
                <HealthBadge
                  status={item.healthStatus}
                  percentage={item.healthPercentage}
                  compact
                />
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-xs text-[#3d434d]">
                <span>Last Inspected: {item.lastInspection ?? 'None'}</span>
                <span>Last Replaced: {item.lastReplacement ?? 'Original'}</span>
                <span>Window: {item.estimatedReplacementWindow}</span>
                <span className="font-mono font-semibold text-[#1d4ed8] tabular-nums">
                  Est. ₹{item.estimatedReplacementCost}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#555d69]">
                Basis: {DATA_SOURCE_LABELS[item.ruleBasis].label}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Service History */}
      <section className="space-y-2.5 border-b border-[#d6d2c7] pb-4">
        <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#15181c] uppercase">
          <History className="h-4 w-4 text-[#1d4ed8]" />
          <span>Service History ({serviceHistory.length})</span>
        </h3>

        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-[#f6f7f9]">
          {serviceHistory.map((srv) => (
            <div key={srv.id} className="space-y-1 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#15181c]">{srv.title}</span>
                <span className="font-mono text-sm font-bold text-[#1d4ed8] tabular-nums">
                  ₹{srv.totalCost.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#555d69] tabular-nums">
                <span>
                  {srv.date} · {srv.odometerKm.toLocaleString('en-IN')} km
                </span>
                <span>Tech: {srv.performedBy}</span>
              </div>
              <p className="text-sm text-[#3d434d]">{srv.notes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reusable Vehicle Assembly Catalogue */}
      <section className="space-y-2">
        <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#15181c] uppercase">
          <Layers className="h-4 w-4 text-[#555d69]" />
          <span>Compatible Vehicle Library</span>
        </h3>
        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-white">
          {VEHICLE_CATALOGUE.map((entry) => (
            <div key={entry.id} className="p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#15181c]">
                  {entry.make} {entry.model} ({entry.modelYears})
                </span>
                <span
                  className={`font-mono text-xs font-semibold uppercase ${
                    entry.status === 'Active Demo Twin' ? 'text-[#1d4ed8]' : 'text-[#555d69]'
                  }`}
                >
                  {entry.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#3d434d]">{entry.notes}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
