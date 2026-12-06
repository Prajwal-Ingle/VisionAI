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

  const wo = workOrders.find((w) => w.id === activeWorkOrderId) ?? workOrders[0];
  const activeComp =
    vehicle.components.find((c) => c.id === selectedComponentId) ?? vehicle.components[0];

  const [selectedPartId, setSelectedPartId] = useState<string>(
    activeComp.linkedInventoryPartId ?? inventory[0]?.id ?? ''
  );
  const [repairNote, setRepairNote] = useState('');
  const [quickNote, setQuickNote] = useState('');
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
    if (!quickNote.trim()) return;
    addMechanicNote(wo.id, quickNote, activeComp.id);
    setQuickNote('');
  };

  return (
    <div className="space-y-4">
      {/* Part Replacement & Repair Completion */}
      <section className="space-y-3 border-b border-[#d6d2c7] pb-4">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#15181c] uppercase">
            <Wrench className="h-4 w-4 text-[#b45309]" />
            <span>Part Replacement &amp; Repair</span>
          </h3>
          <span className="font-mono text-xs font-medium text-[#555d69]">
            {activeComp.shortLabel}
          </span>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#3d434d] uppercase">
            Consume Spare Part from Inventory
          </label>
          <select
            value={selectedPartId}
            onChange={(e) => setSelectedPartId(e.target.value)}
            aria-label="Select spare part"
            className="w-full rounded border border-[#b8b3a6] bg-white px-2.5 py-1.5 text-xs font-medium text-[#15181c]"
          >
            {inventory.map((item) => (
              <option key={item.id} value={item.id}>
                {item.partName} — Qty: {item.quantity} {item.unit} (₹{item.sellingPrice})
              </option>
            ))}
          </select>
        </div>

        {selectedPart && selectedPart.quantity === 0 && (
          <label className="flex items-center gap-2 rounded border border-[#fca5a5] bg-[#fef2f2] p-2.5 text-xs text-[#7f1d1d]">
            <input
              type="checkbox"
              checked={managerOverride}
              onChange={(e) => setManagerOverride(e.target.checked)}
              className="accent-[#dc2626]"
            />
            <span>Out of stock — enable explicit Manager Override to proceed</span>
          </label>
        )}

        <input
          type="text"
          value={repairNote}
          onChange={(e) => setRepairNote(e.target.value)}
          placeholder="Replacement note (e.g. Installed new Bybre pads, torqued caliper 28 Nm)"
          className="w-full rounded border border-[#b8b3a6] bg-white px-2.5 py-1.5 text-xs text-[#15181c]"
        />

        <button
          type="button"
          onClick={handleReplacePart}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-[#065f46] bg-[#047857] px-3 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#065f46]"
        >
          <PackageCheck className="h-4 w-4" />
          <span>Mark Part Replaced &amp; Complete Repair</span>
        </button>

        {feedback && (
          <div
            className={`flex items-start gap-2 rounded border p-2.5 text-xs ${
              feedback.ok
                ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#064e3b]'
                : 'border-[#fca5a5] bg-[#fef2f2] text-[#7f1d1d]'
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
        <h3 className="font-display text-sm font-bold text-[#15181c] uppercase">
          Mechanic Notes ({wo.mechanicNotes.length})
        </h3>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={quickNote}
            onChange={(e) => setQuickNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
            placeholder="Add technician note to work order..."
            className="flex-1 rounded border border-[#b8b3a6] bg-white px-2.5 py-1.5 text-xs text-[#15181c]"
          />
          <button
            type="button"
            onClick={handleAddNote}
            className="flex items-center gap-1 rounded border border-[#b8b3a6] bg-[#f7f6f2] px-2.5 py-1.5 text-xs font-semibold text-[#15181c] hover:border-[#15181c]"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
        <div className="max-h-40 divide-y divide-[#e2e5ea] overflow-y-auto border-y border-[#e2e5ea] bg-[#f6f7f9]">
          {wo.mechanicNotes.map((note) => (
            <div key={note.id} className="p-2.5 text-xs">
              <div className="flex justify-between text-[#555d69]">
                <span className="font-semibold text-[#b45309]">{note.author}</span>
                <span className="font-mono">{note.timestamp}</span>
              </div>
              <p className="mt-0.5 text-[#15181c]">{note.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
