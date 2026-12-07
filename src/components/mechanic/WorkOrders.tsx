import { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Pause,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';

export function WorkOrders() {
  const vehicle = useAutoPilotStore((s) => s.vehicle);
  const appointments = useAutoPilotStore((s) => s.appointments);
  const updateAppointmentStatus = useAutoPilotStore((s) => s.updateAppointmentStatus);
  const workOrders = useAutoPilotStore((s) => s.workOrders);
  const activeWorkOrderId = useAutoPilotStore((s) => s.activeWorkOrderId);
  const selectComponent = useAutoPilotStore((s) => s.selectComponent);
  const updateTaskStatus = useAutoPilotStore((s) => s.updateTaskStatus);
  const updateLabourCharges = useAutoPilotStore((s) => s.updateLabourCharges);
  const toggleQualityChecklistItem = useAutoPilotStore((s) => s.toggleQualityChecklistItem);
  const completeWorkOrder = useAutoPilotStore((s) => s.completeWorkOrder);

  const [qcAlert, setQcAlert] = useState<string | null>(null);

  const wo =
    workOrders.find((w) => w.id === activeWorkOrderId) ??
    workOrders.find((w) => w.vehicleId === vehicle.id) ??
    workOrders[0];
  if (!wo) return null;

  const qcDoneCount = wo.qualityChecklist.filter((q) => q.checked).length;

  const handleFinishJob = () => {
    const res = completeWorkOrder(wo.id);
    setQcAlert(res.ok ? null : res.message);
  };

  return (
    <div className="space-y-5 text-white">
      {/* Scheduled Servicing Queue */}
      <section className="space-y-2.5 border-b border-[#272b34] pb-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white uppercase">
            <CalendarClock className="h-4 w-4 text-[#f97316]" />
            <span>Scheduled Servicing Queue ({appointments.length})</span>
          </h2>
          <span className="font-mono text-xs text-[#34d399]">Real-Time Sync</span>
        </div>

        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {appointments.map((apt) => (
            <div key={apt.id} className="space-y-2 px-4 py-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-white">
                    {apt.vehicleLabel} ({apt.vehicleKind.toUpperCase()}) · {apt.registrationNumber}
                  </p>
                  <p className="font-mono text-xs text-[#9ca3af]">
                    {apt.id} · {apt.preferredDate} @ {apt.timeSlot} · {apt.serviceType}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#f97316]/20 px-2.5 py-0.5 font-mono text-xs font-bold text-[#fb923c] uppercase">
                  {apt.status}
                </span>
              </div>
              <p className="text-[#d4d4d8]">{apt.notes}</p>
              <div className="flex flex-wrap gap-1.5">
                {(['Confirmed', 'In Bay', 'Completed'] as const).map((nextStatus) => (
                  <button
                    key={nextStatus}
                    type="button"
                    onClick={() => updateAppointmentStatus(apt.id, nextStatus)}
                    className={`min-h-[36px] rounded-full border px-3 py-1.5 font-bold transition ${
                      apt.status === nextStatus
                        ? 'border-[#f97316] bg-[#f97316] text-[#111418]'
                        : 'border-[#272b34] bg-[#15171c] text-[#d4d4d8] hover:border-[#f97316]'
                    }`}
                  >
                    {nextStatus}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Assigned Work Order Header */}
      <section className="space-y-2 border-b border-[#272b34] pb-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#fb923c]">{wo.id}</span>
              <span className="rounded-full bg-[#ef4444]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#f87171] uppercase">
                {wo.priority} Priority
              </span>
            </div>
            <h2 className="mt-1 font-display text-base font-extrabold text-white">
              {wo.vehicleLabel} · {wo.registrationNumber}
            </h2>
            <p className="text-xs text-[#9ca3af]">Customer: {wo.customerName}</p>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold uppercase ${
              wo.status === 'Ready for Delivery'
                ? 'bg-[#10b981]/20 text-[#34d399]'
                : 'bg-[#f59e0b]/20 text-[#fbbf24]'
            }`}
          >
            {wo.status}
          </span>
        </div>

        <div className="rounded-lg bg-[#101216] p-2.5 text-xs">
          <span className="font-mono font-bold text-[#9ca3af] uppercase">Reported Problem: </span>
          <span className="text-[#d4d4d8]">{wo.reportedProblem}</span>
        </div>
      </section>

      {/* Customer Approvals Live Sync */}
      <section className="space-y-2 border-b border-[#272b34] pb-4">
        <h3 className="font-display text-sm font-extrabold text-white uppercase">
          Customer Approval Status (Transparent Pricing)
        </h3>
        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {wo.approvals.map((a) => (
            <div key={a.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
              <span className="truncate pr-2 font-semibold text-white">{a.title}</span>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold uppercase ${
                  a.status === 'approved'
                    ? 'bg-[#10b981]/20 text-[#34d399]'
                    : a.status === 'rejected'
                      ? 'bg-[#ef4444]/20 text-[#f87171]'
                      : 'bg-[#f59e0b]/20 text-[#fbbf24]'
                }`}
              >
                {a.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Assigned Repair Tasks */}
      <section className="space-y-2.5 border-b border-[#272b34] pb-4">
        <h3 className="font-display text-sm font-extrabold text-white uppercase">
          Assigned Tasks ({wo.tasks.length})
        </h3>
        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {wo.tasks.map((task) => (
            <div key={task.id} className="space-y-2 px-4 py-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => selectComponent(task.componentId)}
                  className="text-left text-sm font-bold text-white hover:text-[#fb923c]"
                >
                  {task.title}
                </button>
                <span
                  className={`shrink-0 font-mono text-xs font-bold uppercase ${
                    task.status === 'completed'
                      ? 'text-[#34d399]'
                      : task.status === 'in_progress'
                        ? 'text-[#fb923c]'
                        : task.status === 'paused'
                          ? 'text-[#fbbf24]'
                          : 'text-[#9ca3af]'
                  }`}
                >
                  {task.status.replace('_', ' ')}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateTaskStatus(wo.id, task.id, 'in_progress')}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#272b34] bg-[#15171c] px-3 py-1.5 text-xs font-semibold text-[#d4d4d8] hover:border-[#f97316] hover:text-white"
                  >
                    <Play className="h-3 w-3" />
                    <span>Start</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTaskStatus(wo.id, task.id, 'paused')}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#272b34] bg-[#15171c] px-3 py-1.5 text-xs font-semibold text-[#d4d4d8] hover:border-[#fbbf24] hover:text-white"
                  >
                    <Pause className="h-3 w-3" />
                    <span>Pause</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTaskStatus(wo.id, task.id, 'completed')}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#10b981]/40 bg-[#10b981]/15 px-3 py-1.5 text-xs font-bold text-[#34d399] hover:bg-[#10b981] hover:text-[#111418]"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Complete</span>
                  </button>
                </div>

                {task.partReplaced && (
                  <span className="font-mono text-xs font-bold text-[#34d399]">Part Replaced</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Labour Charges */}
        <div className="flex items-center justify-between rounded-lg bg-[#101216] p-3 text-xs">
          <label htmlFor="wo-labour-charges" className="font-semibold text-[#d4d4d8]">
            Workshop Labour Charges (₹)
          </label>
          <input
            id="wo-labour-charges"
            type="number"
            min={0}
            step={50}
            value={wo.labourCharges}
            onChange={(e) => updateLabourCharges(wo.id, Number(e.target.value))}
            className="min-h-[36px] w-24 rounded-lg border border-[#272b34] bg-[#15171c] px-2.5 py-1.5 text-right font-mono font-bold text-white tabular-nums"
          />
        </div>
      </section>

      {/* Quality Inspection Checklist */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white uppercase">
            <ClipboardCheck className="h-4 w-4 text-[#f97316]" />
            <span>6-Point Service QC Checklist</span>
          </h3>
          <span className="font-mono text-xs font-bold text-[#fb923c] tabular-nums">
            {qcDoneCount}/{wo.qualityChecklist.length}
          </span>
        </div>

        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {wo.qualityChecklist.map((qc) => (
            <label
              key={qc.id}
              className={`flex min-h-[42px] cursor-pointer items-center gap-2.5 px-4 py-2 text-xs transition ${
                qc.checked ? 'bg-[#10b981]/10 text-[#34d399]' : 'text-[#d4d4d8] hover:bg-[#15171c]'
              }`}
            >
              <input
                type="checkbox"
                checked={qc.checked}
                onChange={() => toggleQualityChecklistItem(wo.id, qc.id)}
                className="h-4 w-4 accent-[#f97316]"
              />
              <span className="flex-1">{qc.label}</span>
            </label>
          ))}
        </div>

        {qcAlert && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-[#ef4444]/15 p-2.5 text-xs text-[#fecaca]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{qcAlert}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleFinishJob}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#f97316] px-4 py-2.5 text-xs font-extrabold tracking-wider text-[#111418] uppercase transition hover:bg-[#ea580c]"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Confirm QC &amp; Mark Ready for Delivery</span>
        </button>
      </section>
    </div>
  );
}
