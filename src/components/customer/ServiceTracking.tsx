import { useEffect, useState, type FormEvent } from 'react';
import { CalendarPlus, Check, CheckCircle2, Clock, FileText, X } from 'lucide-react';
import { COMPREHENSIVE_SERVICES } from '../../data/workshopStrings';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';

const SERVICE_TYPES = Array.from(
  new Set([
    ...COMPREHENSIVE_SERVICES.map((s) => s.packageName),
    'Full Vehicle Health Check',
    'Battery & Electrical Diagnostics',
    'Suspension & Tyre Alignment',
  ])
);

const TIME_SLOTS = ['10:00 AM', '12:30 PM', '03:30 PM', '05:30 PM'];

export function ServiceTracking() {
  const activeVehicleKind = useAutoPilotStore((s) => s.activeVehicleKind);
  const switchVehicleKind = useAutoPilotStore((s) => s.switchVehicleKind);
  const preselectedServicePackage = useAutoPilotStore((s) => s.preselectedServicePackage);
  const appointments = useAutoPilotStore((s) => s.appointments);
  const scheduleServicing = useAutoPilotStore((s) => s.scheduleServicing);
  const workOrders = useAutoPilotStore((s) => s.workOrders);
  const activeWorkOrderId = useAutoPilotStore((s) => s.activeWorkOrderId);
  const invoices = useAutoPilotStore((s) => s.invoices);
  const decideCustomerApproval = useAutoPilotStore((s) => s.decideCustomerApproval);
  const selectComponent = useAutoPilotStore((s) => s.selectComponent);

  const [serviceType, setServiceType] = useState(preselectedServicePackage || SERVICE_TYPES[0]);
  const [preferredDate, setPreferredDate] = useState('2026-12-10');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (preselectedServicePackage && SERVICE_TYPES.includes(preselectedServicePackage)) {
      setServiceType(preselectedServicePackage);
    }
  }, [preselectedServicePackage]);

  const handleBook = (e: FormEvent) => {
    e.preventDefault();
    scheduleServicing({
      vehicleKind: activeVehicleKind,
      serviceType,
      preferredDate,
      timeSlot,
      notes,
    });
    setNotes('');
  };

  const wo = workOrders.find((w) => w.id === activeWorkOrderId) ?? workOrders[0];
  if (!wo) return null;

  const completedStages = wo.stages.filter((s) => s.status === 'completed').length;
  const pct = Math.round((completedStages / wo.stages.length) * 100);
  const minDate = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-5 text-white">
      {/* Book a Service */}
      <section className="space-y-3 border-b border-[#272b34] pb-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 font-display text-base font-extrabold text-white">
            <CalendarPlus className="h-4 w-4 text-[#f97316]" />
            <span>Book a Service</span>
          </h2>
          <span className="font-mono text-xs text-[#34d399]">Real-Time Updates</span>
        </div>

        <form onSubmit={handleBook} className="space-y-2.5 rounded-lg bg-[#101216] p-3.5 text-xs">
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Booking vehicle type">
            <button
              type="button"
              aria-pressed={activeVehicleKind === 'bike'}
              onClick={() => switchVehicleKind('bike')}
              className={`min-h-[38px] rounded-lg px-2.5 py-2 font-bold transition ${
                activeVehicleKind === 'bike'
                  ? 'bg-[#f97316] text-[#111418]'
                  : 'bg-[#15171c] text-[#d4d4d8] hover:text-white'
              }`}
            >
              Bike (Pulsar NS200)
            </button>
            <button
              type="button"
              aria-pressed={activeVehicleKind === 'car'}
              onClick={() => switchVehicleKind('car')}
              className={`min-h-[38px] rounded-lg px-2.5 py-2 font-bold transition ${
                activeVehicleKind === 'car'
                  ? 'bg-[#f97316] text-[#111418]'
                  : 'bg-[#15171c] text-[#d4d4d8] hover:text-white'
              }`}
            >
              Car (Hyundai i20)
            </button>
          </div>

          <div>
            <label htmlFor="svc-package" className="mb-1 block font-semibold text-[#d4d4d8]">
              Service Package
            </label>
            <select
              id="svc-package"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="w-full rounded-lg border border-[#272b34] bg-[#15171c] px-2.5 py-2 text-xs text-white"
            >
              {SERVICE_TYPES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="svc-date" className="mb-1 block font-semibold text-[#d4d4d8]">
                Preferred Date
              </label>
              <input
                id="svc-date"
                type="date"
                min={minDate}
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                required
                className="w-full rounded-lg border border-[#272b34] bg-[#15171c] px-2.5 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label htmlFor="svc-slot" className="mb-1 block font-semibold text-[#d4d4d8]">
                Time Slot
              </label>
              <select
                id="svc-slot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-lg border border-[#272b34] bg-[#15171c] px-2.5 py-2 font-mono text-xs text-white"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="svc-notes" className="mb-1 block font-semibold text-[#d4d4d8]">
              Symptoms / Notes
            </label>
            <input
              id="svc-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Brake squeak, oil service due, vibration check"
              className="w-full rounded-lg border border-[#272b34] bg-[#15171c] px-2.5 py-2 text-xs text-white placeholder:text-[#9ca3af]"
            />
          </div>

          <button
            type="submit"
            className="min-h-[42px] w-full rounded-full bg-[#f97316] px-4 py-2.5 text-xs font-extrabold tracking-wide text-[#111418] uppercase transition hover:bg-[#ea580c]"
          >
            Book a Service Slot
          </button>
        </form>

        {appointments.length > 0 && (
          <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
            {appointments.map((apt) => (
              <div key={apt.id} className="space-y-1 px-4 py-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">
                    {apt.vehicleLabel} · {apt.serviceType}
                  </span>
                  <span className="rounded-full bg-[#f97316]/20 px-2 py-0.5 font-mono text-xs font-bold text-[#fb923c] uppercase">
                    {apt.status}
                  </span>
                </div>
                <p className="font-mono text-xs text-[#9ca3af]">
                  {apt.id} · {apt.preferredDate} at {apt.timeSlot} ({apt.registrationNumber})
                </p>
                <p className="text-[#d4d4d8]">{apt.notes}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Service Work Order Progress */}
      <section className="space-y-3 border-b border-[#272b34] pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-extrabold text-white">
              {wo.vehicleLabel} · {wo.registrationNumber}
            </h2>
            <p className="font-mono text-xs font-semibold text-[#fb923c] uppercase">
              Track Your Service · {wo.id}
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold uppercase ${
              wo.status === 'Ready for Delivery'
                ? 'bg-[#10b981]/20 text-[#34d399]'
                : 'bg-[#f97316]/20 text-[#fb923c]'
            }`}
          >
            {wo.status}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#d4d4d8]">
            <span>Skilled Mechanic: {wo.assignedMechanic}</span>
            <span className="font-mono font-bold text-white tabular-nums">
              {completedStages}/{wo.stages.length} stages ({pct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#272b34]">
            <div
              className="h-full bg-[#f97316] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* 6 Service Stages */}
        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {wo.stages.map((stage) => (
            <div
              key={stage.id}
              className={`flex items-center justify-between px-4 py-2 text-xs ${
                stage.status === 'completed'
                  ? 'bg-[#10b981]/10 text-[#34d399]'
                  : stage.status === 'in_progress'
                    ? 'bg-[#f97316]/12 font-bold text-[#fb923c]'
                    : 'text-[#9ca3af]'
              }`}
            >
              <div className="flex items-center gap-2">
                {stage.status === 'completed' ? (
                  <CheckCircle2 className="h-4 w-4 text-[#34d399]" />
                ) : stage.status === 'in_progress' ? (
                  <Clock className="h-4 w-4 text-[#f97316]" />
                ) : (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[#3b414f] font-mono text-xs">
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

      {/* Transparent Pricing: Repair Approvals */}
      <section className="space-y-2.5 border-b border-[#272b34] pb-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-extrabold text-white uppercase">
            Transparent Pricing · Approvals
          </h3>
          <span className="font-mono text-xs text-[#9ca3af]">No hidden costs</span>
        </div>

        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {wo.approvals.map((appr) => (
            <div key={appr.id} className="space-y-2 px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <button
                    type="button"
                    onClick={() => selectComponent(appr.componentId)}
                    className="text-left text-sm font-bold text-white hover:text-[#fb923c]"
                  >
                    {appr.title}
                  </button>
                  <p className="mt-0.5 text-xs text-[#d4d4d8]">{appr.description}</p>
                </div>
                <span className="shrink-0 font-mono text-sm font-bold text-[#fb923c] tabular-nums">
                  ₹{appr.estimatedCost}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span
                  className={`font-mono text-xs font-bold uppercase ${
                    appr.status === 'approved'
                      ? 'text-[#34d399]'
                      : appr.status === 'rejected'
                        ? 'text-[#f87171]'
                        : 'text-[#fbbf24]'
                  }`}
                >
                  Status: {appr.status}
                  {appr.decidedAt ? ` (${appr.decidedAt})` : ''}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => decideCustomerApproval(wo.id, appr.id, 'approved')}
                    className={`flex min-h-[36px] items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                      appr.status === 'approved'
                        ? 'border-[#10b981] bg-[#10b981] text-[#111418]'
                        : 'border-[#10b981]/40 bg-[#10b981]/15 text-[#34d399] hover:bg-[#10b981] hover:text-[#111418]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => decideCustomerApproval(wo.id, appr.id, 'rejected')}
                    className={`flex min-h-[36px] items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                      appr.status === 'rejected'
                        ? 'border-[#f87171] bg-[#f87171] text-[#111418]'
                        : 'border-[#272b34] bg-[#15171c] text-[#d4d4d8] hover:border-[#f87171] hover:text-[#f87171]'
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

      {/* Invoices */}
      <section className="space-y-2.5">
        <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white uppercase">
          <FileText className="h-4 w-4 text-[#f97316]" />
          <span>Invoices &amp; Billing Records</span>
        </h3>
        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {invoices.map((inv) => (
            <div key={inv.id} className="flex flex-col gap-1 px-4 py-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-white">{inv.id}</span>
                <span className="rounded-full bg-[#15171c] px-2.5 py-0.5 font-mono text-xs font-bold text-[#fb923c]">
                  {inv.status}
                </span>
              </div>
              <p className="text-xs text-[#d4d4d8]">{inv.description}</p>
              <div className="flex items-center justify-between pt-1 text-xs text-[#9ca3af] tabular-nums">
                <span>
                  Parts ₹{inv.partsTotal} · Labour ₹{inv.labourTotal}
                </span>
                <span className="font-mono text-sm font-bold text-white">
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
