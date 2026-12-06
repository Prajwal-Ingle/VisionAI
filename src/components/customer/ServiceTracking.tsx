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
    <div className="space-y-5">
      {/* Active Service Work Order Progress */}
      <section className="space-y-3 border-b border-[#d6d2c7] pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-medium text-[#1d4ed8] uppercase">
              Active Work Order · {wo.id}
            </p>
            <h2 className="font-display text-base font-bold text-[#15181c]">
              {wo.vehicleLabel} · {wo.registrationNumber}
            </h2>
          </div>
          <span
            className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold uppercase ${
              wo.status === 'Ready for Delivery'
                ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46]'
                : 'border-[#bfdbfe] bg-[#eff4ff] text-[#1e3a8a]'
            }`}
          >
            {wo.status}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#3d434d]">
            <span>Assigned Mechanic: {wo.assignedMechanic}</span>
            <span className="font-mono font-semibold text-[#15181c] tabular-nums">
              {completedStages}/{wo.stages.length} stages ({pct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#e6e3da]">
            <div
              className="h-full bg-[#1d4ed8] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* 6 Visual Service Stages */}
        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-[#f6f7f9]">
          {wo.stages.map((stage) => (
            <div
              key={stage.id}
              className={`flex items-center justify-between px-3 py-2 text-xs ${
                stage.status === 'completed'
                  ? 'bg-[#ecfdf5]/70 text-[#065f46]'
                  : stage.status === 'in_progress'
                    ? 'bg-[#eff4ff] font-medium text-[#1e3a8a]'
                    : 'text-[#555d69]'
              }`}
            >
              <div className="flex items-center gap-2">
                {stage.status === 'completed' ? (
                  <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                ) : stage.status === 'in_progress' ? (
                  <Clock className="h-4 w-4 text-[#1d4ed8]" />
                ) : (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[#b8b3a6] font-mono text-xs">
                    {stage.stepNumber}
                  </span>
                )}
                <span>
                  {stage.stepNumber}. {stage.label}
                </span>
              </div>
              <span className="font-mono text-xs uppercase">{stage.status.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Repair Approvals */}
      <section className="space-y-2.5 border-b border-[#d6d2c7] pb-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[#15181c] uppercase">
            Repair Approval Requests
          </h3>
          <span className="text-xs text-[#555d69]">Syncs live with Mechanic</span>
        </div>

        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-white">
          {wo.approvals.map((appr) => (
            <div key={appr.id} className="space-y-2 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <button
                    type="button"
                    onClick={() => selectComponent(appr.componentId)}
                    className="text-left text-sm font-semibold text-[#15181c] hover:text-[#1d4ed8]"
                  >
                    {appr.title}
                  </button>
                  <p className="mt-0.5 text-xs text-[#3d434d]">{appr.description}</p>
                </div>
                <span className="shrink-0 font-mono text-sm font-semibold text-[#1d4ed8] tabular-nums">
                  ₹{appr.estimatedCost}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span
                  className={`font-mono text-xs font-semibold uppercase ${
                    appr.status === 'approved'
                      ? 'text-[#047857]'
                      : appr.status === 'rejected'
                        ? 'text-[#b91c1c]'
                        : 'text-[#b45309]'
                  }`}
                >
                  Status: {appr.status}
                  {appr.decidedAt ? ` (${appr.decidedAt})` : ''}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => decideCustomerApproval(wo.id, appr.id, 'approved')}
                    className={`flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold transition ${
                      appr.status === 'approved'
                        ? 'border-[#047857] bg-[#059669] text-white'
                        : 'border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46] hover:bg-[#d1fae5]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => decideCustomerApproval(wo.id, appr.id, 'rejected')}
                    className={`flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold transition ${
                      appr.status === 'rejected'
                        ? 'border-[#b91c1c] bg-[#dc2626] text-white'
                        : 'border-[#b8b3a6] bg-[#f7f6f2] text-[#3d434d] hover:border-[#dc2626] hover:text-[#b91c1c]'
                    }`}
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Decline</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Invoices & Demo Payment Records */}
      <section className="space-y-2.5">
        <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#15181c] uppercase">
          <FileText className="h-4 w-4 text-[#1d4ed8]" />
          <span>Invoices &amp; Demo Billing Records</span>
        </h3>
        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-[#f6f7f9]">
          {invoices.map((inv) => (
            <div key={inv.id} className="flex flex-col gap-1 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-[#15181c]">{inv.id}</span>
                <span className="rounded border border-[#b8b3a6] bg-white px-2 py-0.5 font-mono text-xs font-medium text-[#1e3a8a]">
                  {inv.status}
                </span>
              </div>
              <p className="text-xs text-[#3d434d]">{inv.description}</p>
              <div className="flex items-center justify-between pt-1 text-xs text-[#3d434d] tabular-nums">
                <span>
                  Parts ₹{inv.partsTotal} · Labour ₹{inv.labourTotal}
                </span>
                <span className="font-mono text-sm font-bold text-[#15181c]">
                  Total ₹{inv.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
