import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { MoodTag, PendingKeepDraft } from '../types/models';
import {
  getDetectionState,
  markKeepResolved,
  markManualRecording,
  stubDetectRideEnd,
  stubDetectRideStart,
  subscribeDetection,
  type DetectionState,
} from '../lib/detection';
import { useGarage } from './GarageContext';

type KeptDriveSummary = {
  id: string;
  vehicleId: string | null;
  savedAsRoute: boolean;
  routeName?: string;
  mood?: MoodTag;
};

type DriveSessionValue = {
  detectionState: DetectionState;
  isRecording: boolean;
  pendingKeep: PendingKeepDraft | null;
  keptDrives: KeptDriveSummary[];
  startManualDrive: () => void;
  endManualDrive: () => void;
  simulateBackgroundRide: () => void;
  keepDrive: (input: {
    vehicleId: string | null;
    saveAsRoute: boolean;
    routeName?: string;
    mood?: MoodTag;
    notes?: string;
  }) => void;
  discardDrive: () => void;
};

const DriveSessionContext = createContext<DriveSessionValue | null>(null);

export function DriveSessionProvider({ children }: { children: ReactNode }) {
  const { markVehicleUsed } = useGarage();
  const [detectionState, setDetectionState] = useState<DetectionState>(
    getDetectionState(),
  );
  const [recordingStartedAt, setRecordingStartedAt] = useState<string | null>(
    null,
  );
  const [pendingKeep, setPendingKeep] = useState<PendingKeepDraft | null>(null);
  const [keptDrives, setKeptDrives] = useState<KeptDriveSummary[]>([]);
  const [manualSource, setManualSource] = useState(false);

  useEffect(() => subscribeDetection(setDetectionState), []);

  useEffect(() => {
    if (detectionState === 'candidate_active' && !recordingStartedAt) {
      setRecordingStartedAt(new Date().toISOString());
    }
    if (detectionState === 'pending_keep' && recordingStartedAt && !pendingKeep) {
      setPendingKeep({
        id: `draft-${Date.now()}`,
        startedAt: recordingStartedAt,
        endedAt: new Date().toISOString(),
        source: manualSource ? 'manual' : 'background',
        sampleCount: 12,
      });
      setRecordingStartedAt(null);
      setManualSource(false);
    }
  }, [detectionState, recordingStartedAt, pendingKeep, manualSource]);

  const startManualDrive = useCallback(() => {
    setManualSource(true);
    setRecordingStartedAt(new Date().toISOString());
    markManualRecording(true);
  }, []);

  const endManualDrive = useCallback(() => {
    markManualRecording(false);
  }, []);

  const simulateBackgroundRide = useCallback(() => {
    setManualSource(false);
    stubDetectRideStart();
    // End shortly after so Keep? can be exercised in-app without waiting on OS.
    setTimeout(() => {
      stubDetectRideEnd();
    }, 800);
  }, []);

  const clearPending = useCallback(() => {
    setPendingKeep(null);
    markKeepResolved();
  }, []);

  const keepDrive = useCallback(
    (input: {
      vehicleId: string | null;
      saveAsRoute: boolean;
      routeName?: string;
      mood?: MoodTag;
      notes?: string;
    }) => {
      if (!pendingKeep) return;
      markVehicleUsed(input.vehicleId);
      setKeptDrives((prev) => [
        {
          id: pendingKeep.id,
          vehicleId: input.vehicleId,
          savedAsRoute: input.saveAsRoute,
          routeName: input.routeName,
          mood: input.mood,
        },
        ...prev,
      ]);
      clearPending();
    },
    [pendingKeep, markVehicleUsed, clearPending],
  );

  const discardDrive = useCallback(() => {
    clearPending();
  }, [clearPending]);

  const value = useMemo(
    () => ({
      detectionState,
      isRecording: detectionState === 'candidate_active',
      pendingKeep,
      keptDrives,
      startManualDrive,
      endManualDrive,
      simulateBackgroundRide,
      keepDrive,
      discardDrive,
    }),
    [
      detectionState,
      pendingKeep,
      keptDrives,
      startManualDrive,
      endManualDrive,
      simulateBackgroundRide,
      keepDrive,
      discardDrive,
    ],
  );

  return (
    <DriveSessionContext.Provider value={value}>
      {children}
    </DriveSessionContext.Provider>
  );
}

export function useDriveSession() {
  const ctx = useContext(DriveSessionContext);
  if (!ctx) {
    throw new Error('useDriveSession must be used within DriveSessionProvider');
  }
  return ctx;
}
