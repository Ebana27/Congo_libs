import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Appbar, Button, Card, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../src/constants/themes';

export default function NotificationsScreen() {
  return <SafeAreaView style={styles.safe} edges={['top', 'bottom']}><Appbar.Header style={styles.bar}><Appbar.BackAction accessibilityLabel="Retour" onPress={() => router.back()} /><Appbar.Content title="Notifications" /></Appbar.Header><View style={styles.content}><Card mode="outlined" style={styles.card}><Card.Content style={styles.empty}><View style={styles.icon}><MaterialCommunityIcons name="bell-outline" size={34} color={colors.primaryDark} /></View><Text variant="titleMedium" style={styles.title}>Aucune notification</Text><Text style={styles.body}>Les exemples de notifications précédemment affichés étaient des données de démonstration. Aucun flux de notifications n’est connecté pour le moment.</Text><Button mode="outlined" icon="bookshelf" onPress={() => router.push('/library')}>Parcourir la bibliothèque</Button></Card.Content></Card></View></SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, bar: { backgroundColor: colors.background }, content: { flex: 1, padding: 16, justifyContent: 'center' }, card: { borderRadius: 22, borderColor: colors.border, backgroundColor: colors.surface }, empty: { alignItems: 'center', padding: 24, gap: 12 }, icon: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }, title: { color: colors.text, marginTop: 4 }, body: { color: colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 8 } });