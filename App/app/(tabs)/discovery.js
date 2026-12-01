import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Dialog, Portal, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { colors } from '../../src/constants/themes';
import DiscoveryCard from '../../src/components/discovery/DiscoveryCard';
const CATEGORIES = [
  { title: 'BAC', description: 'Fiches, annales et sujets corrigés', icon: 'school-outline', bg: '#6F9E72', type: 'bac' },
  { title: 'Université', description: 'Cours, mémoires et thèses', icon: 'bank-outline', bg: colors.primary, type: 'livre' },
  { title: 'Littérature congolaise', description: 'Romans, nouvelles, poèmes', icon: 'feather', bg: '#4F8580', type: 'livre' },
  { title: 'Romans', description: 'Classiques et contemporains', icon: 'book-open-variant', bg: '#4F805F', type: 'livre' },
  { title: 'Revues et magazines', description: 'Culture, société, économie', icon: 'newspaper-variant-outline', bg: colors.primaryDark, type: 'livre' },
  { title: 'Développement personnel', description: 'Compétences et motivation', icon: 'bullseye-arrow', bg: '#578C82', type: 'livre' },
];
export default function Decouverte() {
  const [soonVisible, setSoonVisible] = useState(false);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
      <Text variant="headlineSmall" style={styles.heading}>Découverte</Text>
      <Text variant="bodyMedium" style={styles.subtitle}>Explore les thèmes et lance une recherche dans les documents disponibles.</Text>
      <Card mode="contained" style={styles.opportunity} onPress={() => setSoonVisible(true)}>
        <Card.Content style={styles.opportunityContent}><View style={styles.iconBadge}><MaterialCommunityIcons name="star-outline" size={23} color={colors.primary} /></View><View style={styles.copy}><Text variant="titleMedium" style={styles.opportunityTitle}>Concours & opportunités</Text><Text variant="bodySmall" style={styles.opportunityText}>Bourses, concours et appels à candidatures · bientôt disponible</Text></View><MaterialCommunityIcons name="chevron-right" size={24} color={colors.primary} /></Card.Content>
      </Card>
      <Portal><Dialog visible={soonVisible} onDismiss={() => setSoonVisible(false)}><Dialog.Title>Bientôt disponible</Dialog.Title><Dialog.Content><Text variant="bodyMedium">Les concours et opportunités ne sont pas encore ouverts sur Congolibs. Revenez bientôt !</Text></Dialog.Content><Dialog.Actions><Button onPress={() => setSoonVisible(false)}>Compris</Button></Dialog.Actions></Dialog></Portal>
      {CATEGORIES.map((item) => <DiscoveryCard key={item.title} title={item.title} description={item.description} icon={item.icon} bg={item.bg} onPress={() => router.push({ pathname: '/search', params: { q: item.title, type: item.type } })} />)}
    </ScrollView>
  );
}
const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.background }, list: { padding: 16, paddingBottom: 28, gap: 12 }, heading: { marginBottom: -8 }, subtitle: { color: colors.textSecondary, marginBottom: 4 }, opportunity: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }, opportunityContent: { flexDirection: 'row', alignItems: 'center', gap: 12 }, iconBadge: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }, copy: { flex: 1, gap: 3 }, opportunityTitle: { color: colors.text }, opportunityText: { color: colors.textSecondary } });
