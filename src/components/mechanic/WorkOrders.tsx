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
    <div className="space-y-5">
      {/* Assigned Work Order Header */}
      <section className="space-y-2 border-b border-[#d6d2c7] pb-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#b45309]">{wo.id}</span>
              <span className="rounded border border-[#fca5a5] bg-[#fef2f2] px-2 py-0.5 font-mono text-xs font-semibold text-[#991b1b] uppercase">
                {wo.priority} Priority
              </span>
            </div>
            <h2 className="mt-1 font-display text-base font-bold text-[#15181c]">
              {wo.vehicleLabel} · {wo.registrationNumber}
            </h2>
            <p className="text-xs text-[#555d69]">Customer: {wo.customerName}</p>
          </div>
          <span
            className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold uppercase ${
              wo.status === 'Ready for Delivery'
                ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46]'
                : 'border-[#fcd34d] bg-[#fffbeb] text-[#92400e]'
            }`}
          >
            {wo.status}
          </span>
        </div>

        <div className="rounded-md bg-[#f7f6f2] p-2.5 text-xs">
          <span className="font-semibold text-[#555d69] uppercase">Reported Problem: </span>
          <span className="text-[#15181c]">{wo.reportedProblem}</span>
        </div>
      </section>

      {/* Customer Approvals Live Sync */}
      <section className="space-y-2 border-b border-[#d6d2c7] pb-4">
        <h3 className="font-display text-sm font-bold text-[#15181c] uppercase">
          Customer Approval Status (Live)
        </h3>
        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-white">
          {wo.approvals.map((a) => (
            <div key={a.id} className="flex items-center justify-between px-3 py-2 text-xs">
              <span className="truncate pr-2 font-medium text-[#15181c]">{a.title}</span>
              <span
                className={`shrink-0 rounded border px-2 py-0.5 font-mono text-xs font-semibold uppercase ${
                  a.status === 'approved'
                    ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46]'
                    : a.status === 'rejected'
                      ? 'border-[#fca5a5] bg-[#fef2f2] text-[#991b1b]'
                      : 'border-[#fcd34d] bg-[#fffbeb] text-[#92400e]'
                }`}
              >
                {a.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Assigned Repair Tasks */}
      <section className="space-y-2.5 border-b border-[#d6d2c7] pb-4">
        <h3 className="font-display text-sm font-bold text-[#15181c] uppercase">
          Assigned Tasks ({wo.tasks.length})
        </h3>
        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-white">
          {wo.tasks.map((task) => (
            <div key={task.id} className="space-y-2 p-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => selectComponent(task.componentId)}
                  className="text-left text-sm font-semibold text-[#15181c] hover:text-[#b45309]"
                >
                  {task.title}
                </button>
                <span
                  className={`shrink-0 font-mono text-xs font-semibold uppercase ${
                    task.status === 'completed'
                      ? 'text-[#047857]'
                      : task.status === 'in_progress'
                        ? 'text-[#1d4ed8]'
                        : task.status === 'paused'
                          ? 'text-[#b45309]'
                          : 'text-[#555d69]'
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
                    className="inline-flex items-center gap-1 rounded border border-[#b8b3a6] bg-[#f7f6f2] px-2 py-1 text-xs font-medium text-[#15181c] hover:border-[#1d4ed8]"
                  >
                    <Play className="h-3 w-3" />
                    <span>Start</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTaskStatus(wo.id, task.id, 'paused')}
                    className="inline-flex items-center gap-1 rounded border border-[#b8b3a6] bg-[#f7f6f2] px-2 py-1 text-xs font-medium text-[#15181c] hover:border-[#b45309]"
                  >
                    <Pause className="h-3 w-3" />
                    <span>Pause</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTaskStatus(wo.id, task.id, 'completed')}
                    className="inline-flex items-center gap-1 rounded border border-[#a7f3d0] bg-[#ecfdf5] px-2 py-1 text-xs font-semibold text-[#065f46] hover:bg-[#d1fae5]"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Complete</span>
                  </button>
                </div>

                {task.partReplaced && (
                  <span className="font-mono text-xs font-semibold text-[#047857]">
                    Part Replaced
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Labour Charges */}
        <div className="flex items-center justify-between rounded-md bg-[#f7f6f2] p-3 text-xs">
          <span className="font-medium text-[#3d434d]">Workshop Labour Charges (₹)</span>
          <input
            type="number"
            min={0}
            step={50}
            value={wo.labourCharges}
            onChange={(e) => updateLabourCharges(wo.id, Number(e.target.value))}
            className="w-24 rounded border border-[#b8b3a6] bg-white px-2 py-1 text-right font-mono font-semibold text-[#15181c] tabular-nums"
          />
        </div>
      </section>

      {/* Quality Inspection Checklist */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#15181c] uppercase">
            <ClipboardCheck className="h-4 w-4 text-[#b45309]" />
            <span>Quality Inspection Checklist</span>
          </h3>
          <span className="font-mono text-xs font-semibold text-[#b45309] tabular-nums">
            {qcDoneCount}/{wo.qualityChecklist.length}
          </span>
        </div>

        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-white">
          {wo.qualityChecklist.map((qc) => (
            <label
              key={qc.id}
              className={`flex cursor-pointer items-center gap-2.5 px-3 py-2 text-xs transition ${
                qc.checked ? 'bg-[#ecfdf5]/70 text-[#064e3b]' : 'text-[#15181c] hover:bg-[#f7f6f2]'
              }`}
            >
              <input
                type="checkbox"
                checked={qc.checked}
                onChange={() => toggleQualityChecklistItem(wo.id, qc.id)}
                className="h-4 w-4 accent-[#047857]"
              />
              <span className="flex-1">{qc.label}</span>
            </label>
          ))}
        </div>

        {qcAlert && (
          <div className="flex items-start gap-2 rounded border border-[#fca5a5] bg-[#fef2f2] p-2.5 text-xs text-[#7f1d1d]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{qcAlert}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleFinishJob}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-[#92400e] bg-[#b45309] px-3 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#92400e]"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Confirm QC &amp; Mark Ready for Delivery</span>
        </button>
      </section>
    </div>
  );
}
