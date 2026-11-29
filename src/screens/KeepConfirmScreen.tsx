import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useDriveSession } from '../context/DriveSessionContext';
import { useGarage } from '../context/GarageContext';
import type { MoodTag } from '../types/models';
import { colors, spacing } from '../theme';

const MOODS: MoodTag[] = ['highway', 'scenic', 'ghats', 'city'];

export function KeepConfirmScreen() {
  const { pendingKeep, keepDrive, discardDrive } = useDriveSession();
  const { vehicles, mostRecentVehicleId } = useGarage();

  const defaultVehicleId = useMemo(() => {
    if (vehicles.length === 1) return vehicles[0].id;
    return mostRecentVehicleId;
  }, [vehicles, mostRecentVehicleId]);

  const [vehicleId, setVehicleId] = useState<string | null>(defaultVehicleId);
  const [saveAsRoute, setSaveAsRoute] = useState(false);
  const [routeName, setRouteName] = useState('');
  const [mood, setMood] = useState<MoodTag>('city');
  const [notes, setNotes] = useState('');

  if (!pendingKeep) {
    return (
      <View style={styles.emptyRoot}>
        <Text style={styles.title}>Keep?</Text>
        <Text style={styles.copy}>
          When a ride ends (detected or manual), confirmation lands here. Nothing
          pending right now.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Keep this ride?</Text>
      <Text style={styles.copy}>
        {pendingKeep.source === 'background' ? 'Background detect' : 'Manual'} ·{' '}
        {new Date(pendingKeep.startedAt).toLocaleTimeString()} →{' '}
        {new Date(pendingKeep.endedAt).toLocaleTimeString()}
      </Text>

      <Text style={styles.label}>Vehicle</Text>
      <Pressable
        style={[styles.chip, vehicleId === null && styles.chipOn]}
        onPress={() => setVehicleId(null)}
      >
        <Text style={styles.chipText}>Unset (borrowed)</Text>
      </Pressable>
      {vehicles.map((v) => (
        <Pressable
          key={v.id}
          style={[styles.chip, vehicleId === v.id && styles.chipOn]}
          onPress={() => setVehicleId(v.id)}
        >
          <Text style={styles.chipText}>
            {v.name} · {v.type}
          </Text>
        </Pressable>
      ))}

      <View style={styles.switchRow}>
        <Text style={styles.labelInline}>Also save as a route</Text>
        <Switch value={saveAsRoute} onValueChange={setSaveAsRoute} />
      </View>

      {saveAsRoute ? (
        <View style={styles.routeBlock}>
          <TextInput
            style={styles.input}
            placeholder="Route name"
            placeholderTextColor={colors.muted}
            value={routeName}
            onChangeText={setRouteName}
          />
          <View style={styles.moodRow}>
            {MOODS.map((m) => (
              <Pressable
                key={m}
                style={[styles.mood, mood === m && styles.moodOn]}
                onPress={() => setMood(m)}
              >
                <Text style={styles.moodText}>{m}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={[styles.input, styles.notes]}
            placeholder="Notes (optional)"
            placeholderTextColor={colors.muted}
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>
      ) : null}

      <Pressable
        style={styles.keepBtn}
        onPress={() =>
          keepDrive({
            vehicleId,
            saveAsRoute,
            routeName: routeName.trim() || 'Untitled route',
            mood,
            notes: notes.trim() || undefined,
          })
        }
      >
        <Text style={styles.keepLabel}>Keep</Text>
      </Pressable>
      <Pressable style={styles.discardBtn} onPress={discardDrive}>
        <Text style={styles.discardLabel}>Discard</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  emptyRoot: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  title: { fontSize: 28, fontWeight: '700', color: colors.ink },
  copy: { marginTop: spacing.sm, color: colors.muted, marginBottom: spacing.lg },
  label: {
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  labelInline: { fontWeight: '600', color: colors.ink },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  chipOn: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  chipText: { color: colors.ink, fontWeight: '500' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  routeBlock: { gap: spacing.sm, marginBottom: spacing.md },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: colors.ink,
  },
  notes: { minHeight: 80, textAlignVertical: 'top' },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  mood: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.surface,
  },
  moodOn: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  moodText: { color: colors.ink, textTransform: 'capitalize' },
  keepBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  keepLabel: { color: '#fff', fontWeight: '700', fontSize: 16 },
  discardBtn: {
    marginTop: spacing.sm,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  discardLabel: { color: colors.danger, fontWeight: '600', fontSize: 16 },
});
