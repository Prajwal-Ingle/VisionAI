import { AlertTriangle, Minus, Package, Plus } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';

export function InventoryPanel() {
  const inventory = useAutoPilotStore((s) => s.inventory);
  const adjustInventoryStock = useAutoPilotStore((s) => s.adjustInventoryStock);

  const lowStockItems = inventory.filter((i) => i.quantity <= i.minStock);

  return (
    <div className="space-y-4">
      {lowStockItems.length > 0 && (
        <div className="flex items-start gap-2 rounded-md border border-[#fcd34d] bg-[#fffbeb] p-3 text-xs text-[#78350f]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309]" />
          <div>
            <p className="font-semibold">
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
          <h2 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#15181c] uppercase">
            <Package className="h-4 w-4 text-[#b45309]" />
            <span>Workshop Spare Parts Inventory</span>
          </h2>
          <span className="text-xs text-[#555d69]">Demo Stock Sync</span>
        </div>

        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-white">
          {inventory.map((item) => {
            const isLow = item.quantity <= item.minStock;
            return (
              <div
                key={item.id}
                className={`p-3 text-xs ${isLow ? 'bg-[#fffbeb]/70' : 'bg-white'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#15181c]">{item.partName}</p>
                    <p className="font-mono text-xs text-[#555d69]">{item.partNumber}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustInventoryStock(item.id, -1)}
                      disabled={item.quantity === 0}
                      className="rounded border border-[#b8b3a6] bg-[#f7f6f2] p-1 text-[#15181c] hover:border-[#15181c] disabled:opacity-35"
                      title="Decrease stock"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span
                      className={`min-w-[54px] text-center font-mono text-xs font-bold tabular-nums ${
                        item.quantity === 0
                          ? 'text-[#b91c1c]'
                          : isLow
                            ? 'text-[#b45309]'
                            : 'text-[#047857]'
                      }`}
                    >
                      {item.quantity} {item.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustInventoryStock(item.id, 1)}
                      className="rounded border border-[#b8b3a6] bg-[#f7f6f2] p-1 text-[#15181c] hover:border-[#15181c]"
                      title="Restock +1"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#3d434d] tabular-nums">
                  <span>
                    Buy ₹{item.purchasePrice} · Sell ₹{item.sellingPrice}
                  </span>
                  <span>Min stock: {item.minStock}</span>
                </div>
                <p className="mt-1 truncate text-xs text-[#555d69]">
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
