"use client";

import { useState } from "react";
import { ShoppingCart, Check, MapPin, BookmarkPlus } from "lucide-react";
import { useCartStore } from "../../store/cart.store";
import { useAuthStore } from "../../store/auth.store";
import toast from "react-hot-toast";
import { clsx } from "clsx";

interface Part {
  id: string;
  partNumber: string;
  manufacturer: string;
  description: string;
  listPrice: number | null;
  customerPrice: number | null;
  savings: number | null;
  stockAvailable: number;
  warehouseStock: Array<{ warehouse: string; qty: number; bin: string }>;
  unitOfMeasure: string;
}

export function PartRow({ part }: { part: Part }) {
  const addItem  = useCartStore((s) => s.addItem);
  const cartItem = useCartStore((s) => s.items.find((i) => i.partNumber === part.partNumber));
  const { isAuthenticated } = useAuthStore();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [showStock, setShowStock] = useState(false);

  const price = part.customerPrice ?? part.listPrice ?? 0;
  const inStock = part.stockAvailable > 0;

  function handleAddToCart() {
    addItem({
      partId:      part.id,
      partNumber:  part.partNumber,
      description: part.description,
      quantity:    qty,
      unitPrice:   price,
      listPrice:   part.listPrice ?? price,
    });
    setAdded(true);
    toast.success(`${part.partNumber} added to cart`);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className={clsx(
      "group grid md:grid-cols-[2fr_3fr_1fr_1fr_1fr_1fr] gap-3 items-center",
      "px-4 py-3 rounded bg-white border border-steel-100",
      "hover:border-brand-200 hover:shadow-card transition-all",
    )}>
      {/* Part number */}
      <div>
        <span className="font-mono text-sm font-semibold text-steel-900 tracking-wide">
          {part.partNumber}
        </span>
        {part.manufacturer && (
          <p className="text-xs text-steel-400 mt-0.5">{part.manufacturer}</p>
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-steel-700 line-clamp-2">{part.description}</p>

      {/* List price */}
      <div className="text-right">
        {part.listPrice != null ? (
          <span className={clsx(
            "text-sm",
            part.customerPrice ? "line-through text-steel-400" : "text-steel-700 font-medium"
          )}>
            ${part.listPrice.toFixed(2)}
          </span>
        ) : (
          <span className="text-xs text-steel-400">—</span>
        )}
      </div>

      {/* Customer price */}
      <div className="text-right">
        {part.customerPrice != null ? (
          <div>
            <span className="text-sm font-semibold text-brand-600">
              ${part.customerPrice.toFixed(2)}
            </span>
            {part.savings && part.savings > 0 && (
              <p className="text-xs text-success">
                Save ${part.savings.toFixed(2)}
              </p>
            )}
          </div>
        ) : isAuthenticated ? (
          <span className="text-xs text-steel-400">List</span>
        ) : (
          <span className="text-xs text-steel-400 italic">Log in</span>
        )}
      </div>

      {/* Stock */}
      <div className="text-center">
        <button
          onClick={() => setShowStock((s) => !s)}
          className={clsx(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium transition-colors",
            inStock
              ? "bg-green-50 text-success hover:bg-green-100"
              : "bg-red-50 text-danger"
          )}
        >
          {inStock ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              {part.stockAvailable}
            </>
          ) : (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-danger" />
              Out
            </>
          )}
        </button>

        {/* Warehouse breakdown popover */}
        {showStock && part.warehouseStock?.length > 0 && (
          <div className="absolute z-10 mt-1 bg-white border border-steel-100 rounded-lg shadow-lg p-3 text-left min-w-[200px]">
            <p className="text-xs font-semibold text-steel-500 mb-2 uppercase tracking-wide">
              Warehouse stock
            </p>
            {part.warehouseStock.map((ws, i) => (
              <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-steel-50 last:border-0">
                <span className="flex items-center gap-1 text-steel-600">
                  <MapPin className="w-3 h-3" /> {ws.warehouse}
                  {ws.bin && <span className="text-steel-400">· {ws.bin}</span>}
                </span>
                <span className="font-medium text-steel-900">{ws.qty}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add to cart */}
      <div className="flex items-center justify-center gap-1.5">
        <input
          type="number"
          min={1}
          value={qty}
          onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
          className="w-12 text-center text-sm border border-steel-200 rounded py-1 focus:outline-none focus:ring-1 focus:ring-brand-400"
        />
        <button
          onClick={handleAddToCart}
          disabled={!inStock}
          className={clsx(
            "p-1.5 rounded transition-all",
            added
              ? "bg-success text-white"
              : inStock
              ? "bg-brand-600 text-white hover:bg-brand-700"
              : "bg-steel-100 text-steel-300 cursor-not-allowed"
          )}
          title={inStock ? "Add to cart" : "Out of stock"}
        >
          {added ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
