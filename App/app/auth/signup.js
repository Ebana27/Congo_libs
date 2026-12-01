import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Checkbox, HelperText, Text, TextInput } from 'react-native-paper';
import { colors, spacing } from '../../src/constants/themes';
import { registerWithEmail } from '../../src/services/api/extendedAPI';
import { useToast } from '../../src/components/shared/ToastProvider';

export default function Signup() {
  const showToast = useToast();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());

  const handleSignup = async () => {
    setSubmitted(true);
    if (!username.trim() || !validEmail || !password || !confirmPassword || password !== confirmPassword || !acceptTerms) return;
    setLoading(true);
    try {
      await registerWithEmail({ username: username.trim(), email: email.trim(), password1: password, password2: confirmPassword });
      showToast('Inscription envoyée. Consultez votre boîte e-mail pour la confirmation.');
      router.replace({ pathname: '/auth/verify-email', params: { email: email.trim() } });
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
        <Text variant="headlineMedium" style={styles.title}>Créer un compte</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>Votre espace de lecture commence ici.</Text>
        <View style={styles.card}>
          <TextInput label="Nom d’utilisateur" mode="outlined" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} autoComplete="username-new" textContentType="username" error={submitted && !username.trim()} left={<TextInput.Icon icon="account-outline" />} />
          <HelperText type="error" visible={submitted && !username.trim()}>Saisissez un nom d’utilisateur.</HelperText>
          <TextInput label="Adresse e-mail" mode="outlined" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" error={submitted && !validEmail} left={<TextInput.Icon icon="email-outline" />} />
          <HelperText type="error" visible={submitted && !validEmail}>Saisissez une adresse e-mail valide.</HelperText>
          <TextInput label="Mot de passe" mode="outlined" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoComplete="new-password" textContentType="newPassword" error={submitted && !password} left={<TextInput.Icon icon="lock-outline" />} right={<TextInput.Icon icon={showPassword ? 'eye-off-outline' : 'eye-outline'} onPress={() => setShowPassword(!showPassword)} accessibilityLabel={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} />} />
          <HelperText type="error" visible={submitted && !password}>Saisissez un mot de passe.</HelperText>
          <TextInput label="Confirmer le mot de passe" mode="outlined" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showConfirmPassword} autoComplete="new-password" textContentType="newPassword" returnKeyType="done" onSubmitEditing={handleSignup} error={submitted && (!confirmPassword || password !== confirmPassword)} left={<TextInput.Icon icon="lock-check-outline" />} right={<TextInput.Icon icon={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} onPress={() => setShowConfirmPassword(!showConfirmPassword)} accessibilityLabel={showConfirmPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} />} />
          <HelperText type="error" visible={submitted && (!confirmPassword || password !== confirmPassword)}>{confirmPassword ? 'Les mots de passe ne correspondent pas.' : 'Confirmez votre mot de passe.'}</HelperText>
          <Checkbox.Item label="J’accepte les conditions d’utilisation" status={acceptTerms ? 'checked' : 'unchecked'} onPress={() => setAcceptTerms(!acceptTerms)} position="leading" accessibilityRole="checkbox" accessibilityState={{ checked: acceptTerms }} style={styles.checkbox} />
          <HelperText type="error" visible={submitted && !acceptTerms}>Votre consentement est nécessaire pour continuer.</HelperText>
          <Button mode="contained" onPress={handleSignup} loading={loading} disabled={loading} style={styles.primaryButton} contentStyle={styles.buttonContent}>S’inscrire</Button>
          <View style={styles.footer}><Text variant="bodyMedium" style={styles.subtitle}>Déjà un compte ?</Text><Link href="/auth/login" asChild><Button mode="text">Se connecter</Button></Link></View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingTop: 32, paddingBottom: spacing.xl },
  back: { alignSelf: 'flex-start', marginLeft: -12, marginBottom: spacing.md },
  title: { color: colors.text, marginBottom: spacing.xs },
  subtitle: { color: colors.textSecondary, marginBottom: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: spacing.lg, elevation: 2 },
  checkbox: { paddingHorizontal: 0, marginTop: spacing.xs },
  primaryButton: { borderRadius: 14, marginTop: spacing.sm },
  buttonContent: { minHeight: 50 },
  footer: { alignItems: 'center', marginTop: spacing.md },
});
