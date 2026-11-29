import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme';

export function SignInScreen() {
  const {
    signInWithGoogle,
    continueScaffold,
    lastError,
    missing,
    configured,
    loading,
  } = useAuth();

  return (
    <View style={styles.root}>
      <Text style={styles.brand}>Ride</Text>
      <Text style={styles.headline}>Your drives, routes, and map.</Text>
      <Text style={styles.copy}>
        Sign in with Google to open your garage and start logging rides.
      </Text>

      <Pressable
        style={[styles.cta, (loading || !configured) && styles.ctaDisabled]}
        onPress={signInWithGoogle}
        disabled={loading || !configured}
      >
        <Text style={styles.ctaLabel}>Continue with Google</Text>
      </Pressable>

      {!configured ? (
        <>
          <Text style={styles.hint}>
            Secrets not set yet ({missing.join(', ')}). Use scaffold mode to
            explore Map, Keep?, Garage, and manual Start/End locally.
          </Text>
          <Pressable style={styles.secondary} onPress={continueScaffold}>
            <Text style={styles.secondaryLabel}>Continue in scaffold mode</Text>
          </Pressable>
        </>
      ) : null}
      {lastError ? <Text style={styles.error}>{lastError}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  brand: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -1,
  },
  headline: {
    marginTop: spacing.sm,
    fontSize: 22,
    color: colors.ink,
  },
  copy: {
    marginTop: spacing.md,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
    maxWidth: 320,
  },
  cta: {
    marginTop: spacing.xl,
    backgroundColor: colors.accent,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  ctaDisabled: { opacity: 0.45 },
  ctaLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondary: {
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  secondaryLabel: { color: colors.ink, fontWeight: '600' },
  hint: {
    marginTop: spacing.lg,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  error: {
    marginTop: spacing.md,
    color: colors.danger,
    fontSize: 14,
  },
});
