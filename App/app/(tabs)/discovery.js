import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Menu, Searchbar, Text } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, fonts, radii, spacing } from '../../src/constants/themes';
import DocumentListItem from '../../src/components/books/DocumentListItem';
import { getDocuments } from '../../src/services/api/congolibsAPI';

const asText = (value) => (Array.isArray(value) ? value[0] : value || '');
const normalize = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr-FR');
const yearFor = (document) => String(document?.annee || document?.nom?.match(/\b(?:19|20)\d{2}\b/)?.[0] || '');

function matchesFilters(document, { query, terminale, mathematics, year, freeOnly }) {
  const name = normalize(document?.nom);
  const subject = normalize(document?.matiere);
  const level = normalize(document?.niveau);
  const term = normalize(query);
  if (term && !`${name} ${subject}`.includes(term)) return false;
  if (terminale && !level.includes('terminale') && !name.includes('terminale')) return false;
  if (mathematics && !`${name} ${subject}`.includes('mathematique')) return false;
  if (year && yearFor(document) !== year) return false;
  if (freeOnly && document?.gratuit !== true) return false;
  return true;
}

export default function DiscoveryScreen() {
  const params = useLocalSearchParams();
  const initialQuery = asText(params.q);
  const [query, setQuery] = useState(initialQuery);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [terminale, setTerminale] = useState(false);
  const [mathematics, setMathematics] = useState(false);
  const [freeOnly, setFreeOnly] = useState(false);
  const [year, setYear] = useState('');
  const [ascending, setAscending] = useState(false);
  const [yearMenuVisible, setYearMenuVisible] = useState(false);
  const [sortMenuVisible, setSortMenuVisible] = useState(false);

  const loadDocuments = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const data = await getDocuments();
      setDocuments((Array.isArray(data) ? data : []).filter((item) => item && item.delete !== true));
    } catch (requestError) {
      setError(requestError?.message || 'Impossible de charger les documents.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadDocuments(); }, [loadDocuments]);
  useEffect(() => { setQuery(initialQuery); }, [initialQuery]);

  const years = useMemo(
    () => [...new Set(documents.map(yearFor).filter(Boolean))].sort((a, b) => Number(b) - Number(a)),
    [documents],
  );
  const results = useMemo(() => documents
    .filter((document) => matchesFilters(document, { query, terminale, mathematics, year, freeOnly }))
    .sort((a, b) => {
      const difference = new Date(b.date_creation || 0) - new Date(a.date_creation || 0);
      return ascending ? -difference : difference;
    }), [documents, query, terminale, mathematics, year, freeOnly, ascending]);

  const filterPill = (label, selected, onPress, icon) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }} style={[styles.filterPill, selected && styles.filterPillSelected]}>
      <Text variant="labelSmall" style={[styles.filterText, selected && styles.filterTextSelected]}>{label}</Text>
      {icon ? <MaterialCommunityIcons name={icon} size={14} color={selected ? colors.primaryDark : colors.textSecondary} /> : null}
    </Pressable>
  );

  const emptyState = loading ? (
    <View style={styles.state}><ActivityIndicator animating color={colors.primary} /></View>
  ) : error ? (
    <Card mode="outlined" style={styles.stateCard}>
      <Card.Content style={styles.stateContent}>
        <Text variant="titleSmall">Catalogue indisponible</Text>
        <Text variant="bodySmall" style={styles.meta}>{error}</Text>
        <Button onPress={() => loadDocuments()}>Réessayer</Button>
      </Card.Content>
    </Card>
  ) : (
    <View style={styles.state}>
      <Text variant="titleSmall" style={styles.emptyTitle}>Aucun résultat</Text>
      <Text variant="bodySmall" style={styles.meta}>Aucun document ne correspond aux filtres sélectionnés.</Text>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.container}>
        <Searchbar
          placeholder="Rechercher un sujet, un livre…"
          value={query}
          onChangeText={setQuery}
          style={styles.search}
          inputStyle={styles.searchInput}
          iconColor={colors.textSecondary}
          autoFocus={false}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {filterPill('Terminale', terminale, () => setTerminale((value) => !value))}
          {filterPill('Mathématiques', mathematics, () => setMathematics((value) => !value))}
          <Menu
            visible={yearMenuVisible}
            onDismiss={() => setYearMenuVisible(false)}
            anchor={filterPill(year || 'Année', Boolean(year), () => setYearMenuVisible(true), 'chevron-down')}
          >
            {year ? <Menu.Item onPress={() => { setYear(''); setYearMenuVisible(false); }} title="Toutes les années" /> : null}
            {years.map((item) => <Menu.Item key={item} onPress={() => { setYear(item); setYearMenuVisible(false); }} title={item} />)}
          </Menu>
          {filterPill('Gratuit', freeOnly, () => setFreeOnly((value) => !value))}
        </ScrollView>

        <FlatList
          data={results}
          keyExtractor={(item, index) => String(item?.id ?? index)}
          renderItem={({ item }) => <DocumentListItem document={item} />}
          contentContainerStyle={results.length ? styles.results : styles.emptyResults}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadDocuments(true)} tintColor={colors.primary} colors={[colors.primary]} />}
          ListHeaderComponent={(
            <View style={styles.resultHeading}>
              <Text variant="bodySmall" style={styles.meta}>{results.length} résultat{results.length === 1 ? '' : 's'}</Text>
              <Menu
                visible={sortMenuVisible}
                onDismiss={() => setSortMenuVisible(false)}
                anchor={(
                  <Pressable onPress={() => setSortMenuVisible(true)} accessibilityRole="button" style={styles.sortButton}>
                    <Text variant="labelSmall" style={styles.sortLabel}>{ascending ? 'Plus anciens' : 'Plus récents'}</Text>
                    <MaterialCommunityIcons name="chevron-down" size={15} color={colors.text} />
                  </Pressable>
                )}
              >
                <Menu.Item onPress={() => { setAscending(false); setSortMenuVisible(false); }} title="Plus récents" />
                <Menu.Item onPress={() => { setAscending(true); setSortMenuVisible(false); }} title="Plus anciens" />
              </Menu>
            </View>
          )}
          ListEmptyComponent={emptyState}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 18, paddingTop: 4 },
  search: { minHeight: 49, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, marginBottom: spacing.sm, elevation: 0 },
  searchInput: { minHeight: 44, fontSize: 14 },
  filters: { gap: 8, paddingVertical: 7, paddingRight: 12 },
  filterPill: { minHeight: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 12, borderRadius: radii.pill, backgroundColor: '#F1F3F1' },
  filterPillSelected: { backgroundColor: colors.primaryLight },
  filterText: { color: colors.text },
  filterTextSelected: { color: colors.primaryDark },
  results: { paddingTop: spacing.sm, paddingBottom: 24 },
  emptyResults: { flexGrow: 1, paddingTop: spacing.sm, paddingBottom: 24 },
  resultHeading: { minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  sortButton: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 6, paddingLeft: 8 },
  sortLabel: { color: colors.text, fontFamily: fonts.poppinsMedium },
  meta: { color: colors.textSecondary, lineHeight: 19 },
  state: { flex: 1, minHeight: 190, justifyContent: 'center', alignItems: 'center', gap: 9, padding: 22 },
  stateCard: { backgroundColor: colors.surface, borderColor: colors.border, marginTop: spacing.md },
  stateContent: { alignItems: 'center', gap: 8 },
  emptyTitle: { color: colors.text },
});
