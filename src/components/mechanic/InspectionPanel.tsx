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
    <section className="space-y-3 border-b border-[#d6d2c7] pb-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs font-semibold text-[#b45309] uppercase">
            Mechanic Component Inspector
          </p>
          <h2 className="font-display text-base font-bold text-[#15181c]">{activeComp.name}</h2>
        </div>
        <HealthBadge status={activeComp.healthStatus} percentage={activeComp.healthPercentage} />
      </div>

      {/* Component Switcher + 3D Explode shortcut */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={activeComp.id}
          onChange={(e) => selectComponent(e.target.value)}
          aria-label="Select component to inspect"
          className="flex-1 rounded border border-[#b8b3a6] bg-white px-2.5 py-1.5 text-xs font-medium text-[#15181c]"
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
            className="flex items-center gap-1.5 rounded border border-[#1e40af] bg-[#eff4ff] px-2.5 py-1.5 text-xs font-semibold text-[#1e3a8a] transition hover:bg-[#dbeafe]"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Explore Assembly</span>
          </button>
        )}
      </div>

      {/* Condition Status Buttons */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#3d434d] uppercase">
          Set Inspected Condition
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {(['GREEN', 'AMBER', 'RED', 'GREY'] as HealthStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setCondition(st)}
              className={`rounded border py-1.5 font-mono text-xs font-semibold uppercase transition ${
                condition === st
                  ? st === 'GREEN'
                    ? 'border-[#047857] bg-[#059669] text-white'
                    : st === 'AMBER'
                      ? 'border-[#b45309] bg-[#d97706] text-white'
                      : st === 'RED'
                        ? 'border-[#b91c1c] bg-[#dc2626] text-white'
                        : 'border-[#475569] bg-[#475569] text-white'
                  : 'border-[#d6d2c7] bg-[#f7f6f2] text-[#3d434d] hover:border-[#b8b3a6]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Health Percentage (Disabled for GREY) */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#3d434d]">Measured Condition %</span>
          <span className="font-mono font-semibold text-[#15181c] tabular-nums">
            {condition === 'GREY' ? 'Uninspected (N/A)' : `${healthPct}%`}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          disabled={condition === 'GREY'}
          value={healthPct}
          onChange={(e) => setHealthPct(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#d6d2c7] accent-[#b45309] disabled:opacity-40"
        />
      </div>

      {/* Physical Measurement Entry */}
      <div className="grid grid-cols-2 gap-2">
        <input
          type="text"
          value={measureLabel}
          onChange={(e) => setMeasureLabel(e.target.value)}
          placeholder="Measurement label"
          className="rounded border border-[#b8b3a6] bg-white px-2.5 py-1.5 text-xs text-[#15181c]"
        />
        <input
          type="text"
          value={measureValue}
          onChange={(e) => setMeasureValue(e.target.value)}
          placeholder="e.g. 4.8 mm / 12.7 V"
          className="rounded border border-[#b8b3a6] bg-white px-2.5 py-1.5 text-xs text-[#15181c]"
        />
      </div>

      {/* Inspection Notes */}
      <textarea
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Enter physical inspection observations..."
        className="w-full rounded border border-[#b8b3a6] bg-white px-2.5 py-1.5 text-sm text-[#15181c]"
      />

      {/* Inspection Photo Upload */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#b8b3a6] bg-[#f7f6f2] px-2.5 py-1.5 text-xs font-medium text-[#15181c] transition hover:border-[#15181c]">
          <Upload className="h-3.5 w-3.5" />
          <span>{photo ? 'Change Photo' : 'Attach Inspection Photo'}</span>
          <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
        </label>

        <button
          type="button"
          onClick={handleSaveInspection}
          className="flex items-center gap-1.5 rounded border border-[#92400e] bg-[#b45309] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#92400e]"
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
        <div className="flex items-center gap-2 rounded bg-[#f7f6f2] p-2">
          <img src={photo.dataUrl} alt={photo.name} className="h-12 w-16 rounded object-cover" />
          <div className="min-w-0 flex-1 text-xs">
            <p className="truncate font-medium text-[#15181c]">{photo.name}</p>
            <p className="text-[#555d69]">Ready to attach to inspection log</p>
          </div>
        </div>
      )}

      {componentInspections.length > 0 && (
        <div className="space-y-1.5 border-t border-[#e6e3da] pt-2.5">
          <h3 className="flex items-center gap-1 font-mono text-xs font-semibold text-[#3d434d] uppercase">
            <Camera className="h-3.5 w-3.5" />
            Logged Inspections ({componentInspections.length})
          </h3>
          {componentInspections.slice(0, 2).map((rec) => (
            <div key={rec.id} className="rounded bg-[#f7f6f2] p-2.5 text-xs">
              <div className="flex justify-between text-[#555d69]">
                <span className="font-medium text-[#15181c]">{rec.mechanicName}</span>
                <span className="font-mono">{rec.inspectionDate}</span>
              </div>
              <p className="mt-0.5 text-[#3d434d]">{rec.notes}</p>
              {rec.images.length > 0 && (
                <div className="mt-1.5 flex gap-2">
                  {rec.images.map((img) => (
                    <img
                      key={img.id}
                      src={img.dataUrl}
                      alt={img.name}
                      className="h-12 w-16 rounded border border-[#d6d2c7] object-cover"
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
