import { AlertTriangle, Minus, Package, Plus } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';

export function InventoryPanel() {
  const inventory = useAutoPilotStore((s) => s.inventory);
  const adjustInventoryStock = useAutoPilotStore((s) => s.adjustInventoryStock);

  const lowStockItems = inventory.filter((i) => i.quantity <= i.minStock);

  return (
    <div className="space-y-4 text-white">
      {lowStockItems.length > 0 && (
        <div className="flex items-start gap-2 rounded-lg bg-[#f59e0b]/15 p-3 text-xs text-[#fde68a]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#fbbf24]" />
          <div>
            <p className="font-bold">
              Low-Stock Alert ({lowStockItems.length}{' '}
              {lowStockItems.length === 1 ? 'item' : 'items'})
            </p>
            <p className="mt-0.5">
              {lowStockItems.map((i) => `${i.partName} (${i.quantity} left)`).join(' · ')}
            </p>
          </div>
        </div>
      )}

      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white uppercase">
            <Package className="h-4 w-4 text-[#f97316]" />
            <span>Spare Parts &amp; Tyres Inventory</span>
          </h2>
          <span className="font-mono text-xs text-[#9ca3af]">Transparent Stock</span>
        </div>

        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {inventory.map((item) => {
            const isLow = item.quantity <= item.minStock;
            return (
              <div
                key={item.id}
                className={`px-4 py-3 text-xs ${isLow ? 'bg-[#f59e0b]/5' : 'bg-[#101216]'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-white">{item.partName}</p>
                    <p className="font-mono text-xs text-[#9ca3af]">{item.partNumber}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Decrease stock for ${item.partName}`}
                      onClick={() => adjustInventoryStock(item.id, -1)}
                      disabled={item.quantity === 0}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#272b34] bg-[#15171c] text-white hover:border-[#f97316] disabled:opacity-35"
                      title="Decrease stock"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span
                      className={`min-w-[54px] text-center font-mono text-xs font-bold tabular-nums ${
                        item.quantity === 0
                          ? 'text-[#f87171]'
                          : isLow
                            ? 'text-[#fbbf24]'
                            : 'text-[#34d399]'
                      }`}
                    >
                      {item.quantity} {item.unit}
                    </span>
                    <button
                      type="button"
                      aria-label={`Restock ${item.partName} by 1`}
                      onClick={() => adjustInventoryStock(item.id, 1)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#272b34] bg-[#15171c] text-white hover:border-[#f97316]"
                      title="Restock +1"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#d4d4d8] tabular-nums">
                  <span>
                    Buy ₹{item.purchasePrice} · Sell ₹{item.sellingPrice}
                  </span>
                  <span>Min stock: {item.minStock}</span>
                </div>
                <p className="mt-1 truncate text-xs text-[#9ca3af]">
                  Fits: {item.compatibleVehicles.join(', ')}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
