import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { router } from 'expo-router';
import { colors, spacing } from '../../src/constants/themes';

export default function SplashScreen() {
  useEffect(() => {
    const timer = setTimeout(() => router.replace('/(tabs)'), 900);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.orbitOne} />
      <View pointerEvents="none" style={styles.orbitTwo} />
      <View style={styles.center}>
        <View style={styles.mark}><MaterialCommunityIcons name="book-open-variant" size={43} color={colors.surface} /></View>
        <Text variant="titleLarge" style={styles.wordmark}>CONGOLIBS</Text>
        <Text variant="bodySmall" style={styles.tagline}>La connaissance nous rapproche.</Text>
      </View>
      <View style={styles.loading}><ActivityIndicator animating color={colors.primary} /><Text variant="bodySmall" style={styles.loadingText}>Ta bibliothèque s’ouvre…</Text></View>
      <Text variant="labelSmall" style={styles.footer}>LIRE · APPRENDRE · GRANDIR</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  orbitOne: { position: 'absolute', width: 320, height: 320, borderRadius: 160, borderWidth: 1, borderColor: colors.border, top: '14%', right: -190 },
  orbitTwo: { position: 'absolute', width: 240, height: 240, borderRadius: 120, borderWidth: 1, borderColor: colors.border, bottom: '12%', left: -160 },
  center: { alignItems: 'center', transform: [{ translateY: -20 }] },
  mark: { width: 90, height: 90, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg, elevation: 6 },
  wordmark: { color: colors.text, letterSpacing: 3 },
  tagline: { color: colors.textSecondary, marginTop: spacing.sm },
  loading: { position: 'absolute', bottom: '16%', alignItems: 'center' },
  loadingText: { color: colors.textSecondary, marginTop: spacing.sm },
  footer: { position: 'absolute', bottom: 35, color: colors.textSecondary, letterSpacing: 1.5 },
});
