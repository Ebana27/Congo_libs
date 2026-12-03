import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { colors, spacing } from '../../src/constants/themes';
import BookCard from '../../src/components/books/BookCard';
import { getDocuments } from '../../src/services/api/congolibsAPI';

const TYPES = [
  { value: '', label: 'Tout' },
  { value: 'livre', label: 'Livres' },
  { value: 'bac', label: 'BAC' },
  { value: 'concours', label: 'Concours' },
];
const asText = (value) => (Array.isArray(value) ? value[0] : value || '');

export default function LibraryScreen() {
  const params = useLocalSearchParams();
  const routeType = asText(params.type) || asText(params.filter);
  const [documents, setDocuments] = useState([]);
  const [activeType, setActiveType] = useState(TYPES.some((item) => item.value === routeType) ? routeType : '');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDocuments = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const data = await getDocuments();
      setDocuments((Array.isArray(data) ? data : []).filter((item) => item && item.delete !== true));
    } catch (requestError) {
      setError(requestError?.message || 'Impossible de charger le catalogue.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadDocuments(); }, [loadDocuments]);
  useEffect(() => { setActiveType(TYPES.some((item) => item.value === routeType) ? routeType : ''); }, [routeType]);

  const filtered = useMemo(() => activeType ? documents.filter((item) => item.type === activeType) : documents, [documents, activeType]);

  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <View style={styles.headingCopy}>
          <Text variant="headlineSmall" style={styles.heading}>Ma bibliothèque</Text>
          <Text variant="bodySmall" style={styles.meta}>{filtered.length} document{filtered.length === 1 ? '' : 's'}</Text>
        </View>
        <Button compact mode="outlined" icon="magnify" onPress={() => router.push('/search')} style={styles.searchButton}>Rechercher</Button>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item, index) => String(item?.id ?? index)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={filtered.length ? styles.listContent : styles.emptyList}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadDocuments(true)} tintColor={colors.primary} colors={[colors.primary]} />}
        ListHeaderComponent={(
          <View style={styles.filters}>
            {TYPES.map((item) => (
              <Chip key={item.value || 'all'} selected={activeType === item.value} onPress={() => setActiveType(item.value)} compact>{item.label}</Chip>
            ))}
          </View>
        )}
        ListEmptyComponent={loading ? (
          <View style={styles.state}><ActivityIndicator animating color={colors.primary} /><Text style={styles.meta}>Chargement du catalogue…</Text></View>
        ) : error ? (
          <Card mode="outlined" style={styles.stateCard}><Card.Content style={styles.stateContent}><MaterialCommunityIcons name="cloud-alert-outline" size={28} color={colors.primaryDark} /><Text variant="titleSmall">Catalogue indisponible</Text><Text variant="bodySmall" style={styles.meta}>{error}</Text><Button onPress={() => loadDocuments()}>Réessayer</Button></Card.Content></Card>
        ) : (
          <Card mode="outlined" style={styles.stateCard}><Card.Content style={styles.stateContent}><MaterialCommunityIcons name="book-open-variant" size={28} color={colors.primaryDark} /><Text variant="titleSmall">Aucun document trouvé</Text><Text variant="bodySmall" style={styles.meta}>{activeType ? 'Aucun document dans cette catégorie pour le moment.' : 'Les nouveaux documents apparaîtront ici.'}</Text></Card.Content></Card>
        )}
        renderItem={({ item }) => (
          <View style={styles.cardSlot}>
            <BookCard id={item.id} name={item.nom || 'Document sans titre'} size="grid" badge={item.type === 'bac' ? 'BAC' : undefined} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 18, paddingTop: spacing.md },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: spacing.md },
  headingCopy: { flex: 1, gap: 2 },
  heading: { color: colors.text },
  meta: { color: colors.textSecondary, lineHeight: 19 },
  searchButton: { borderColor: colors.border },
  filters: { flexDirection: 'row', gap: 8, paddingBottom: spacing.md },
  listContent: { paddingBottom: 26 },
  emptyList: { flexGrow: 1, paddingBottom: 24 },
  row: { justifyContent: 'space-between', marginBottom: 12 },
  cardSlot: { width: '48%' },
  state: { flex: 1, minHeight: 180, justifyContent: 'center', alignItems: 'center', gap: 9 },
  stateCard: { borderColor: colors.border, backgroundColor: colors.surface, marginTop: spacing.lg },
  stateContent: { alignItems: 'center', gap: 8, paddingVertical: spacing.lg },
});
