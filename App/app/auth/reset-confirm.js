import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Appbar, Button, HelperText, Text, TextInput } from 'react-native-paper';
import { colors, spacing } from '../../src/constants/themes';
import { confirmPasswordReset } from '../../src/services/api/extendedAPI';
import { useToast } from '../../src/components/shared/ToastProvider';

const paramText = (value) => (Array.isArray(value) ? value[0] : value || '');

export default function ResetPasswordConfirmScreen() {
  const params = useLocalSearchParams();
  const showToast = useToast();
  const [uid, setUid] = useState(paramText(params.uid));
  const [token, setToken] = useState(paramText(params.token));
  const [password1, setPassword1] = useState('');
  const [password2, setPassword2] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    setSubmitted(true);
    if (!uid.trim() || !token.trim() || !password1 || !password2 || password1 !== password2) return;
    setLoading(true);
    try {
      await confirmPasswordReset({ uid: uid.trim(), token: token.trim(), new_password1: password1, new_password2: password2 });
      showToast('Mot de passe réinitialisé. Vous pouvez vous connecter.');
      router.replace('/auth/login');
    } catch (error) {
      showToast(error?.message || 'Le lien de réinitialisation est invalide ou expiré.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Appbar.Header style={styles.bar}>
        <Appbar.BackAction onPress={() => router.back()} accessibilityLabel="Retour" />
        <Appbar.Content title="Nouveau mot de passe" />
      </Appbar.Header>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="bodyMedium" style={styles.subtitle}>Renseignez les valeurs uid et token du lien reçu par e-mail, puis choisissez un nouveau mot de passe.</Text>
        <View style={styles.card}>
          <TextInput label="UID du lien" mode="outlined" value={uid} onChangeText={setUid} autoCapitalize="none" autoCorrect={false} error={submitted && !uid.trim()} />
          <HelperText type="error" visible={submitted && !uid.trim()}>Le UID est obligatoire.</HelperText>
          <TextInput label="Token du lien" mode="outlined" value={token} onChangeText={setToken} autoCapitalize="none" autoCorrect={false} error={submitted && !token.trim()} />
          <HelperText type="error" visible={submitted && !token.trim()}>Le token est obligatoire.</HelperText>
          <TextInput label="Nouveau mot de passe" mode="outlined" value={password1} onChangeText={setPassword1} secureTextEntry autoComplete="new-password" textContentType="newPassword" error={submitted && !password1} />
          <HelperText type="error" visible={submitted && !password1}>Saisissez un nouveau mot de passe.</HelperText>
          <TextInput label="Confirmer le mot de passe" mode="outlined" value={password2} onChangeText={setPassword2} secureTextEntry autoComplete="new-password" textContentType="newPassword" error={submitted && (!password2 || password1 !== password2)} />
          <HelperText type="error" visible={submitted && (!password2 || password1 !== password2)}>{password2 ? 'Les mots de passe ne correspondent pas.' : 'Confirmez le nouveau mot de passe.'}</HelperText>
          <Button mode="contained" onPress={handleSubmit} loading={loading} disabled={loading} style={styles.button} contentStyle={styles.buttonContent}>Réinitialiser</Button>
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
