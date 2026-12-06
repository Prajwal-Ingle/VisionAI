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
    <div className="space-y-3 rounded-lg border border-slate-700/80 bg-slate-950/85 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] tracking-widest text-amber-400 uppercase">
            Mechanic Component Inspector
          </p>
          <h3 className="font-display text-sm font-semibold text-white">{activeComp.name}</h3>
        </div>
        <HealthBadge status={activeComp.healthStatus} percentage={activeComp.healthPercentage} />
      </div>

      {/* Component Switcher + 3D Explode shortcut */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={activeComp.id}
          onChange={(e) => selectComponent(e.target.value)}
          aria-label="Select component to inspect"
          className="flex-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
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
            className="flex items-center gap-1.5 rounded border border-cyan-400/50 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Explore Assembly</span>
          </button>
        )}
      </div>

      {/* Condition Status Buttons */}
      <div className="space-y-1.5">
        <label className="block font-mono text-[10px] text-slate-400 uppercase">
          Set Inspected Condition
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {(['GREEN', 'AMBER', 'RED', 'GREY'] as HealthStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setCondition(st)}
              className={`rounded border py-1.5 font-mono text-[10px] font-semibold uppercase transition ${
                condition === st
                  ? st === 'GREEN'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : st === 'AMBER'
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : st === 'RED'
                        ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                        : 'border-slate-400 bg-slate-600/30 text-slate-100'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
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
          <span className="text-slate-400">Measured Condition %</span>
          <span className="font-mono font-semibold text-slate-100 tabular-nums">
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
          className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-400 disabled:opacity-40"
        />
      </div>

      {/* Physical Measurement Entry */}
      <div className="grid grid-cols-2 gap-2">
        <input
          type="text"
          value={measureLabel}
          onChange={(e) => setMeasureLabel(e.target.value)}
          placeholder="Measurement label"
          className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
        />
        <input
          type="text"
          value={measureValue}
          onChange={(e) => setMeasureValue(e.target.value)}
          placeholder="e.g. 4.8 mm / 12.7 V"
          className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
        />
      </div>

      {/* Inspection Notes */}
      <textarea
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Enter physical inspection observations..."
        className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
      />

      {/* Inspection Photo Upload */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-amber-400/50 hover:text-amber-200">
          <Upload className="h-3.5 w-3.5" />
          <span>{photo ? 'Change Photo' : 'Attach Inspection Photo'}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={handleSaveInspection}
          className="flex items-center gap-1.5 rounded border border-amber-400/60 bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-500/30"
        >
          {savedNotice ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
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
        <div className="flex items-center gap-2 rounded border border-slate-800 bg-slate-900/70 p-2">
          <img
            src={photo.dataUrl}
            alt={photo.name}
            className="h-12 w-16 rounded object-cover"
          />
          <div className="min-w-0 flex-1 text-[11px]">
            <p className="truncate font-medium text-slate-200">{photo.name}</p>
            <p className="text-slate-400">Ready to attach to inspection log</p>
          </div>
        </div>
      )}

      {componentInspections.length > 0 && (
        <div className="border-t border-slate-800 pt-2 space-y-1.5">
          <p className="flex items-center gap-1 font-mono text-[10px] text-slate-400 uppercase">
            <Camera className="h-3 w-3" />
            Logged Inspections ({componentInspections.length})
          </p>
          {componentInspections.slice(0, 2).map((rec) => (
            <div
              key={rec.id}
              className="rounded border border-slate-800 bg-slate-900/50 p-2 text-[11px]"
            >
              <div className="flex justify-between text-slate-400">
                <span>{rec.mechanicName}</span>
                <span className="font-mono">{rec.inspectionDate}</span>
              </div>
              <p className="mt-0.5 text-slate-200">{rec.notes}</p>
              {rec.images.length > 0 && (
                <div className="mt-1.5 flex gap-2">
                  {rec.images.map((img) => (
                    <img
                      key={img.id}
                      src={img.dataUrl}
                      alt={img.name}
                      className="h-12 w-16 rounded border border-slate-700 object-cover"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
