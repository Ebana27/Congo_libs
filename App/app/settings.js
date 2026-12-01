import { useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Appbar, Card, Divider, List, Switch, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../src/constants/themes';

const WEB_URLS = { about: 'https://congolibs.netlify.app/public/src/html/a-propos', terms: 'https://congolibs.netlify.app/public/src/html/conditions-utilisation', privacy: 'https://congolibs.netlify.app/public/src/html/confidentialite' };
export default function SettingsScreen() {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [mobileData, setMobileData] = useState(false);
  const openWeb = (url, title) => router.push({ pathname: '/webview', params: { url, title } });
  const handleShare = async () => { try { await Share.share({ message: 'Découvre Congolibs : toute la connaissance, à portée de main. Télécharge l’application aujourd’hui !' }); } catch {} };
  const item = (title, icon, onPress) => <List.Item title={title} left={(p) => <List.Icon {...p} icon={icon} color={colors.primaryDark} />} right={(p) => <List.Icon {...p} icon="chevron-right" />} onPress={onPress} accessibilityRole="button" />;
  const toggle = (title, desc, icon, value, setValue) => <List.Item title={title} description={desc} left={(p) => <List.Icon {...p} icon={icon} color={colors.primaryDark} />} right={() => <Switch value={value} onValueChange={setValue} accessibilityLabel={title} color={colors.primaryDark} />} onPress={() => setValue(!value)} accessibilityRole="switch" accessibilityState={{ checked: value }} />;
  return <SafeAreaView style={styles.safe} edges={['top', 'bottom']}><Appbar.Header style={styles.bar}><Appbar.BackAction accessibilityLabel="Retour" onPress={() => router.back()} /><Appbar.Content title="Paramètres" /></Appbar.Header><ScrollView contentContainerStyle={styles.content}>
    <Text variant="titleSmall" style={styles.section}>Compte</Text><Card mode="outlined" style={styles.card}>{item('Modifier le profil', 'account-outline', () => router.push('/profile-edit'))}<Divider />{item('Historique des téléchargements', 'history', () => router.push('/download-history'))}<Divider />{item('Changer le mot de passe', 'key-outline', () => router.push('/auth/change-password'))}</Card>
    <Text variant="titleSmall" style={styles.section}>Préférences</Text><Card mode="outlined" style={styles.card}><View style={styles.notice}><Text style={styles.noticeText}>Réglages de démonstration : les choix ne sont pas enregistrés et ne modifient pas les notifications ni les téléchargements.</Text></View><Divider />{toggle('Notifications push', 'Interrupteur local uniquement', 'bell-outline', pushEnabled, setPushEnabled)}<Divider />{toggle('Télécharger via données mobiles', 'Interrupteur local uniquement', 'wifi', mobileData, setMobileData)}</Card>
    <Text variant="titleSmall" style={styles.section}>Informations</Text><Card mode="outlined" style={styles.card}>{item("Conditions d'utilisation", 'file-document-outline', () => openWeb(WEB_URLS.terms, "Conditions d'utilisation"))}<Divider />{item('Politique de confidentialité', 'shield-outline', () => openWeb(WEB_URLS.privacy, 'Politique de confidentialité'))}<Divider />{item('À propos de Congolibs', 'information-outline', () => openWeb(WEB_URLS.about, 'À propos de Congolibs'))}<Divider />{item("Partager l'application", 'share-variant-outline', handleShare)}</Card><Text style={styles.version}>Congolibs v1.0.0</Text>
  </ScrollView></SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, bar: { backgroundColor: colors.background }, content: { padding: 16, paddingBottom: 32, gap: 10 }, section: { color: colors.primaryDark, marginTop: 6, marginLeft: 4 }, card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 18, overflow: 'hidden', marginBottom: 8 }, notice: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.primaryLight }, noticeText: { color: colors.primaryDark, fontSize: 13, lineHeight: 19 }, version: { textAlign: 'center', color: colors.textSecondary, fontSize: 12, marginTop: 8 } });
