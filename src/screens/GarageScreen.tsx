import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
} from 'react-native';
import * as Location from 'expo-location';
import { useGarage } from '../context/GarageContext';
import type { VehicleType } from '../types/models';
import { colors, spacing } from '../theme';

const TYPES: VehicleType[] = [
  'car',
  'bike',
  'scooter',
  'truck',
  'bus',
  'van',
  'other',
];

export function GarageScreen() {
  const {
    vehicles,
    addVehicle,
    removeVehicle,
    locationGranted,
    setLocationGranted,
  } = useGarage();
  const [name, setName] = useState('');
  const [type, setType] = useState<VehicleType>('car');
  const [plate, setPlate] = useState('');
  const [permError, setPermError] = useState<string | null>(null);

  const requestLocation = async () => {
    setPermError(null);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setPermError('Location permission is required for background detection.');
      setLocationGranted(false);
      return;
    }
    // Background permission is requested when wiring real detection; stub grants on FG.
    setLocationGranted(true);
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Garage</Text>
      <Text style={styles.sub}>
        Add at least one vehicle, then grant location so pocket detection can
        turn on.
      </Text>

      <View style={styles.perm}>
        <Text style={styles.permText}>
          Location: {locationGranted ? 'granted' : 'needed'}
        </Text>
        {!locationGranted ? (
          <Pressable style={styles.secondaryBtn} onPress={requestLocation}>
            <Text style={styles.secondaryLabel}>Grant location</Text>
          </Pressable>
        ) : null}
        {permError ? <Text style={styles.error}>{permError}</Text> : null}
      </View>

      {vehicles.map((v) => (
        <View key={v.id} style={styles.item}>
          <View style={{ flex: 1 }}>
            <Text style={styles.itemTitle}>
              {v.name} · {v.type}
            </Text>
            {v.plate ? <Text style={styles.itemMeta}>{v.plate}</Text> : null}
          </View>
          <Pressable onPress={() => removeVehicle(v.id)}>
            <Text style={styles.remove}>Remove</Text>
          </Pressable>
        </View>
      ))}

      <Text style={styles.label}>Add vehicle</Text>
      <TextInput
        style={styles.input}
        placeholder="Name"
        placeholderTextColor={colors.muted}
        value={name}
        onChangeText={setName}
      />
      <View style={styles.moodRow}>
        {TYPES.map((t) => (
          <Pressable
            key={t}
            style={[styles.mood, type === t && styles.moodOn]}
            onPress={() => setType(t)}
          >
            <Text style={styles.moodText}>{t}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        style={styles.input}
        placeholder="Plate (optional)"
        placeholderTextColor={colors.muted}
        value={plate}
        onChangeText={setPlate}
        autoCapitalize="characters"
      />
      <Pressable
        style={[styles.primaryBtn, !name.trim() && styles.disabled]}
        disabled={!name.trim()}
        onPress={() => {
          addVehicle({ name, type, plate });
          setName('');
          setPlate('');
        }}
      >
        <Text style={styles.primaryLabel}>Add to garage</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { fontSize: 28, fontWeight: '700', color: colors.ink },
  sub: { marginTop: spacing.sm, color: colors.muted, marginBottom: spacing.lg },
  perm: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  permText: { color: colors.ink, fontWeight: '600' },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  itemTitle: { color: colors.ink, fontWeight: '600' },
  itemMeta: { color: colors.muted, marginTop: 2 },
  remove: { color: colors.danger, fontWeight: '600' },
  label: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    fontWeight: '700',
    color: colors.ink,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  mood: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.surface,
  },
  moodOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  moodText: { color: colors.ink, textTransform: 'capitalize' },
  primaryBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  primaryLabel: { color: '#fff', fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  secondaryLabel: { color: colors.ink, fontWeight: '600' },
  disabled: { opacity: 0.4 },
  error: { color: colors.danger, fontSize: 13 },
});
