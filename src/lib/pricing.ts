import type { SceneObject } from "@/types/scene";

export type PriceLineItem = {
  id: string;
  label: string;
  amount: number;
  kind: "product" | "component";
};

/**
 * Pricing is independent from rendering.
 * Root groups count as products; children as component add-ons.
 */
export function buildPriceQuote(objects: SceneObject[]): {
  lines: PriceLineItem[];
  total: number;
} {
  const roots = objects.filter((object) => object.parentId === null);
  const lines: PriceLineItem[] = [];

  for (const root of roots) {
    lines.push({
      id: root.id,
      label: root.name,
      amount: root.price,
      kind: "product",
    });

    const children = objects.filter((object) => object.parentId === root.id);
    for (const child of children) {
      if (child.price <= 0) {
        continue;
      }

      lines.push({
        id: child.id,
        label: `  ${child.name}`,
        amount: child.price,
        kind: "component",
      });
    }
  }

  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  return { lines, total };
}

export function estimateScenePrice(objects: SceneObject[]): number {
  return objects.reduce((total, object) => total + object.price, 0);
}
