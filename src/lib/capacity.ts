/**
 * Open-model capacity from service demand, not from measured residence time.
 *
 * Treating observed latency as service time folds queueing delay back into
 * demand and makes "instance" look like a single serial server. The inputs
 * here are arrival rate λ, mean service demand S (queueing excluded),
 * instance count N, and effective service slots per instance k.
 */

export type CapacityInput = {
  arrivalRate: number;
  serviceDemandSeconds: number;
  instances: number;
  slotsPerInstance: number;
  targetUtilization: number;
};

export type CapacityResult = {
  offeredConcurrency: number;
  availableSlots: number;
  /** Offered concurrency / slots. Undefined when slots are zero. */
  utilization: number | null;
  requiredInstances: number | null;
  headroomSlots: number | null;
  saturated: boolean;
  invalidReason: string | null;
};

export function capacityFromDemand(input: CapacityInput): CapacityResult {
  const { arrivalRate, serviceDemandSeconds, instances, slotsPerInstance, targetUtilization } =
    input;

  if (
    !(arrivalRate > 0) ||
    !(serviceDemandSeconds > 0) ||
    !(instances >= 1) ||
    !(slotsPerInstance >= 1) ||
    !(targetUtilization > 0 && targetUtilization < 1)
  ) {
    return {
      offeredConcurrency: Number.NaN,
      availableSlots: Number.NaN,
      utilization: null,
      requiredInstances: null,
      headroomSlots: null,
      saturated: false,
      invalidReason: "Arrival rate, service demand, instances, slots, and target utilization must be positive; target utilization must be below 1.",
    };
  }

  const offeredConcurrency = arrivalRate * serviceDemandSeconds;
  const availableSlots = instances * slotsPerInstance;
  const utilization = offeredConcurrency / availableSlots;
  const requiredInstances = Math.ceil(
    offeredConcurrency / (targetUtilization * slotsPerInstance),
  );
  const headroomSlots = availableSlots - offeredConcurrency;

  return {
    offeredConcurrency,
    availableSlots,
    utilization,
    requiredInstances,
    headroomSlots,
    saturated: utilization >= 1,
    invalidReason: null,
  };
}

export function formatUtilization(rho: number | null) {
  if (rho === null || !Number.isFinite(rho)) return "—";
  return `${(rho * 100).toFixed(0)}%`;
}
