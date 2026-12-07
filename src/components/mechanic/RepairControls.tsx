import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, MessageSquarePlus, PackageCheck, Wrench } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';

export function RepairControls() {
  const vehicle = useAutoPilotStore((s) => s.vehicle);
  const selectedComponentId = useAutoPilotStore((s) => s.selectedComponentId);
  const workOrders = useAutoPilotStore((s) => s.workOrders);
  const activeWorkOrderId = useAutoPilotStore((s) => s.activeWorkOrderId);
  const inventory = useAutoPilotStore((s) => s.inventory);

  const replaceComponentPart = useAutoPilotStore((s) => s.replaceComponentPart);
  const addMechanicNote = useAutoPilotStore((s) => s.addMechanicNote);

  const wo =
    workOrders.find((w) => w.id === activeWorkOrderId) ??
    workOrders.find((w) => w.vehicleId === vehicle.id) ??
    workOrders[0];
  const activeComp =
    vehicle.components.find((c) => c.id === selectedComponentId) ?? vehicle.components[0];

  const [selectedPartId, setSelectedPartId] = useState<string>(
    activeComp.linkedInventoryPartId ?? inventory[0]?.id ?? ''
  );
  const [repairNote, setRepairNote] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [managerOverride, setManagerOverride] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (activeComp.linkedInventoryPartId) {
      setSelectedPartId(activeComp.linkedInventoryPartId);
    }
    setFeedback(null);
  }, [activeComp.id, activeComp.linkedInventoryPartId]);

  if (!wo) return null;

  const selectedPart = inventory.find((i) => i.id === selectedPartId);
  const matchingTask = wo.tasks.find((t) => t.componentId === activeComp.id);

  const handleReplacePart = () => {
    const res = replaceComponentPart({
      workOrderId: wo.id,
      taskId: matchingTask?.id,
      componentId: activeComp.id,
      partId: selectedPartId,
      quantity: 1,
      mechanicNote: repairNote,
      managerOverride,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setRepairNote('');
    }
  };

  const handleAddNote = () => {
    if (!quickNote.trim()) {
      setNoteError('Enter a diagnostic or repair note before adding.');
      return;
    }
    setNoteError(null);
    addMechanicNote(wo.id, quickNote, activeComp.id);
    setQuickNote('');
  };

  return (
    <div className="space-y-4 text-white">
      {/* Part Replacement & Repair Completion */}
      <section className="space-y-3 border-b border-[#272b34] pb-4">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white uppercase">
            <Wrench className="h-4 w-4 text-[#f97316]" />
            <span>Part Replacement &amp; Repair</span>
          </h3>
          <span className="font-mono text-xs font-semibold text-[#9ca3af]">
            {activeComp.shortLabel}
          </span>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="repair-spare-part"
            className="block font-mono text-xs font-bold text-[#d4d4d8] uppercase"
          >
            Consume Spare Part from Inventory
          </label>
          <select
            id="repair-spare-part"
            value={selectedPartId}
            onChange={(e) => setSelectedPartId(e.target.value)}
            className="w-full rounded-lg border border-[#272b34] bg-[#101216] px-2.5 py-2 text-xs font-semibold text-white"
          >
            {inventory.map((item) => (
              <option key={item.id} value={item.id}>
                {item.partName} — Qty: {item.quantity} {item.unit} (₹{item.sellingPrice})
              </option>
            ))}
          </select>
        </div>

        {selectedPart && selectedPart.quantity === 0 && (
          <label className="flex items-center gap-2 rounded-lg bg-[#ef4444]/15 p-2.5 text-xs text-[#fecaca]">
            <input
              type="checkbox"
              checked={managerOverride}
              onChange={(e) => setManagerOverride(e.target.checked)}
              className="accent-[#f87171]"
            />
            <span>Out of stock — enable explicit Manager Override to proceed</span>
          </label>
        )}

        <input
          type="text"
          aria-label="Replacement repair note"
          value={repairNote}
          onChange={(e) => setRepairNote(e.target.value)}
          placeholder="Replacement note (e.g. Installed new pads, torqued caliper 28 Nm)"
          className="w-full rounded-lg border border-[#272b34] bg-[#101216] px-2.5 py-2 text-xs text-white placeholder:text-[#9ca3af]"
        />

        <button
          type="button"
          onClick={handleReplacePart}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#10b981] px-4 py-2.5 text-xs font-extrabold tracking-wider text-[#111418] uppercase transition hover:bg-[#34d399]"
        >
          <PackageCheck className="h-4 w-4" />
          <span>Mark Part Replaced &amp; Complete Repair</span>
        </button>

        {feedback && (
          <div
            role="status"
            className={`flex items-start gap-2 rounded-lg p-2.5 text-xs ${
              feedback.ok
                ? 'bg-[#10b981]/15 text-[#34d399]'
                : 'bg-[#ef4444]/15 text-[#fecaca]'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </section>

      {/* Mechanic Notes Log */}
      <section className="space-y-2.5">
        <h3 className="font-display text-sm font-extrabold text-white uppercase">
          Mechanic Notes ({wo.mechanicNotes.length})
        </h3>
        <div className="flex gap-1.5">
          <input
            type="text"
            aria-label="Add technician note to work order"
            value={quickNote}
            onChange={(e) => {
              setQuickNote(e.target.value);
              if (noteError) setNoteError(null);
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
            placeholder="Add technician note to work order..."
            className="flex-1 rounded-lg border border-[#272b34] bg-[#101216] px-2.5 py-2 text-xs text-white placeholder:text-[#9ca3af]"
          />
          <button
            type="button"
            onClick={handleAddNote}
            className="flex min-h-[38px] items-center gap-1 rounded-lg border border-[#272b34] bg-[#1b1e25] px-3 py-2 text-xs font-bold text-white transition hover:border-[#f97316]"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>

        {noteError && (
          <p role="alert" className="text-xs text-[#f87171]">
            {noteError}
          </p>
        )}

        <div className="-mx-4 max-h-40 divide-y divide-[#272b34] overflow-y-auto border-t border-[#272b34] bg-[#101216]">
          {wo.mechanicNotes.map((note) => (
            <div key={note.id} className="px-4 py-2.5 text-xs">
              <div className="flex justify-between text-[#9ca3af]">
                <span className="font-bold text-[#fb923c]">{note.author}</span>
                <span className="font-mono">{note.timestamp}</span>
              </div>
              <p className="mt-0.5 text-[#d4d4d8]">{note.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
