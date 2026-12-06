import { Check, CheckCircle2, Clock, FileText, X } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';

export function ServiceTracking() {
  const workOrders = useAutoPilotStore((s) => s.workOrders);
  const activeWorkOrderId = useAutoPilotStore((s) => s.activeWorkOrderId);
  const invoices = useAutoPilotStore((s) => s.invoices);
  const decideCustomerApproval = useAutoPilotStore((s) => s.decideCustomerApproval);
  const selectComponent = useAutoPilotStore((s) => s.selectComponent);

  const wo = workOrders.find((w) => w.id === activeWorkOrderId) ?? workOrders[0];
  if (!wo) return null;

  const completedStages = wo.stages.filter((s) => s.status === 'completed').length;
  const pct = Math.round((completedStages / wo.stages.length) * 100);

  return (
    <div className="space-y-4">
      {/* Active Service Work Order Progress */}
      <div className="rounded-lg border border-slate-700/80 bg-slate-950/85 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] tracking-widest text-cyan-400 uppercase">
              Active Work Order · {wo.id}
            </p>
            <h3 className="font-display text-sm font-semibold text-white">
              {wo.vehicleLabel} · {wo.registrationNumber}
            </h3>
          </div>
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
              wo.status === 'Ready for Delivery'
                ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                : 'border-cyan-500/45 bg-cyan-500/15 text-cyan-200'
            }`}
          >
            {wo.status}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Assigned Mechanic: {wo.assignedMechanic}</span>
            <span className="font-mono text-cyan-300 tabular-nums">
              {completedStages}/{wo.stages.length} stages ({pct}%)
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* 6 Visual Service Stages */}
        <div className="space-y-1.5 pt-1">
          {wo.stages.map((stage) => (
            <div
              key={stage.id}
              className={`flex items-center justify-between rounded border px-2.5 py-1.5 text-xs ${
                stage.status === 'completed'
                  ? 'border-emerald-500/30 bg-emerald-500/8 text-emerald-200'
                  : stage.status === 'in_progress'
                    ? 'border-cyan-500/40 bg-cyan-500/12 text-cyan-100'
                    : 'border-slate-800 bg-slate-900/40 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2">
                {stage.status === 'completed' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : stage.status === 'in_progress' ? (
                  <Clock className="h-3.5 w-3.5 animate-pulse text-cyan-400" />
                ) : (
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-slate-600 font-mono text-[9px]">
                    {stage.stepNumber}
                  </span>
                )}
                <span>
                  {stage.stepNumber}. {stage.label}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase opacity-80">
                {stage.status.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Repair Approvals */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
            Repair Approval Requests
          </h4>
          <span className="text-[10px] text-slate-500">Syncs live with Mechanic</span>
        </div>

        <div className="space-y-2.5">
          {wo.approvals.map((appr) => (
            <div
              key={appr.id}
              className="rounded-md border border-slate-800 bg-slate-900/65 p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <button
                    type="button"
                    onClick={() => selectComponent(appr.componentId)}
                    className="text-left text-xs font-semibold text-white hover:text-cyan-300"
                  >
                    {appr.title}
                  </button>
                  <p className="mt-0.5 text-[11px] text-slate-400">{appr.description}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums shrink-0">
                  ₹{appr.estimatedCost}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span
                  className={`font-mono text-[10px] uppercase ${
                    appr.status === 'approved'
                      ? 'text-emerald-400'
                      : appr.status === 'rejected'
                        ? 'text-rose-400'
                        : 'text-amber-300'
                  }`}
                >
                  Status: {appr.status}
                  {appr.decidedAt ? ` (${appr.decidedAt})` : ''}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => decideCustomerApproval(wo.id, appr.id, 'approved')}
                    className={`flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-medium transition ${
                      appr.status === 'approved'
                        ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => decideCustomerApproval(wo.id, appr.id, 'rejected')}
                    className={`flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-medium transition ${
                      appr.status === 'rejected'
                        ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                        : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:border-rose-500/40 hover:text-rose-300'
                    }`}
                  >
                    <X className="h-3 w-3" />
                    <span>Decline</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invoices & Demo Payment Records */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4 space-y-2.5">
        <div className="flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5 text-cyan-400" />
          <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
            Invoices &amp; Demo Billing Records
          </h4>
        </div>
        <div className="space-y-2">
          {invoices.map((inv) => (
            <div
              key={inv.id}
              className="flex flex-col gap-1 rounded border border-slate-800 bg-slate-900/55 p-2.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-slate-100">{inv.id}</span>
                <span className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                  {inv.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{inv.description}</p>
              <div className="flex items-center justify-between pt-1 text-[11px] text-slate-300 tabular-nums">
                <span>
                  Parts ₹{inv.partsTotal} · Labour ₹{inv.labourTotal}
                </span>
                <span className="font-mono font-semibold text-white">
                  Total ₹{inv.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
