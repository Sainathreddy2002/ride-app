import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme';

export function AccountScreen() {
  const { user, signOut, configured, missing } = useAuth();

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Account</Text>
      <Text style={styles.copy}>
        {user?.email ?? user?.id ?? 'Signed in (local / pending profile)'}
      </Text>
      <Text style={styles.meta}>
        Auth backend: {configured ? 'Supabase + Google ready' : 'secrets missing'}
      </Text>
      {!configured ? (
        <Text style={styles.hint}>Need: {missing.join(', ')}</Text>
      ) : null}

      <Pressable style={styles.btn} onPress={signOut}>
        <Text style={styles.btnLabel}>Sign out</Text>
      </Pressable>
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
  copy: { marginTop: spacing.md, color: colors.ink, fontSize: 16 },
  meta: { marginTop: spacing.sm, color: colors.muted },
  hint: { marginTop: spacing.sm, color: colors.muted, fontSize: 13 },
  btn: {
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnLabel: { color: colors.ink, fontWeight: '600' },
});
