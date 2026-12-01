import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Appbar, Card, Divider, List, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../src/constants/themes';

const FAQ = [
  { q: 'Comment télécharger un document ?', a: 'Connecte-toi, ouvre la bibliothèque, choisis un document puis appuie sur Télécharger. Le service de téléchargement demande une session valide.' },
  { q: 'Puis-je lire mes documents sans internet ?', a: 'Après un téléchargement réussi, le PDF est enregistré sur l’appareil et peut être partagé ou ouvert avec une autre application. Congolibs ne propose pas encore de bibliothèque hors connexion.' },
  { q: 'Comment ajouter un document aux favoris ?', a: 'Le cœur de la fiche marque un favori uniquement sur cet appareil. Ce choix n’est pas synchronisé et il n’existe pas encore de liste de favoris.' },
  { q: 'Mes documents sont-ils gratuits ?', a: 'Le catalogue public ne fournit pas de tarif ou de licence dans la fiche affichée. Contacte le support si tu as une question sur un document.' },
];
const CONTACT_EMAIL = 'hello@congolibs.space';
const CONTACT_PHONE = '+242067756084';
const WHATSAPP_URL = 'https://wa.me/242067756084';
const openLink = (url) => Linking.canOpenURL(url).then((supported) => supported ? Linking.openURL(url) : null).catch(() => {});
export default function HelpScreen() {
  const [openIndex, setOpenIndex] = useState(null);
  const mailto = (subject) => Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`).catch(() => {});
  return <SafeAreaView style={styles.safe} edges={['top', 'bottom']}><Appbar.Header style={styles.bar}><Appbar.BackAction accessibilityLabel="Retour" onPress={() => router.back()} /><Appbar.Content title="Aide & support" /></Appbar.Header><ScrollView contentContainerStyle={styles.content}>
    <Card mode="contained" style={styles.hero}><Card.Content><Text variant="titleLarge" style={styles.heroTitle}>Comment pouvons-nous t'aider ?</Text><Text style={styles.heroText}>Consulte les réponses ci-dessous ou utilise l’un des moyens de contact disponibles.</Text></Card.Content></Card>
    <Text variant="titleSmall" style={styles.section}>Questions fréquentes</Text><Card mode="outlined" style={styles.card}>{FAQ.map((item, i) => <View key={item.q}><List.Accordion title={item.q} expanded={openIndex === i} onPress={() => setOpenIndex(openIndex === i ? null : i)} titleNumberOfLines={3} left={(props) => <List.Icon {...props} icon="help-circle-outline" color={colors.primaryDark} />}><Text style={styles.answer}>{item.a}</Text></List.Accordion>{i < FAQ.length - 1 && <Divider />}</View>)}</Card>
    <Text variant="titleSmall" style={styles.section}>Nous contacter</Text><Card mode="outlined" style={styles.card}><List.Item title="Email" description={CONTACT_EMAIL} left={(p) => <List.Icon {...p} icon="email-outline" color={colors.primaryDark} />} right={(p) => <List.Icon {...p} icon="open-in-new" />} onPress={() => mailto('Demande d’aide — Congolibs')} accessibilityRole="button" /><Divider /><List.Item title="Téléphone" description={CONTACT_PHONE} left={(p) => <List.Icon {...p} icon="phone-outline" color={colors.primaryDark} />} right={(p) => <List.Icon {...p} icon="open-in-new" />} onPress={() => openLink(`tel:${CONTACT_PHONE}`)} accessibilityRole="button" /><Divider /><List.Item title="WhatsApp" description="Ouvrir la conversation" left={(p) => <List.Icon {...p} icon="message-processing-outline" color={colors.primaryDark} />} right={(p) => <List.Icon {...p} icon="open-in-new" />} onPress={() => openLink(WHATSAPP_URL)} accessibilityRole="button" /><Divider /><List.Item title="Signaler un problème" description="Un bug ou un document manquant ?" left={(p) => <List.Icon {...p} icon="alert-circle-outline" color={colors.danger} />} onPress={() => mailto('Signalement de problème — Congolibs')} accessibilityRole="button" /></Card>
    <Text style={styles.foot}>Congolibs — Bibliothèque partagée de cours, d’annales et de fiches.</Text>
  </ScrollView></SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, bar: { backgroundColor: colors.background }, content: { padding: 16, paddingBottom: 32, gap: 10 }, hero: { backgroundColor: colors.primaryDark, borderRadius: 20, marginBottom: 8 }, heroTitle: { color: colors.surface, fontWeight: '700' }, heroText: { color: '#E7F3EB', marginTop: 6, lineHeight: 21 }, section: { color: colors.primaryDark, marginTop: 8, marginLeft: 4 }, card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 18, overflow: 'hidden', marginBottom: 8 }, answer: { color: colors.textSecondary, lineHeight: 21, paddingHorizontal: 16, paddingBottom: 16 }, foot: { color: colors.textSecondary, fontSize: 12, textAlign: 'center', marginTop: 12 } });
