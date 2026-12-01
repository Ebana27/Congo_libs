import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ActivityIndicator, Appbar, Avatar, Button, Card, Divider, List, Surface, Text } from 'react-native-paper';
import { colors } from '../../src/constants/themes';
import { getCurrentUser, getCachedUser, loadToken, logout as apiLogout } from '../../src/services/api/congolibsAPI';
import ConfirmModal from '../../src/components/profil/ConfirmModal';

export default function ProfilScreen() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const cached = await getCachedUser().catch(() => null);
      if (mounted && cached) setUser(cached);
      const token = await loadToken().catch(() => '');
      if (!mounted) return;
      if (!token) { setLoggedIn(false); setUser(null); setLoading(false); return; }
      setLoggedIn(true);
      try { const data = await getCurrentUser(); if (mounted) setUser(data); }
      catch { const still = await loadToken().catch(() => ''); if (mounted) { setError(true); if (!still && !cached) setLoggedIn(false); } }
      finally { if (mounted) setLoading(false); }
    };
    init();
    return () => { mounted = false; };
  }, []);

  const fullName = user ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || 'Utilisateur' : 'Utilisateur';
  const initials = user ? ((user.first_name?.[0] || user.username?.[0] || '?') + (user.last_name?.[0] || '')).toUpperCase() : '?';
  const handleLogout = () => { setConfirmVisible(false); router.replace('/auth/login'); apiLogout().catch(() => {}); };
  const row = (title, icon, onPress, description) => <List.Item key={title} title={title} description={description} left={(props) => <List.Icon {...props} icon={icon} color={colors.primaryDark} />} right={(props) => <List.Icon {...props} icon="chevron-right" />} onPress={onPress} accessibilityRole="button" />;

  if (loading && !user) return <View style={styles.center}><ActivityIndicator color={colors.primaryDark} /><Text style={styles.status}>Chargement du profil…</Text></View>;
  if (!loggedIn) return <View style={styles.center}><Surface style={styles.notice} elevation={1}><MaterialCommunityIcons name="account-lock-outline" size={38} color={colors.primaryDark} /><Text variant="titleMedium" style={styles.noticeTitle}>Non connecté</Text><Text style={styles.copy}>Connecte-toi pour accéder à ton profil et à tes documents.</Text><Button mode="contained" onPress={() => router.replace('/auth/login')}>Se connecter</Button></Surface></View>;

  return <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <Surface style={styles.hero} elevation={0}>
      <Avatar.Text size={82} label={initials} style={styles.avatar} labelStyle={styles.avatarLabel} />
      <Text variant="headlineSmall" style={styles.name}>{fullName}</Text>
      {!!user?.email && <Text style={styles.email}>{user.email}</Text>}
      <Button icon="pencil-outline" mode="outlined" compact style={styles.edit} onPress={() => router.push('/profile-edit')}>Modifier le profil</Button>
    </Surface>
    {error && <Surface style={styles.error} elevation={0}><Text style={styles.errorText}>Impossible d’actualiser le profil. Les informations en cache peuvent être affichées.</Text><Button compact onPress={() => router.replace('/(tabs)/profil')}>Réessayer</Button></Surface>}
    <Card mode="outlined" style={styles.card}><Card.Content><Text variant="titleSmall" style={styles.cardTitle}>Votre bibliothèque</Text><Text style={styles.copy}>L’historique affiché vient du serveur. Les favoris cochés sur une fiche restent locaux à cet appareil.</Text><Button mode="text" icon="history" onPress={() => router.push('/download-history')}>Historique des téléchargements</Button><Button mode="text" icon="bookshelf" onPress={() => router.push('/library')}>Parcourir le catalogue</Button></Card.Content></Card>
    <Card mode="outlined" style={styles.card}>{row('Paramètres', 'cog-outline', () => router.push('/settings'))}<Divider />{row('Aide & support', 'help-circle-outline', () => router.push('/help'))}<Divider />{row('À propos de Congolibs', 'information-outline', () => router.push({ pathname: '/webview', params: { url: 'https://congolibs.netlify.app/public/src/html/a-propos', title: 'À propos de Congolibs' } }))}</Card>
    <Button mode="outlined" textColor={colors.danger} icon="logout" onPress={() => setConfirmVisible(true)}>Se déconnecter</Button>
    <Text style={styles.version}>Congolibs v1.0.0</Text>
    <ConfirmModal visible={confirmVisible} title="Se déconnecter ?" message="Tu devras te reconnecter pour accéder à ton compte." confirmText="Se déconnecter" cancelText="Annuler" onClose={() => setConfirmVisible(false)} onConfirm={handleLogout} />
  </ScrollView>;
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: colors.background }, content: { padding: 16, paddingBottom: 36, gap: 14 }, center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: colors.background }, status: { marginTop: 12, color: colors.textSecondary }, notice: { width: '100%', alignItems: 'center', gap: 12, padding: 24, borderRadius: 20, backgroundColor: colors.surface }, noticeTitle: { color: colors.text }, copy: { color: colors.textSecondary, lineHeight: 21 }, hero: { backgroundColor: colors.primaryDark, borderRadius: 24, padding: 24, alignItems: 'center' }, avatar: { backgroundColor: colors.accent }, avatarLabel: { color: colors.primaryDark, fontWeight: '700' }, name: { color: colors.surface, marginTop: 14, fontWeight: '700' }, email: { color: '#E7F3EB', marginTop: 3 }, edit: { marginTop: 14, borderColor: '#DCEADF' }, card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 18, overflow: 'hidden' }, cardTitle: { color: colors.primaryDark, marginBottom: 6 }, error: { padding: 14, borderRadius: 14, backgroundColor: '#FCEDEA' }, errorText: { color: colors.danger }, version: { textAlign: 'center', color: colors.textSecondary, fontSize: 12 }, });
