import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useDriveSession } from '../context/DriveSessionContext';
import { useGarage } from '../context/GarageContext';
import { colors, spacing } from '../theme';

export function DrivesScreen() {
  const {
    detectionState,
    isRecording,
    pendingKeep,
    keptDrives,
    startManualDrive,
    endManualDrive,
    simulateBackgroundRide,
  } = useDriveSession();
  const { vehicles, locationGranted } = useGarage();
  const canDetect = vehicles.length > 0 && locationGranted;

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Drives</Text>
      <Text style={styles.sub}>
        Detection: {detectionState}
        {!canDetect ? ' (needs vehicle + location)' : ''}
      </Text>

      {pendingKeep ? (
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Keep? waiting</Text>
          <Text style={styles.bannerCopy}>
            Open the Keep tab to confirm or discard this ride.
          </Text>
        </View>
      ) : null}

      <View style={styles.row}>
        {isRecording ? (
          <Pressable style={styles.dangerBtn} onPress={endManualDrive}>
            <Text style={styles.dangerLabel}>End drive</Text>
          </Pressable>
        ) : (
          <Pressable
            style={[styles.primaryBtn, !canDetect && styles.disabled]}
            onPress={startManualDrive}
            disabled={!canDetect}
          >
            <Text style={styles.primaryLabel}>Start drive</Text>
          </Pressable>
        )}
        <Pressable
          style={[styles.secondaryBtn, !canDetect && styles.disabled]}
          onPress={simulateBackgroundRide}
          disabled={!canDetect || isRecording}
        >
          <Text style={styles.secondaryLabel}>Stub background ride</Text>
        </Pressable>
      </View>

      <Text style={styles.section}>Kept history</Text>
      {keptDrives.length === 0 ? (
        <Text style={styles.empty}>No kept drives yet.</Text>
      ) : (
        keptDrives.map((d) => (
          <View key={d.id} style={styles.item}>
            <Text style={styles.itemTitle}>{d.id}</Text>
            <Text style={styles.itemMeta}>
              {d.vehicleId ? `Vehicle ${d.vehicleId}` : 'Vehicle unset'}
              {d.savedAsRoute ? ` · Route “${d.routeName}” (${d.mood})` : ''}
            </Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.lg,
  },
  title: { fontSize: 28, fontWeight: '700', color: colors.ink },
  sub: { marginTop: spacing.xs, color: colors.muted, marginBottom: spacing.lg },
  banner: {
    backgroundColor: colors.accentSoft,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.md,
  },
  bannerTitle: { fontWeight: '700', color: colors.accent },
  bannerCopy: { marginTop: 4, color: colors.ink },
  row: { gap: spacing.sm, marginBottom: spacing.lg },
  primaryBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryLabel: { color: '#fff', fontWeight: '600', fontSize: 16 },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryLabel: { color: colors.ink, fontWeight: '600' },
  dangerBtn: {
    backgroundColor: colors.danger,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  dangerLabel: { color: '#fff', fontWeight: '600', fontSize: 16 },
  disabled: { opacity: 0.4 },
  section: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  empty: { color: colors.muted },
  item: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  itemTitle: { color: colors.ink, fontWeight: '600' },
  itemMeta: { color: colors.muted, marginTop: 2, fontSize: 13 },
});
