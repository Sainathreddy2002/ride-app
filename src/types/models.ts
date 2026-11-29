export type VehicleType =
  | 'car'
  | 'bike'
  | 'scooter'
  | 'truck'
  | 'bus'
  | 'van'
  | 'other';

export type MoodTag = 'highway' | 'scenic' | 'ghats' | 'city';

export type RoutePrivacy = 'private' | 'public';

export type Vehicle = {
  id: string;
  owner_id: string;
  name: string;
  type: VehicleType;
  plate: string | null;
  created_at: string;
  updated_at: string;
};

export type DriveStatus = 'recording' | 'pending_keep' | 'kept' | 'discarded';

export type Drive = {
  id: string;
  rider_id: string;
  vehicle_id: string | null;
  status: DriveStatus;
  started_at: string;
  ended_at: string | null;
  source: 'background' | 'manual';
  created_at: string;
};

export type Route = {
  id: string;
  owner_id: string;
  drive_id: string | null;
  name: string;
  mood: MoodTag;
  notes: string | null;
  privacy: RoutePrivacy;
  created_at: string;
};

export type PendingKeepDraft = {
  id: string;
  startedAt: string;
  endedAt: string;
  source: 'background' | 'manual';
  sampleCount: number;
};
