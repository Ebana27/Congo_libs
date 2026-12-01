import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { colors, spacing } from '../../src/constants/themes';
import { postCall } from '../../src/services/api/congolibsAPI';
import { useToast } from '../../src/components/shared/ToastProvider';

export default function ResetPassword() {
  const showToast = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());

  const handleReset = async () => {
    setSubmitted(true);
    if (!validEmail) return;
    setLoading(true);
    try {
      await postCall('/users/auth/password/reset/', { email: email.trim() });
      showToast('Si cette adresse est enregistrée, un lien de réinitialisation sera envoyé par e-mail.');
    } catch (e) {
      showToast(e.message || 'Une erreur est survenue.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Button mode="text" icon="arrow-left" onPress={() => router.back()} style={styles.back}>Retour</Button>
        <Text variant="headlineMedium" style={styles.title}>Mot de passe oublié ?</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>Indiquez votre adresse e-mail et recevez un lien pour réinitialiser votre mot de passe.</Text>
        <View style={styles.card}>
          <TextInput label="Adresse e-mail" mode="outlined" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" returnKeyType="send" onSubmitEditing={handleReset} error={submitted && !validEmail} left={<TextInput.Icon icon="email-outline" />} />
          <HelperText type="error" visible={submitted && !validEmail}>Saisissez une adresse e-mail valide.</HelperText>
          <Button mode="contained" onPress={handleReset} loading={loading} disabled={loading} style={styles.primaryButton} contentStyle={styles.buttonContent}>Envoyer le lien</Button>
          <Link href="/auth/reset-confirm" asChild><Button mode="text" style={styles.confirmLink}>J’ai reçu le lien de réinitialisation</Button></Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingTop: 44, paddingBottom: spacing.xl, justifyContent: 'center' },
  back: { alignSelf: 'flex-start', marginLeft: -12, marginBottom: spacing.lg },
  title: { color: colors.text, marginBottom: spacing.sm },
  subtitle: { color: colors.textSecondary, marginBottom: spacing.lg, lineHeight: 24 },
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: spacing.lg, elevation: 2 },
  primaryButton: { borderRadius: 14, marginTop: spacing.md },
  confirmLink: { marginTop: spacing.sm },
  buttonContent: { minHeight: 50 },
});
