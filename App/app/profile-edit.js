import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ActivityIndicator, Appbar, Avatar, Button, Card, HelperText, Text, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../src/constants/themes';
import { getCachedUser } from '../src/services/api/congolibsAPI';
import { updateCurrentUser } from '../src/services/api/extendedAPI';
import { useToast } from '../src/components/shared/ToastProvider';

const FIELDS = [
  { key: 'first_name', label: 'Prénom', icon: 'account-outline', autoCapitalize: 'words' },
  { key: 'last_name', label: 'Nom', icon: 'account-outline', autoCapitalize: 'words' },
  { key: 'username', label: "Nom d'utilisateur", icon: 'at', autoCapitalize: 'none' },
  { key: 'email', label: 'Email', icon: 'email-outline', autoCapitalize: 'none', keyboardType: 'email-address' },
];

export default function ProfileEditScreen() {
  const showToast = useToast();
  const [form, setForm] = useState({ first_name: '', last_name: '', username: '', email: '' });
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);
  useEffect(() => { let mounted = true; getCachedUser().then((cached) => { if (mounted && cached) setForm({ first_name: cached.first_name || '', last_name: cached.last_name || '', username: cached.username || '', email: cached.email || '' }); }).catch(() => {}).finally(() => mounted && setReady(true)); return () => { mounted = false; }; }, []);
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const initials = ((form.first_name[0] || form.username[0] || '?') + (form.last_name[0] || '')).toUpperCase();
  const handleSave = async () => {
    const first = form.first_name.trim(), last = form.last_name.trim(), username = form.username.trim();
    if (!username) { setMessage('Le nom d’utilisateur est obligatoire.'); setSaved(false); return; }
    if (!/^[\w.@+-]{1,150}$/.test(username)) { setMessage('Le nom d’utilisateur contient des caractères non autorisés.'); setSaved(false); return; }
    setSaving(true); setMessage('');
    try { const updated = await updateCurrentUser({ first_name: first, last_name: last, username }); setForm((current) => ({ ...current, ...updated })); setSaved(true); showToast('Profil mis à jour sur le serveur.'); }
    catch (error) { showToast(error?.message || 'Impossible de mettre à jour le profil.', 'error'); setSaved(false); }
    finally { setSaving(false); }
  };
  return <SafeAreaView style={styles.safe} edges={['top']}><Appbar.Header style={styles.bar}><Appbar.BackAction accessibilityLabel="Retour" onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/profil')} /><Appbar.Content title="Modifier le profil" /></Appbar.Header>
    {!ready ? <View style={styles.loading}><ActivityIndicator color={colors.primaryDark} /></View> : <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card mode="outlined" style={styles.card}><Card.Content style={styles.identity}><Avatar.Text size={76} label={initials} style={styles.avatar} labelStyle={styles.avatarLabel} /><Text variant="bodyMedium" style={styles.hint}>Le nom et les informations du profil sont synchronisés avec votre compte. L’adresse e-mail n’est pas modifiable ici.</Text></Card.Content></Card>
      <Card mode="outlined" style={styles.card}><Card.Content style={styles.fields}>{FIELDS.map((field) => <TextInput key={field.key} mode="outlined" label={field.label} value={form[field.key]} onChangeText={(value) => update(field.key, value)} left={<TextInput.Icon icon={field.icon} />} autoCapitalize={field.autoCapitalize} autoCorrect={false} keyboardType={field.keyboardType || 'default'} editable={!saving && field.key !== 'email'} />)}</Card.Content></Card>
      {!!message && <HelperText type={saved ? 'info' : 'error'} visible>{message}</HelperText>}
      <Button mode="contained" icon="content-save-outline" loading={saving} disabled={saving} onPress={handleSave} contentStyle={styles.button}>Enregistrer</Button>
      {saved && <Button mode="text" onPress={() => router.back()}>Terminé</Button>}
    </ScrollView></KeyboardAvoidingView>}
  </SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, bar: { backgroundColor: colors.background }, flex: { flex: 1 }, loading: { flex: 1, justifyContent: 'center' }, content: { padding: 16, paddingBottom: 32, gap: 14 }, card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 18 }, identity: { alignItems: 'center', gap: 12, paddingVertical: 8 }, avatar: { backgroundColor: colors.primaryDark }, avatarLabel: { color: colors.surface, fontWeight: '700' }, hint: { color: colors.textSecondary, textAlign: 'center', lineHeight: 21 }, fields: { gap: 14 }, button: { minHeight: 48 } });
