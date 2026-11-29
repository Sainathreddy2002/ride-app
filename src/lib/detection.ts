/**
 * Stub background ride detection (R5).
 * Real implementation will use significant-location / motion / speed heuristics.
 * Detection is gated until ≥1 vehicle exists and location permission is granted (R2).
 */

export type DetectionState =
  | 'disabled'
  | 'idle'
  | 'candidate_active'
  | 'pending_keep';

export type DetectionGate = {
  hasVehicle: boolean;
  locationGranted: boolean;
};

let state: DetectionState = 'disabled';
let listeners = new Set<(next: DetectionState) => void>();

export function getDetectionState(): DetectionState {
  return state;
}

export function subscribeDetection(listener: (next: DetectionState) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setState(next: DetectionState) {
  state = next;
  listeners.forEach((l) => l(next));
}

export function refreshDetectionGate(gate: DetectionGate) {
  if (!gate.hasVehicle || !gate.locationGranted) {
    setState('disabled');
    return;
  }
  if (state === 'disabled') {
    setState('idle');
  }
}

/** Simulate OS detecting a likely ride start while app is backgrounded. */
export function stubDetectRideStart() {
  if (state !== 'idle') return false;
  setState('candidate_active');
  return true;
}

/** Simulate OS detecting a likely ride end → Keep? flow. */
export function stubDetectRideEnd() {
  if (state !== 'candidate_active') return false;
  setState('pending_keep');
  return true;
}

export function markKeepResolved() {
  if (state === 'pending_keep' || state === 'candidate_active') {
    setState('idle');
  }
}

export function markManualRecording(active: boolean) {
  if (getDetectionState() === 'disabled') return;
  setState(active ? 'candidate_active' : 'pending_keep');
}
