import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useDriveSession } from '../context/DriveSessionContext';
import { colors, spacing } from '../theme';

type MapMode = 'routes' | 'heatmap';

export function MapScreen() {
  const [mode, setMode] = useState<MapMode>('routes');
  const { keptDrives } = useDriveSession();
  const routes = keptDrives.filter((d) => d.savedAsRoute);

  return (
    <View style={styles.root}>
      <View style={styles.mapPlane}>
        <Text style={styles.mapLabel}>
          {mode === 'routes' ? 'Saved routes' : 'Travel heatmap'}
        </Text>
        <Text style={styles.mapHint}>
          {mode === 'routes'
            ? routes.length
              ? routes.map((r) => r.routeName ?? 'Unnamed route').join(' · ')
              : 'Keep a drive and save as route to see lines here.'
            : keptDrives.length
              ? `${keptDrives.length} kept drive path${keptDrives.length === 1 ? '' : 's'} (stub heatmap).`
              : 'Kept drives feed the heatmap. Discarded rides never appear.'}
        </Text>
      </View>

      <View style={styles.toggle}>
        <Pressable
          style={[styles.toggleBtn, mode === 'routes' && styles.toggleOn]}
          onPress={() => setMode('routes')}
        >
          <Text
            style={[styles.toggleText, mode === 'routes' && styles.toggleTextOn]}
          >
            Routes
          </Text>
        </Pressable>
        <Pressable
          style={[styles.toggleBtn, mode === 'heatmap' && styles.toggleOn]}
          onPress={() => setMode('heatmap')}
        >
          <Text
            style={[
              styles.toggleText,
              mode === 'heatmap' && styles.toggleTextOn,
            ]}
          >
            Heatmap
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  mapPlane: {
    flex: 1,
    backgroundColor: colors.mapTint,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  mapLabel: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.ink,
  },
  mapHint: {
    marginTop: spacing.sm,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  toggle: {
    flexDirection: 'row',
    margin: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 4,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  toggleOn: { backgroundColor: colors.accentSoft },
  toggleText: { color: colors.muted, fontWeight: '600' },
  toggleTextOn: { color: colors.accent },
});
