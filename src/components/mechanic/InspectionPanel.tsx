import { useEffect, useState, type ChangeEvent } from 'react';
import { Camera, CheckCircle2, Layers, Save, Upload } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';
import type { HealthStatus } from '../../types/component';
import type { InspectionImage } from '../../types/workOrder';
import { HealthBadge } from '../ui/HealthBadge';

export function InspectionPanel() {
  const vehicle = useAutoPilotStore((s) => s.vehicle);
  const selectedComponentId = useAutoPilotStore((s) => s.selectedComponentId);
  const inspections = useAutoPilotStore((s) => s.inspections);
  const selectComponent = useAutoPilotStore((s) => s.selectComponent);
  const openExplodedAssembly = useAutoPilotStore((s) => s.openExplodedAssembly);
  const updateComponentInspection = useAutoPilotStore((s) => s.updateComponentInspection);

  const activeComp =
    vehicle.components.find((c) => c.id === selectedComponentId) ?? vehicle.components[0];

  const [condition, setCondition] = useState<HealthStatus>(activeComp.healthStatus);
  const [healthPct, setHealthPct] = useState<number>(activeComp.healthPercentage ?? 75);
  const [measureLabel, setMeasureLabel] = useState('Measured Spec');
  const [measureValue, setMeasureValue] = useState('');
  const [notes, setNotes] = useState(activeComp.inspectionNotes);
  const [photo, setPhoto] = useState<InspectionImage | undefined>(undefined);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setCondition(activeComp.healthStatus);
    setHealthPct(activeComp.healthPercentage ?? 75);
    setNotes(activeComp.inspectionNotes);
    setMeasureValue('');
    setPhoto(undefined);
    setSavedNotice(false);
  }, [activeComp.id, activeComp.healthStatus, activeComp.healthPercentage, activeComp.inspectionNotes]);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto({
          id: `img-${Date.now()}`,
          name: file.name,
          dataUrl: reader.result,
          capturedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveInspection = () => {
    const measurements = measureValue.trim()
      ? { [measureLabel.trim() || 'Measured Spec']: measureValue.trim() }
      : undefined;

    updateComponentInspection({
      componentId: activeComp.id,
      condition,
      healthPercentage: condition === 'GREY' ? null : healthPct,
      notes,
      measurements,
      image: photo,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const componentInspections = inspections.filter((i) => i.componentId === activeComp.id);

  return (
    <section className="space-y-3 border-b border-[#272b34] pb-4 text-white">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-extrabold text-white">{activeComp.name}</h2>
          <p className="font-mono text-xs font-semibold text-[#fb923c] uppercase">
            Component Inspector · {activeComp.category}
          </p>
        </div>
        <HealthBadge status={activeComp.healthStatus} percentage={activeComp.healthPercentage} />
      </div>

      {/* Component Switcher + 3D Explode shortcut */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={activeComp.id}
          onChange={(e) => selectComponent(e.target.value)}
          aria-label="Select component to inspect"
          className="min-h-[38px] flex-1 rounded-lg border border-[#272b34] bg-[#101216] px-2.5 py-2 text-xs font-semibold text-white"
        >
          {vehicle.components.map((c) => (
            <option key={c.id} value={c.id}>
              {c.shortLabel} ({c.healthStatus}
              {c.healthPercentage !== null ? ` · ${c.healthPercentage}%` : ' · Uninspected'})
            </option>
          ))}
        </select>

        {activeComp.hasExplodedAssembly && (
          <button
            type="button"
            onClick={() => openExplodedAssembly(activeComp.id)}
            className="flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#f97316]/50 bg-[#f97316]/15 px-3 py-1.5 text-xs font-bold text-[#fb923c] transition hover:bg-[#f97316] hover:text-[#111418]"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Explore Assembly</span>
          </button>
        )}
      </div>

      {/* Condition Status Buttons (AAA dark ink on active red/amber/green pills) */}
      <div className="space-y-1.5" role="group" aria-label="Set inspected condition status">
        <p className="font-mono text-xs font-bold text-[#d4d4d8] uppercase">
          Set Inspected Condition
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {(['GREEN', 'AMBER', 'RED', 'GREY'] as HealthStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              aria-pressed={condition === st}
              onClick={() => setCondition(st)}
              className={`min-h-[36px] rounded-lg border py-1.5 font-mono text-xs font-bold uppercase transition ${
                condition === st
                  ? st === 'GREEN'
                    ? 'border-[#10b981] bg-[#10b981] text-[#111418]'
                    : st === 'AMBER'
                      ? 'border-[#fbbf24] bg-[#fbbf24] text-[#111418]'
                      : st === 'RED'
                        ? 'border-[#f87171] bg-[#f87171] text-[#111418]'
                        : 'border-[#94a3b8] bg-[#475569] text-white'
                  : 'border-[#272b34] bg-[#101216] text-[#9ca3af] hover:border-[#f97316] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Health Percentage */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="inspect-health-slider" className="text-[#d4d4d8]">
            Measured Condition %
          </label>
          <span className="font-mono font-bold text-white tabular-nums">
            {condition === 'GREY' ? 'Uninspected (N/A)' : `${healthPct}%`}
          </span>
        </div>
        <input
          id="inspect-health-slider"
          type="range"
          min={0}
          max={100}
          disabled={condition === 'GREY'}
          value={healthPct}
          onChange={(e) => setHealthPct(Number(e.target.value))}
          className="h-2 w-full cursor-pointer appearance-none rounded bg-[#272b34] accent-[#f97316] disabled:opacity-40"
        />
      </div>

      {/* Physical Measurement Entry */}
      <div className="grid grid-cols-2 gap-2">
        <input
          type="text"
          aria-label="Measurement label"
          value={measureLabel}
          onChange={(e) => setMeasureLabel(e.target.value)}
          placeholder="Measurement label"
          className="rounded-lg border border-[#272b34] bg-[#101216] px-2.5 py-2 text-xs text-white placeholder:text-[#9ca3af]"
        />
        <input
          type="text"
          aria-label="Measurement value"
          value={measureValue}
          onChange={(e) => setMeasureValue(e.target.value)}
          placeholder="e.g. 4.8 mm / 12.7 V"
          className="rounded-lg border border-[#272b34] bg-[#101216] px-2.5 py-2 text-xs text-white placeholder:text-[#9ca3af]"
        />
      </div>

      {/* Inspection Notes */}
      <textarea
        rows={2}
        aria-label="Physical inspection observations"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Enter physical inspection observations..."
        className="w-full rounded-lg border border-[#272b34] bg-[#101216] px-2.5 py-2 text-sm text-white placeholder:text-[#9ca3af]"
      />

      {/* Inspection Photo Upload */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#272b34] bg-[#101216] px-3.5 py-2 text-xs font-bold text-[#d4d4d8] transition hover:border-[#f97316] hover:text-white">
          <Upload className="h-3.5 w-3.5" />
          <span>{photo ? 'Change Photo' : 'Attach Inspection Photo'}</span>
          <input
            type="file"
            accept="image/*"
            aria-label="Attach inspection photo"
            onChange={handlePhotoUpload}
            className="sr-only"
          />
        </label>

        <button
          type="button"
          onClick={handleSaveInspection}
          className="flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#f97316] px-4 py-2 text-xs font-extrabold text-[#111418] transition hover:bg-[#ea580c]"
        >
          {savedNotice ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Saved!</span>
            </>
          ) : (
            <>
              <Save className="h-3.5 w-3.5" />
              <span>Save Inspection</span>
            </>
          )}
        </button>
      </div>

      {photo && (
        <div className="flex items-center gap-2 rounded-lg bg-[#101216] p-2">
          <img src={photo.dataUrl} alt={photo.name} className="h-12 w-16 rounded object-cover" />
          <div className="min-w-0 flex-1 text-xs">
            <p className="truncate font-bold text-white">{photo.name}</p>
            <p className="text-[#9ca3af]">Ready to attach to inspection log</p>
          </div>
        </div>
      )}

      {componentInspections.length > 0 && (
        <div className="-mx-4 space-y-1.5 border-t border-[#272b34] px-4 pt-3">
          <h3 className="flex items-center gap-1 font-mono text-xs font-bold text-[#d4d4d8] uppercase">
            <Camera className="h-3.5 w-3.5 text-[#f97316]" />
            Logged Inspections ({componentInspections.length})
          </h3>
          {componentInspections.slice(0, 2).map((rec) => (
            <div key={rec.id} className="rounded-lg bg-[#101216] p-2.5 text-xs">
              <div className="flex justify-between text-[#9ca3af]">
                <span className="font-bold text-white">{rec.mechanicName}</span>
                <span className="font-mono">{rec.inspectionDate}</span>
              </div>
              <p className="mt-0.5 text-[#d4d4d8]">{rec.notes}</p>
              {rec.images.length > 0 && (
                <div className="mt-1.5 flex gap-2">
                  {rec.images.map((img) => (
                    <img
                      key={img.id}
                      src={img.dataUrl}
                      alt={img.name}
                      className="h-12 w-16 rounded border border-[#272b34] object-cover"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
