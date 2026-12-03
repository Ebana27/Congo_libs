import { useState } from 'react';
import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Appbar, Button, HelperText, Text, TextInput } from 'react-native-paper';
import { colors, spacing } from '../../src/constants/themes';
import { postCall } from '../../src/services/api/congolibsAPI';
import { useToast } from '../../src/components/shared/ToastProvider';

export default function ChangePasswordScreen() {
  const showToast = useToast();
  const [password1, setPassword1] = useState('');
  const [password2, setPassword2] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    setSubmitted(true);
    if (!password1 || !password2 || password1 !== password2) return;
    setLoading(true);
    try {
      await postCall('/users/auth/password/change/', {
        new_password1: password1,
        new_password2: password2,
      });
      showToast('Mot de passe modifié avec succès.');
      router.back();
    } catch (error) {
      showToast(error?.message || 'Le changement de mot de passe a échoué.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Appbar.Header style={styles.bar}>
        <Appbar.BackAction onPress={() => router.back()} accessibilityLabel="Retour" />
        <Appbar.Content title="Changer le mot de passe" />
      </Appbar.Header>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="bodyMedium" style={styles.subtitle}>Choisissez un nouveau mot de passe et confirmez-le.</Text>
        <View style={styles.card}>
          <TextInput label="Nouveau mot de passe" mode="outlined" value={password1} onChangeText={setPassword1} maxLength={128} secureTextEntry autoComplete="new-password" textContentType="newPassword" error={submitted && !password1} />
          <HelperText type="error" visible={submitted && !password1}>Saisissez un nouveau mot de passe.</HelperText>
          <TextInput label="Confirmer le nouveau mot de passe" mode="outlined" value={password2} onChangeText={setPassword2} maxLength={128} secureTextEntry autoComplete="new-password" textContentType="newPassword" error={submitted && (!password2 || password1 !== password2)} />
          <HelperText type="error" visible={submitted && (!password2 || password1 !== password2)}>{password2 ? 'Les mots de passe ne correspondent pas.' : 'Confirmez le nouveau mot de passe.'}</HelperText>
          <Button mode="contained" onPress={handleSubmit} loading={loading} disabled={loading} style={styles.button} contentStyle={styles.buttonContent}>Enregistrer</Button>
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
  button: { marginTop: spacing.md, borderRadius: 14 },
  buttonContent: { minHeight: 50 },
});
