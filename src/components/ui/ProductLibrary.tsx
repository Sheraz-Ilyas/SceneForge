"use client";

import { useMemo, useState } from "react";

import { getProductsForRoom, PRODUCT_LIBRARY } from "@/lib/createWorkstation";
import { useSceneStore } from "@/store/sceneStore";

/** Product library filtered by the active room type. */
export function ProductLibrary() {
  const addProduct = useSceneStore((state) => state.addProduct);
  const roomType = useSceneStore((state) => state.room.type);
  const roomName = useSceneStore((state) => state.room.name);
  const [showAll, setShowAll] = useState(false);

  const products = useMemo(() => {
    if (showAll) {
      return [...PRODUCT_LIBRARY];
    }

    return getProductsForRoom(roomType);
  }, [roomType, showAll]);

  return (
    <section className="border-b border-slate-800">
      <header className="flex items-center justify-between gap-2 px-3 py-2">
        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Products
          </h2>
          <p className="text-[10px] text-slate-500">
            {showAll ? "All rooms" : `Suggested for ${roomName}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="rounded border border-slate-700 px-2 py-1 text-[10px] text-slate-300 hover:border-slate-500"
        >
          {showAll ? "Room only" : "Show all"}
        </button>
      </header>
      <div className="grid max-h-56 grid-cols-2 gap-1.5 overflow-y-auto px-3 pb-3">
        {products.map((product) => (
          <button
            key={product.kind}
            type="button"
            title={product.description}
            onClick={() => addProduct(product.kind)}
            className="rounded border border-slate-700 bg-slate-950 px-2 py-2 text-left text-xs text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
          >
            <span className="block font-medium">Add {product.label}</span>
            <span className="mt-0.5 block text-[10px] text-slate-500">
              {product.description}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
