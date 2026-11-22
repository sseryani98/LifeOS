import type { HealthEvaluation } from "../../../../srv/modules/tracker/types.js";

/** The two fields no node's health may be computed from. */
const FORBIDDEN_FIELDS = new Set(["status", "status_code"]);

/**
 * Wraps a sprint or story row so reading its status throws, which turns a
 * computation that consulted the status into a failure rather than a pass.
 * @param row The row to guard.
 * @returns The guarded row.
 */
export const trapStatusReads = <T extends object>(row: T): T => {
  return new Proxy(row, {
    get: (target, property, receiver) => {
      if (typeof property === "string" && FORBIDDEN_FIELDS.has(property)) {
        throw new Error(`Health read "${property}" off a sprint or story row`);
      }
      return Reflect.get(target, property, receiver) as unknown;
    },
  });
};

/** A reason line without its prose, for asserting the walk's shape. */
export interface ReasonLineKey {
  depth: number;
  signal: string;
  band: string;
  targetKind: string;
  target: string;
}

/**
 * Reduces the walk to its shape, in order.
 * @param evaluation The engine's answer.
 * @returns One key per reason line.
 */
export const reasonKeysOf = (evaluation: HealthEvaluation): ReasonLineKey[] => {
  return evaluation.reasons.map(line => ({
    depth: line.depth,
    signal: line.signal,
    band: line.band,
    targetKind: line.targetKind,
    target: line.target,
  }));
};

/**
 * Reads the details of every line one signal produced, in walk order.
 * @param evaluation The engine's answer.
 * @param signal The signal wanted.
 * @returns The lines' details.
 */
export const reasonDetailsOf = (
  evaluation: HealthEvaluation,
  signal: string,
): string[] => {
  return evaluation.reasons
    .filter(line => line.signal === signal)
    .map(line => line.detail);
};
