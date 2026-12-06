import { AlertTriangle, Minus, Package, Plus } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';

export function InventoryPanel() {
  const inventory = useAutoPilotStore((s) => s.inventory);
  const adjustInventoryStock = useAutoPilotStore((s) => s.adjustInventoryStock);

  const lowStockItems = inventory.filter((i) => i.quantity <= i.minStock);

  return (
    <div className="space-y-3">
      {lowStockItems.length > 0 && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold">
              Low-Stock Alert ({lowStockItems.length}{' '}
              {lowStockItems.length === 1 ? 'item' : 'items'})
            </p>
            <p className="mt-0.5 text-[11px] opacity-90">
              {lowStockItems.map((i) => `${i.partName} (${i.quantity} left)`).join(' · ')}
            </p>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Package className="h-3.5 w-3.5 text-amber-400" />
            <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
              Workshop Spare Parts Inventory
            </h4>
          </div>
          <span className="text-[10px] text-slate-500">Demo Stock Sync</span>
        </div>

        <div className="space-y-2">
          {inventory.map((item) => {
            const isLow = item.quantity <= item.minStock;
            return (
              <div
                key={item.id}
                className={`rounded border p-2.5 text-xs ${
                  isLow
                    ? 'border-amber-500/45 bg-amber-500/8'
                    : 'border-slate-800 bg-slate-900/55'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{item.partName}</p>
                    <p className="font-mono text-[10px] text-slate-400">{item.partNumber}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustInventoryStock(item.id, -1)}
                      disabled={item.quantity === 0}
                      className="rounded border border-slate-700 bg-slate-800 p-1 text-slate-300 hover:border-slate-500 disabled:opacity-35"
                      title="Decrease stock"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span
                      className={`min-w-[44px] text-center font-mono text-xs font-bold tabular-nums ${
                        item.quantity === 0
                          ? 'text-rose-400'
                          : isLow
                            ? 'text-amber-300'
                            : 'text-emerald-300'
                      }`}
                    >
                      {item.quantity} {item.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustInventoryStock(item.id, 1)}
                      className="rounded border border-slate-700 bg-slate-800 p-1 text-slate-300 hover:border-slate-500"
                      title="Restock +1"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 tabular-nums">
                  <span>
                    Buy ₹{item.purchasePrice} · Sell ₹{item.sellingPrice}
                  </span>
                  <span>Min stock: {item.minStock}</span>
                </div>
                <p className="mt-1 truncate text-[10px] text-slate-500">
                  Fits: {item.compatibleVehicles.join(', ')}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
