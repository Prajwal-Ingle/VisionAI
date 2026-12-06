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
    <div className="space-y-3">
      {/* Part Replacement & Repair Completion */}
      <div className="rounded-lg border border-slate-700/80 bg-slate-950/85 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Wrench className="h-3.5 w-3.5 text-amber-400" />
            <h4 className="font-mono text-[11px] font-semibold tracking-wider text-amber-200 uppercase">
              Part Replacement &amp; Repair Execution
            </h4>
          </div>
          <span className="font-mono text-[10px] text-slate-400">{activeComp.shortLabel}</span>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[10px] text-slate-400 uppercase">
            Consume Spare Part from Inventory
          </label>
          <select
            value={selectedPartId}
            onChange={(e) => setSelectedPartId(e.target.value)}
            aria-label="Select spare part"
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          >
            {inventory.map((item) => (
              <option key={item.id} value={item.id}>
                {item.partName} — Qty: {item.quantity} {item.unit} (₹{item.sellingPrice})
              </option>
            ))}
          </select>
        </div>

        {selectedPart && selectedPart.quantity === 0 && (
          <label className="flex items-center gap-2 rounded border border-rose-500/40 bg-rose-500/10 p-2 text-xs text-rose-200">
            <input
              type="checkbox"
              checked={managerOverride}
              onChange={(e) => setManagerOverride(e.target.checked)}
              className="accent-rose-500"
            />
            <span>Out of stock — enable explicit Manager Override to proceed</span>
          </label>
        )}

        <input
          type="text"
          value={repairNote}
          onChange={(e) => setRepairNote(e.target.value)}
          placeholder="Replacement note (e.g. Installed new Bybre pads, torqued caliper 28 Nm)"
          className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
        />

        <button
          type="button"
          onClick={handleReplacePart}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-emerald-400/60 bg-emerald-500/20 px-3 py-2 text-xs font-semibold tracking-wider text-emerald-100 uppercase transition hover:bg-emerald-500/30"
        >
          <PackageCheck className="h-4 w-4 text-emerald-300" />
          <span>Mark Part Replaced &amp; Complete Repair</span>
        </button>

        {feedback && (
          <div
            className={`flex items-start gap-2 rounded border p-2 text-xs ${
              feedback.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      {/* Mechanic Notes Log */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5">
        <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
          Mechanic Notes ({wo.mechanicNotes.length})
        </h4>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={quickNote}
            onChange={(e) => setQuickNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
            placeholder="Add technician note to work order..."
            className="flex-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddNote}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-400/50"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
        <div className="max-h-36 space-y-1.5 overflow-y-auto">
          {wo.mechanicNotes.map((note) => (
            <div
              key={note.id}
              className="rounded border border-slate-800 bg-slate-900/55 p-2 text-[11px]"
            >
              <div className="flex justify-between text-slate-400">
                <span className="font-medium text-amber-300">{note.author}</span>
                <span className="font-mono text-[10px]">{note.timestamp}</span>
              </div>
              <p className="mt-0.5 text-slate-200">{note.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
