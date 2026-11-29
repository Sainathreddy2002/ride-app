import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Vehicle, VehicleType } from '../types/models';
import { useAuth } from './AuthContext';
import { refreshDetectionGate } from '../lib/detection';

type GarageContextValue = {
  vehicles: Vehicle[];
  locationGranted: boolean;
  setLocationGranted: (granted: boolean) => void;
  addVehicle: (input: { name: string; type: VehicleType; plate?: string }) => void;
  removeVehicle: (id: string) => void;
  mostRecentVehicleId: string | null;
  markVehicleUsed: (id: string | null) => void;
};

const GarageContext = createContext<GarageContextValue | null>(null);

export function GarageProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [locationGranted, setLocationGranted] = useState(false);
  const [mostRecentVehicleId, setMostRecentVehicleId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!user) {
      setVehicles([]);
      setMostRecentVehicleId(null);
      refreshDetectionGate({ hasVehicle: false, locationGranted: false });
      return;
    }
    refreshDetectionGate({
      hasVehicle: vehicles.length > 0,
      locationGranted,
    });
  }, [user, vehicles.length, locationGranted]);

  const addVehicle = useCallback(
    (input: { name: string; type: VehicleType; plate?: string }) => {
      if (!user) return;
      const now = new Date().toISOString();
      const vehicle: Vehicle = {
        id: `local-${Date.now()}`,
        owner_id: user.id,
        name: input.name.trim(),
        type: input.type,
        plate: input.plate?.trim() || null,
        created_at: now,
        updated_at: now,
      };
      setVehicles((prev) => [...prev, vehicle]);
      setMostRecentVehicleId((prev) => prev ?? vehicle.id);
    },
    [user],
  );

  const removeVehicle = useCallback((id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    setMostRecentVehicleId((prev) => (prev === id ? null : prev));
  }, []);

  const markVehicleUsed = useCallback((id: string | null) => {
    if (id) setMostRecentVehicleId(id);
  }, []);

  const value = useMemo(
    () => ({
      vehicles,
      locationGranted,
      setLocationGranted,
      addVehicle,
      removeVehicle,
      mostRecentVehicleId:
        mostRecentVehicleId ??
        (vehicles.length === 1 ? vehicles[0].id : mostRecentVehicleId),
      markVehicleUsed,
    }),
    [
      vehicles,
      locationGranted,
      addVehicle,
      removeVehicle,
      mostRecentVehicleId,
      markVehicleUsed,
    ],
  );

  return (
    <GarageContext.Provider value={value}>{children}</GarageContext.Provider>
  );
}

export function useGarage() {
  const ctx = useContext(GarageContext);
  if (!ctx) throw new Error('useGarage must be used within GarageProvider');
  return ctx;
}
