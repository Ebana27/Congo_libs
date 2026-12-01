import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, Searchbar, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { colors } from '../../src/constants/themes';
import BookCard from '../../src/components/books/BookCard';
import { getDocuments } from '../../src/services/api/congolibsAPI';

const TYPES = [
  { value: '', label: 'Tous' },
  { value: 'livre', label: 'Livres' },
  { value: 'bac', label: 'BAC' },
  { value: 'concours', label: 'Concours' },
];
const asText = (value) => (Array.isArray(value) ? value[0] : value);

export default function LibraryScreen() {
  const params = useLocalSearchParams();
  const routeFilter = asText(params.filter) || asText(params.type) || '';
  const initialType = TYPES.some((item) => item.value === routeFilter) ? routeFilter : '';
  const [documents, setDocuments] = useState([]);
  const [activeType, setActiveType] = useState(initialType);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDocuments();
      setDocuments(Array.isArray(data) ? data.filter((item) => item && item.delete !== true) : []);
    } catch (requestError) {
      setDocuments([]);
      setError(requestError.message || 'Impossible de charger la bibliothèque.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  useEffect(() => {
    setActiveType(TYPES.some((item) => item.value === routeFilter) ? routeFilter : '');
  }, [routeFilter]);

  const filteredDocuments = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('fr-FR');
    return documents.filter((document) => {
      const matchesType = !activeType || document.type === activeType;
      const matchesTerm = !term || String(document.nom || '').toLocaleLowerCase('fr-FR').includes(term);
      return matchesType && matchesTerm;
    });
  }, [documents, activeType, search]);

  return (
    <View style={styles.container}>
      <Text variant="headlineSmall" style={styles.heading}>Bibliothèque</Text>
      <Text variant="bodyMedium" style={styles.subtitle}>
        Documents disponibles dans le catalogue public. Les filtres sont appliqués sur cet appareil.
      </Text>
      <Searchbar
        placeholder="Rechercher un titre…"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />
      <View style={styles.filters}>
        {TYPES.map((item) => (
          <Chip key={item.value || 'all'} selected={activeType === item.value} onPress={() => setActiveType(item.value)}>
            {item.label}
          </Chip>
        ))}
      </View>
      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator animating color={colors.primary} />
          <Text variant="bodyMedium" style={styles.subtitle}>Chargement des documents…</Text>
        </View>
      ) : error ? (
        <Card mode="outlined" style={styles.state}>
          <MaterialCommunityIcons name="cloud-alert-outline" size={38} color={colors.primary} />
          <Text variant="titleMedium">Catalogue indisponible</Text>
          <Text variant="bodyMedium" style={styles.subtitle}>{error}</Text>
          <Button onPress={loadDocuments}>Réessayer</Button>
        </Card>
      ) : (
        <FlatList
          style={styles.list}
          data={filteredDocuments}
          keyExtractor={(item, index) => String(item?.id ?? index)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={(
            <Text variant="bodySmall" style={styles.count}>
              {filteredDocuments.length} document{filteredDocuments.length === 1 ? '' : 's'}
            </Text>
          )}
          renderItem={({ item }) => (
            <BookCard id={item.id} name={item.nom || 'Document sans titre'} size="large" />
          )}
          ListEmptyComponent={(
            <Card mode="outlined" style={styles.empty}>
              <MaterialCommunityIcons name="book-open-variant" size={38} color={colors.primary} />
              <Text variant="titleMedium">Aucun document trouvé</Text>
              <Text variant="bodyMedium" style={styles.subtitle}>
                Essaie une autre recherche ou un autre type de document.
              </Text>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: 18, paddingHorizontal: 16 },
  heading: { marginBottom: 3 },
  subtitle: { color: colors.textSecondary, marginBottom: 14, textAlign: 'center' },
  search: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginBottom: 14 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  list: { flex: 1 },
  listContent: { paddingBottom: 24 },
  row: { justifyContent: 'space-between', marginBottom: 16 },
  count: { color: colors.textSecondary, marginBottom: 12 },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24, backgroundColor: colors.surface, borderColor: colors.border },
  empty: { alignItems: 'center', gap: 8, padding: 24, marginTop: 20, backgroundColor: colors.surface, borderColor: colors.border },
});
