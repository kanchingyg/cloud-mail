/** Tiny typed probe so flaregate `tsc` has a project surface in this JS Workers app. */
export function add(a: number, b: number): number {
  return a + b;
}

export const probeSum: number = add(1, 2);
