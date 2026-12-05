import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Appbar, Button, Card, Chip, Searchbar, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { colors, spacing } from '../src/constants/themes';
import DocumentListItem from '../src/components/books/DocumentListItem';
import { getDocuments } from '../src/services/api/congolibsAPI';

const TYPES = [
  { value: '', label: 'Tout' },
  { value: 'livre', label: 'Livres' },
  { value: 'bac', label: 'BAC' },
  { value: 'concours', label: 'Concours' },
];
const asText = (value) => (Array.isArray(value) ? value[0] : value || '');

export default function SearchScreen() {
  const params = useLocalSearchParams();
  const initialQuery = asText(params.q);
  const initialType = asText(params.type);
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState(TYPES.some((item) => item.value === initialType) ? initialType : '');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDocuments();
      setDocuments((Array.isArray(data) ? data : []).filter((item) => item && item.delete !== true));
    } catch (requestError) {
      setError(requestError?.message || 'Impossible de charger les documents.');
    } finally {
      setLoading(false);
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
    <View style={styles.state}><ActivityIndicator animating color={colors.primary} /><Text style={styles.meta}>Chargement…</Text></View>
  ) : error ? (
    <Card mode="outlined" style={styles.stateCard}><Card.Content style={styles.stateContent}><MaterialCommunityIcons name="cloud-alert-outline" size={26} color={colors.primaryDark} /><Text variant="titleSmall">Recherche indisponible</Text><Text style={styles.meta}>{error}</Text><Button onPress={loadDocuments}>Réessayer</Button></Card.Content></Card>
  ) : (
    <View style={styles.state}><MaterialCommunityIcons name="magnify" size={30} color={colors.primaryDark} /><Text variant="titleSmall">Aucun résultat</Text><Text style={styles.meta}>Modifie le mot-clé ou la catégorie.</Text></View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <Appbar.Header style={styles.appbar}>
        <Appbar.BackAction onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/discovery'))} accessibilityLabel="Retour" />
        <Appbar.Content title="Explorer" titleStyle={styles.appbarTitle} />
      </Appbar.Header>
      <View style={styles.content}>
        <Searchbar
          placeholder="Rechercher un sujet, un livre…"
          value={query}
          onChangeText={setQuery}
          style={styles.search}
          inputStyle={styles.searchInput}
          autoFocus={false}
        />
        <View style={styles.filterFrame}>
          <View style={styles.filters}>
            {TYPES.map((item) => (
              <Chip key={item.value || 'all'} compact selected={type === item.value} onPress={() => setType(item.value)}>{item.label}</Chip>
            ))}
          </View>
        </View>
        <FlatList
          data={results}
          keyExtractor={(item, index) => String(item?.id ?? index)}
          renderItem={({ item }) => <DocumentListItem document={item} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={results.length ? styles.results : styles.emptyResults}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={results.length ? <Text variant="bodySmall" style={styles.count}>{results.length} résultat{results.length === 1 ? '' : 's'}</Text> : null}
          ListEmptyComponent={emptyState}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  appbar: { backgroundColor: colors.background },
  appbarTitle: { color: colors.text },
  content: { flex: 1, paddingHorizontal: 18 },
  search: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, marginTop: 4 },
  searchInput: { minHeight: 48 },
  filterFrame: { marginTop: spacing.md, marginBottom: spacing.sm },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  results: { paddingTop: spacing.sm, paddingBottom: 24 },
  emptyResults: { flexGrow: 1, paddingTop: spacing.sm, paddingBottom: 24 },
  count: { color: colors.textSecondary, marginBottom: spacing.sm },
  separator: { height: 9 },
  state: { flex: 1, minHeight: 190, justifyContent: 'center', alignItems: 'center', gap: 9, padding: 22 },
  stateCard: { backgroundColor: colors.surface, borderColor: colors.border, marginTop: spacing.md },
  stateContent: { alignItems: 'center', gap: 8 },
  meta: { color: colors.textSecondary, textAlign: 'center', lineHeight: 19 },
});
