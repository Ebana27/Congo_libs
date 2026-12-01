import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Appbar, Button, HelperText, Text, TextInput } from 'react-native-paper';
import { colors, spacing } from '../../src/constants/themes';
import { resendVerificationEmail, verifyEmail } from '../../src/services/api/extendedAPI';
import { useToast } from '../../src/components/shared/ToastProvider';

const paramText = (value) => (Array.isArray(value) ? value[0] : value || '');

export default function VerifyEmailScreen() {
  const params = useLocalSearchParams();
  const showToast = useToast();
  const [email, setEmail] = useState(paramText(params.email));
  const [key, setKey] = useState(paramText(params.key));
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());

  const handleVerify = async () => {
    setSubmitted(true);
    if (!key.trim()) return;
    setLoading(true);
    try {
      await verifyEmail(key.trim());
      showToast('Adresse e-mail vérifiée. Vous pouvez vous connecter.');
      router.replace('/auth/login');
    } catch (error) {
      showToast(error?.message || 'La vérification de l’adresse e-mail a échoué.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setSubmitted(true);
    if (!validEmail) return;
    setLoading(true);
    try {
      await resendVerificationEmail(email.trim());
      showToast('Si cette adresse attend une vérification, un nouvel e-mail sera envoyé.');
    } catch (error) {
      showToast(error?.message || 'Impossible de renvoyer l’e-mail.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Appbar.Header style={styles.bar}>
        <Appbar.BackAction onPress={() => router.back()} accessibilityLabel="Retour" />
        <Appbar.Content title="Vérifier l’e-mail" />
      </Appbar.Header>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="bodyMedium" style={styles.subtitle}>Saisissez la clé reçue dans votre e-mail. Si vous ne l’avez pas reçu, demandez un nouvel envoi.</Text>
        <View style={styles.card}>
          <TextInput label="Clé de confirmation" mode="outlined" value={key} onChangeText={setKey} autoCapitalize="none" autoCorrect={false} error={submitted && !key.trim()} />
          <HelperText type="error" visible={submitted && !key.trim()}>Saisissez la clé reçue par e-mail.</HelperText>
          <Button mode="contained" onPress={handleVerify} loading={loading} disabled={loading} style={styles.button} contentStyle={styles.buttonContent}>Confirmer mon adresse</Button>
          <TextInput label="Adresse e-mail" mode="outlined" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" error={submitted && !validEmail} style={styles.email} />
          <HelperText type="error" visible={submitted && !validEmail}>Saisissez une adresse e-mail valide.</HelperText>
          <Button mode="outlined" onPress={handleResend} loading={loading} disabled={loading} style={styles.button} contentStyle={styles.buttonContent}>Renvoyer l’e-mail</Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  bar: { backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  subtitle: { color: colors.textSecondary, lineHeight: 23 },
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: spacing.lg, elevation: 2 },
  email: { marginTop: spacing.lg },
  button: { marginTop: spacing.sm, borderRadius: 14 },
  buttonContent: { minHeight: 48 },
});
