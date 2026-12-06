import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ClipboardCheck, Pause, Play, ShieldCheck } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';

export function WorkOrders() {
  const workOrders = useAutoPilotStore((s) => s.workOrders);
  const activeWorkOrderId = useAutoPilotStore((s) => s.activeWorkOrderId);
  const selectComponent = useAutoPilotStore((s) => s.selectComponent);
  const updateTaskStatus = useAutoPilotStore((s) => s.updateTaskStatus);
  const updateLabourCharges = useAutoPilotStore((s) => s.updateLabourCharges);
  const toggleQualityChecklistItem = useAutoPilotStore((s) => s.toggleQualityChecklistItem);
  const completeWorkOrder = useAutoPilotStore((s) => s.completeWorkOrder);

  const [qcAlert, setQcAlert] = useState<string | null>(null);

  const wo = workOrders.find((w) => w.id === activeWorkOrderId) ?? workOrders[0];
  if (!wo) return null;

  const qcDoneCount = wo.qualityChecklist.filter((q) => q.checked).length;

  const handleFinishJob = () => {
    const res = completeWorkOrder(wo.id);
    setQcAlert(res.ok ? null : res.message);
  };

  return (
    <div className="space-y-4">
      {/* Assigned Work Order Header */}
      <div className="rounded-lg border border-slate-700/80 bg-slate-950/85 p-3.5 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-amber-300">{wo.id}</span>
              <span className="rounded border border-rose-500/40 bg-rose-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-rose-300 uppercase">
                {wo.priority} Priority
              </span>
            </div>
            <h3 className="mt-1 font-display text-sm font-semibold text-white">
              {wo.vehicleLabel} · {wo.registrationNumber}
            </h3>
            <p className="text-[11px] text-slate-400">Customer: {wo.customerName}</p>
          </div>
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
              wo.status === 'Ready for Delivery'
                ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-500/45 bg-amber-500/15 text-amber-200'
            }`}
          >
            {wo.status}
          </span>
        </div>

        <div className="rounded border border-slate-800 bg-slate-900/60 p-2 text-xs">
          <span className="font-mono text-[10px] text-slate-400 uppercase">
            Reported Problem:{' '}
          </span>
          <span className="text-slate-200">{wo.reportedProblem}</span>
        </div>
      </div>

      {/* Customer Approvals Live Sync */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2">
        <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
          Customer Approval Status (Live)
        </h4>
        <div className="space-y-1.5">
          {wo.approvals.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between rounded border border-slate-800 bg-slate-900/55 px-2.5 py-2 text-xs"
            >
              <span className="truncate pr-2 text-slate-200">{a.title}</span>
              <span
                className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                  a.status === 'approved'
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : a.status === 'rejected'
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                      : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                }`}
              >
                {a.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Assigned Repair Tasks */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5">
        <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
          Assigned Tasks ({wo.tasks.length})
        </h4>
        <div className="space-y-2">
          {wo.tasks.map((task) => (
            <div
              key={task.id}
              className="rounded border border-slate-800 bg-slate-900/55 p-2.5 text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => selectComponent(task.componentId)}
                  className="text-left font-medium text-white hover:text-amber-300"
                >
                  {task.title}
                </button>
                <span
                  className={`shrink-0 font-mono text-[10px] uppercase ${
                    task.status === 'completed'
                      ? 'text-emerald-400'
                      : task.status === 'in_progress'
                        ? 'text-cyan-300'
                        : task.status === 'paused'
                          ? 'text-amber-300'
                          : 'text-slate-400'
                  }`}
                >
                  {task.status.replace('_', ' ')}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateTaskStatus(wo.id, task.id, 'in_progress')}
                    className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[10px] text-slate-200 hover:border-cyan-400/50"
                  >
                    <Play className="h-3 w-3" />
                    <span>Start</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTaskStatus(wo.id, task.id, 'paused')}
                    className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[10px] text-slate-200 hover:border-amber-400/50"
                  >
                    <Pause className="h-3 w-3" />
                    <span>Pause</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTaskStatus(wo.id, task.id, 'completed')}
                    className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-1 text-[10px] text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Complete</span>
                  </button>
                </div>

                {task.partReplaced && (
                  <span className="font-mono text-[10px] text-emerald-400">Part Replaced</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Labour Charges & Parts Used Summary */}
        <div className="flex items-center justify-between rounded border border-slate-800 bg-slate-900/60 p-2.5 text-xs">
          <span className="text-slate-300">Workshop Labour Charges (₹)</span>
          <input
            type="number"
            min={0}
            step={50}
            value={wo.labourCharges}
            onChange={(e) => updateLabourCharges(wo.id, Number(e.target.value))}
            className="w-24 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-right font-mono text-slate-100 tabular-nums focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Quality Inspection Checklist */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <ClipboardCheck className="h-3.5 w-3.5 text-amber-400" />
            <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
              Quality Inspection Checklist
            </h4>
          </div>
          <span className="font-mono text-[11px] text-amber-300 tabular-nums">
            {qcDoneCount}/{wo.qualityChecklist.length}
          </span>
        </div>

        <div className="space-y-1.5">
          {wo.qualityChecklist.map((qc) => (
            <label
              key={qc.id}
              className={`flex cursor-pointer items-center gap-2.5 rounded border px-2.5 py-2 text-xs transition ${
                qc.checked
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
                  : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700'
              }`}
            >
              <input
                type="checkbox"
                checked={qc.checked}
                onChange={() => toggleQualityChecklistItem(wo.id, qc.id)}
                className="accent-emerald-400"
              />
              <span className="flex-1">{qc.label}</span>
            </label>
          ))}
        </div>

        {qcAlert && (
          <div className="flex items-start gap-2 rounded border border-rose-500/40 bg-rose-500/10 p-2 text-xs text-rose-200">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{qcAlert}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleFinishJob}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-amber-400/60 bg-amber-500/20 px-3 py-2 text-xs font-semibold tracking-wider text-amber-100 uppercase transition hover:bg-amber-500/30"
        >
          <ShieldCheck className="h-4 w-4 text-amber-300" />
          <span>Confirm QC &amp; Mark Ready for Delivery</span>
        </button>
      </div>
    </div>
  );
}
