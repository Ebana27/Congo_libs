import { useCallback, useEffect, useMemo, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, Searchbar, Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, typography } from '../../src/constants/themes';
import { getDocuments } from '../../src/services/api/congolibsAPI';

const FILTERS = [{ id: 'all', label: 'Tout' }, { id: 'livre', label: 'Livres' }, { id: 'bac', label: 'BAC' }, { id: 'concours', label: 'Concours' }];
const TYPE_LABELS = { livre: 'Livre', bac: "Examen d’État", concours: 'Concours' };
const TYPE_COLORS = { livre: '#E9F2E8', bac: '#F8EEDC', concours: '#ECEAF6' };
const TYPE_ICONS = { livre: 'book-open-variant', bac: 'school-outline', concours: 'file-document-outline' };
function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(date);
}
function DocumentCard({ document }) {
  const kind = document?.type || 'livre';
  const label = TYPE_LABELS[kind] || 'Document';
  return (
    <Card mode="outlined" style={styles.documentCard} onPress={() => router.push({ pathname: '/document/[id]', params: { id: document.id } })}>
      <View style={[styles.artwork, { backgroundColor: TYPE_COLORS[kind] || colors.primaryLight }]}>
        <MaterialCommunityIcons name={TYPE_ICONS[kind] || TYPE_ICONS.livre} size={34} color={colors.primary} />
        <Text variant="labelSmall" style={styles.artworkLabel}>{label.toLocaleUpperCase('fr-FR')}</Text>
      </View>
      <Card.Content style={styles.documentMeta}>
        <Text variant="labelSmall" style={styles.type}>{label}</Text>
        <Text variant="titleSmall" numberOfLines={2}>{document.nom || 'Document sans titre'}</Text>
        {!!document.date_creation && <Text variant="bodySmall" style={styles.muted}>Ajouté le {formatDate(document.date_creation)}</Text>}
      </Card.Content>
    </Card>
  );
}
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const loadDocuments = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError(false);
    try {
      const response = await getDocuments();
      setDocuments((Array.isArray(response) ? response : []).filter((item) => item && item.delete !== true).sort((a, b) => new Date(b.date_creation || 0) - new Date(a.date_creation || 0)));
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  useEffect(() => { loadDocuments(); }, [loadDocuments]);
  const visibleDocuments = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('fr-FR');
    return documents.filter((item) => (activeFilter === 'all' || item.type === activeFilter) && (!term || String(item.nom || '').toLocaleLowerCase('fr-FR').includes(term)));
  }, [documents, activeFilter, query]);
  const submitSearch = () => { const value = query.trim(); if (value) router.push({ pathname: '/search', params: { q: value } }); };
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, 18) + 8 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadDocuments(true)} tintColor={colors.primary} colors={[colors.primary]} />}>
      <View style={styles.brandRow}><View style={styles.brandMark}><MaterialCommunityIcons name="book-open-variant" size={20} color={colors.surface} /></View><Text variant="titleSmall" style={styles.brand}>CONGOLIBS</Text><View style={styles.spacer} /><Chip compact icon="bookshelf" style={styles.brandChip} textStyle={styles.brandChipText}>Bibliothèque</Chip></View>
      <View style={styles.intro}><Text variant="labelMedium" style={styles.eyebrow}>LE SAVOIR, À PORTÉE DE MAIN</Text><Text variant="headlineMedium" style={styles.headline}>Lis, révise et avance.</Text><Text variant="bodyMedium" style={styles.muted}>Des livres et des sujets d’examen pour nourrir ta curiosité et préparer la suite.</Text></View>
      <Searchbar placeholder="Titre d’un livre, document…" value={query} onChangeText={setQuery} onSubmitEditing={submitSearch} onIconPress={submitSearch} returnKeyType="search" style={styles.search} />
      <LinearGradient colors={[colors.primary, colors.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={styles.heroCopy}><Text variant="labelSmall" style={styles.heroKicker}>TA PROCHAINE DÉCOUVERTE</Text><Text variant="titleLarge" style={styles.heroTitle}>Un bon document peut tout changer.</Text><Text variant="bodySmall" style={styles.heroDescription}>Parcours les ressources disponibles et choisis ce qui t’aide aujourd’hui.</Text><Button mode="contained" onPress={() => router.push('/library')} icon="arrow-right" contentStyle={styles.heroButtonContent} buttonColor="#F1D99D" textColor={colors.primaryDark}>Explorer les documents</Button></View>
        <MaterialCommunityIcons name="book-open-page-variant" size={47} color="#F1D99D" style={styles.heroIcon} />
      </LinearGradient>
      <View style={styles.heading}><View><Text variant="titleMedium">À explorer</Text><Text variant="bodySmall" style={styles.muted}>Choisis un type de document</Text></View><Chip compact style={styles.countChip}>{documents.length}</Chip></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{FILTERS.map((filter) => <Chip key={filter.id} selected={activeFilter === filter.id} onPress={() => setActiveFilter(filter.id)} style={styles.filter}>{filter.label}</Chip>)}</ScrollView>
      <View style={styles.heading}><View><Text variant="titleMedium">{query ? 'Résultats' : 'Ajouts récents'}</Text><Text variant="bodySmall" style={styles.muted}>{visibleDocuments.length} {visibleDocuments.length === 1 ? 'document disponible' : 'documents disponibles'}</Text></View><Button compact onPress={() => router.push('/library')} icon="chevron-right" mode="text">Tout voir</Button></View>
      {loading ? <View style={styles.state}><ActivityIndicator animating color={colors.primary} /><Text style={styles.muted}>Chargement des documents…</Text></View> : error ? <Card mode="outlined" style={styles.state}><MaterialCommunityIcons name="cloud-alert-outline" size={30} color={colors.primary} /><Text variant="titleSmall">Connexion indisponible</Text><Text variant="bodySmall" style={styles.muted}>Réessaie dans un instant pour retrouver les documents.</Text><Button onPress={() => loadDocuments()}>Réessayer</Button></Card> : visibleDocuments.length === 0 ? <Card mode="outlined" style={styles.state}><MaterialCommunityIcons name="magnify" size={30} color={colors.primary} /><Text variant="titleSmall">{query ? 'Aucun résultat' : 'Rien à afficher pour le moment'}</Text><Text variant="bodySmall" style={styles.muted}>{query ? 'Essaie un autre titre ou choisis une catégorie différente.' : 'Les nouveaux documents apparaîtront ici.'}</Text></Card> : <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.documents}>{visibleDocuments.slice(0, 8).map((document) => <DocumentCard key={document.id} document={document} />)}</ScrollView>}
      <View style={styles.note}><MaterialCommunityIcons name="book-open-variant" size={18} color={colors.primary} /><Text variant="bodySmall" style={styles.muted}>Une bibliothèque qui grandit avec toi.</Text></View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: 20, paddingBottom: 34 }, brandRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 }, brandMark: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }, brand: { marginLeft: 10, letterSpacing: 1 }, spacer: { flex: 1 }, brandChip: { backgroundColor: colors.primaryLight }, brandChipText: { color: colors.primary }, intro: { gap: 7, marginBottom: 17 }, eyebrow: { color: colors.primary, letterSpacing: 1 }, headline: { ...typography.title, fontSize: 32, lineHeight: 39 }, muted: { color: colors.textSecondary }, search: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginBottom: 18 }, hero: { minHeight: 196, borderRadius: 22, padding: 19, justifyContent: 'center', marginBottom: 24, overflow: 'hidden' }, heroCopy: { width: '78%', gap: 8 }, heroKicker: { color: '#D7E9DC', letterSpacing: 1 }, heroTitle: { color: colors.surface, lineHeight: 28 }, heroDescription: { color: '#E5F0E7' }, heroButtonContent: { flexDirection: 'row-reverse' }, heroIcon: { position: 'absolute', right: 18, top: 28, opacity: 0.9 }, heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }, countChip: { backgroundColor: colors.primaryLight }, filters: { gap: 8, paddingBottom: 20 }, filter: { backgroundColor: colors.surface }, documents: { gap: 12, paddingBottom: 8 }, documentCard: { width: 160, backgroundColor: colors.surface, borderColor: colors.border }, artwork: { height: 118, alignItems: 'center', justifyContent: 'center', margin: 8, borderRadius: 12 }, artworkLabel: { position: 'absolute', bottom: 8, left: 9, color: colors.primary }, documentMeta: { paddingTop: 3, gap: 4 }, type: { color: colors.primary }, state: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 9, padding: 20, backgroundColor: colors.surface, borderColor: colors.border }, note: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 22 },
});
