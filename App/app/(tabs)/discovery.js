import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, Searchbar, Text } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import { colors, spacing } from '../../src/constants/themes';
import DocumentListItem from '../../src/components/books/DocumentListItem';
import { getDocuments } from '../../src/services/api/congolibsAPI';

const TYPES = [
  { value: '', label: 'Tout' },
  { value: 'bac', label: 'BAC' },
  { value: 'concours', label: 'Concours' },
  { value: 'livre', label: 'Livres' },
];
const asText = (value) => (Array.isArray(value) ? value[0] : value || '');

export default function DiscoveryScreen() {
  const params = useLocalSearchParams();
  const initialQuery = asText(params.q);
  const initialType = asText(params.type);
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState(TYPES.some((item) => item.value === initialType) ? initialType : '');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDocuments = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const data = await getDocuments();
      const visible = (Array.isArray(data) ? data : []).filter((item) => item && item.delete !== true);
      visible.sort((a, b) => new Date(b.date_creation || 0) - new Date(a.date_creation || 0));
      setDocuments(visible);
    } catch (requestError) {
      setError(requestError?.message || 'Impossible de charger les documents.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadDocuments(); }, [loadDocuments]);
  useEffect(() => { setQuery(initialQuery); }, [initialQuery]);
  useEffect(() => { setType(TYPES.some((item) => item.value === initialType) ? initialType : ''); }, [initialType]);

  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('fr-FR');
    return documents.filter((document) => {
      const matchesType = !type || document.type === type;
      const matchesName = !term || String(document.nom || '').toLocaleLowerCase('fr-FR').includes(term);
      return matchesType && matchesName;
    });
  }, [documents, query, type]);

  const emptyState = loading ? (
    <View style={styles.state}><ActivityIndicator animating color={colors.primary} /><Text style={styles.meta}>Chargement du catalogue…</Text></View>
  ) : error ? (
    <Card mode="outlined" style={styles.stateCard}><Card.Content style={styles.stateContent}><Text variant="titleSmall">Catalogue indisponible</Text><Text variant="bodySmall" style={styles.meta}>{error}</Text><Button onPress={() => loadDocuments()}>Réessayer</Button></Card.Content></Card>
  ) : (
    <View style={styles.state}><Text variant="titleSmall" style={styles.emptyTitle}>Aucun résultat</Text><Text variant="bodySmall" style={styles.meta}>Modifie le mot-clé ou la catégorie pour poursuivre.</Text></View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text variant="headlineSmall" style={styles.title}>Explorer</Text>
        <Text variant="bodySmall" style={styles.meta}>Parcours les documents disponibles</Text>
      </View>
      <Searchbar
        placeholder="Rechercher un sujet, un livre…"
        value={query}
        onChangeText={setQuery}
        style={styles.search}
        inputStyle={styles.searchInput}
        autoFocus={false}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {TYPES.map((item) => (
          <Chip key={item.value || 'all'} compact selected={type === item.value} onPress={() => setType(item.value)} style={type === item.value ? styles.selectedChip : styles.chip}>
            {item.label}
          </Chip>
        ))}
      </ScrollView>
      <FlatList
        data={results}
        keyExtractor={(item, index) => String(item?.id ?? index)}
        renderItem={({ item }) => <DocumentListItem document={item} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={results.length ? styles.results : styles.emptyResults}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadDocuments(true)} tintColor={colors.primary} colors={[colors.primary]} />}
        ListHeaderComponent={results.length ? (
          <View style={styles.resultHeading}><Text variant="bodySmall" style={styles.meta}>{results.length} document{results.length === 1 ? '' : 's'}</Text><Text variant="labelSmall" style={styles.sortLabel}>Plus récents</Text></View>
        ) : null}
        ListEmptyComponent={emptyState}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 18, paddingTop: spacing.md },
  heading: { marginBottom: spacing.md, gap: 3 },
  title: { color: colors.text },
  meta: { color: colors.textSecondary, lineHeight: 19 },
  search: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, marginBottom: spacing.md },
  searchInput: { minHeight: 46 },
  filters: { gap: 8, paddingRight: 10, paddingBottom: spacing.sm },
  chip: { backgroundColor: colors.surface, borderColor: colors.border },
  selectedChip: { backgroundColor: colors.primaryLight },
  results: { paddingTop: spacing.sm, paddingBottom: 24 },
  emptyResults: { flexGrow: 1, paddingTop: spacing.sm, paddingBottom: 24 },
  resultHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  sortLabel: { color: colors.text },
  separator: { height: 10 },
  state: { flex: 1, minHeight: 190, justifyContent: 'center', alignItems: 'center', gap: 9, padding: 22 },
  stateCard: { backgroundColor: colors.surface, borderColor: colors.border, marginTop: spacing.md },
  stateContent: { alignItems: 'center', gap: 8 },
  emptyTitle: { color: colors.text },
});
