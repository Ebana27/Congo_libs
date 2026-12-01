import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { colors, spacing } from '../../src/constants/themes';
import { postCall } from '../../src/services/api/congolibsAPI';
import ErrorModal from '../../src/components/shared/ErrorModal';
import SuccessModal from '../../src/components/shared/SuccessModal';

export default function ResetPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());

  const handleReset = async () => {
    setSubmitted(true);
    if (!validEmail) return;
    setLoading(true);
    try {
      await postCall('/users/auth/password/reset/', { email: email.trim() });
      setSuccessMessage('Un lien de réinitialisation a été envoyé à votre adresse email.');
    } catch (e) {
      setErrorMessage(e.message || 'Une erreur est survenue.');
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
        </View>
      </ScrollView>
      <ErrorModal visible={!!errorMessage} message={errorMessage} onClose={() => setErrorMessage(null)} />
      <SuccessModal visible={!!successMessage} message={successMessage} onClose={() => { setSuccessMessage(null); setEmail(''); setSubmitted(false); }} />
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
  buttonContent: { minHeight: 50 },
});
