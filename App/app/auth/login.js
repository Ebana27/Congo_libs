import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { colors, spacing } from '../../src/constants/themes';
import { login } from '../../src/services/api/congolibsAPI';
import ErrorModal from '../../src/components/shared/ErrorModal';
import SuccessModal from '../../src/components/shared/SuccessModal';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const usernameError = submitted && !username.trim();
  const passwordError = submitted && !password;

  const handleLogin = async () => {
    setSubmitted(true);
    if (!username.trim() || !password) return;
    setLoading(true);
    try {
      await login(username.trim(), password);
      setSuccessMessage('Connexion réussie. Bienvenue dans votre bibliothèque.');
    } catch (e) {
      setErrorMessage(e.message || 'Identifiants invalides.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Button mode="text" icon="arrow-left" onPress={() => router.push('/onboarding/intro')} contentStyle={styles.back} accessibilityLabel="Retour à l’introduction">Retour</Button>
        <View style={styles.header}>
          <View style={styles.brand}><MaterialCommunityIcons name="book-open-variant" size={26} color={colors.surface} /></View>
          <Text variant="headlineMedium" style={styles.title}>Connexion</Text>
          <Text variant="bodyMedium" style={styles.subtitle}>Retrouvez votre bibliothèque.</Text>
        </View>
        <View style={styles.card}>
          <TextInput label="Nom d’utilisateur" mode="outlined" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} autoComplete="username" textContentType="username" returnKeyType="next" error={usernameError} left={<TextInput.Icon icon="account-outline" />} />
          <HelperText type="error" visible={usernameError}>Saisissez votre nom d’utilisateur.</HelperText>
          <TextInput label="Mot de passe" mode="outlined" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoComplete="current-password" textContentType="password" returnKeyType="done" onSubmitEditing={handleLogin} error={passwordError} left={<TextInput.Icon icon="lock-outline" />} right={<TextInput.Icon icon={showPassword ? 'eye-off-outline' : 'eye-outline'} onPress={() => setShowPassword(!showPassword)} accessibilityLabel={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} />} />
          <HelperText type="error" visible={passwordError}>Saisissez votre mot de passe.</HelperText>
          <Link href="/auth/resetpwd" asChild><Button mode="text" compact style={styles.forgot}>Mot de passe oublié ?</Button></Link>
          <Button mode="contained" onPress={handleLogin} loading={loading} disabled={loading} style={styles.primaryButton} contentStyle={styles.buttonContent}>Se connecter</Button>
          <View style={styles.footer}><Text variant="bodyMedium" style={styles.subtitle}>Pas encore de compte ?</Text><Link href="/auth/signup" asChild><Button mode="text">Créer un compte</Button></Link></View>
        </View>
      </ScrollView>
      <ErrorModal visible={!!errorMessage} message={errorMessage} onClose={() => setErrorMessage(null)} />
      <SuccessModal visible={!!successMessage} message={successMessage} onClose={() => { setSuccessMessage(null); setUsername(''); setPassword(''); router.replace('/(tabs)'); }} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingTop: 44, paddingBottom: spacing.xl, justifyContent: 'center' },
  back: { alignSelf: 'flex-start', marginLeft: -12 },
  header: { alignItems: 'flex-start', marginTop: spacing.lg, marginBottom: spacing.lg },
  brand: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.primaryDark, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  title: { color: colors.text, marginBottom: spacing.xs },
  subtitle: { color: colors.textSecondary },
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: spacing.lg, elevation: 2 },
  forgot: { alignSelf: 'flex-end', marginTop: -spacing.sm, marginBottom: spacing.md },
  primaryButton: { borderRadius: 14 },
  buttonContent: { minHeight: 50 },
  footer: { alignItems: 'center', marginTop: spacing.md },
});
