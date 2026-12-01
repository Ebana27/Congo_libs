import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Card,
  Dialog,
  Portal,
  Searchbar,
  SegmentedButtons,
  Text,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { colors } from '../src/constants/themes';
import BookCard from '../src/components/books/BookCard';
import { getDocuments } from '../src/services/api/congolibsAPI';

const TYPES = [
  { value: '', label: 'Tous' },
  { value: 'livre', label: 'Livres' },
  { value: 'concours', label: 'Concours' },
  { value: 'bac', label: 'BAC' },
];
const asText = (value) => (Array.isArray(value) ? value[0] : value);

export default function SearchScreen() {
  const params = useLocalSearchParams();
  const initialQuery = asText(params.q) || '';
  const initialType = asText(params.type) || '';
  const [input, setInput] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState(TYPES.some((item) => item.value === initialType) ? initialType : '');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [aiVisible, setAiVisible] = useState(false);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDocuments();
      setDocuments(Array.isArray(data) ? data.filter((item) => item && item.delete !== true) : []);
    } catch (e) {
      setDocuments([]);
      setError(e.message || 'Recherche impossible pour le moment.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  useEffect(() => {
    setInput(initialQuery);
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setType(TYPES.some((item) => item.value === initialType) ? initialType : '');
  }, [initialType]);

  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('fr-FR');
    return documents.filter((document) => {
      const matchesType = !type || document.type === type;
      const matchesTerm = !term || String(document.nom || '').toLocaleLowerCase('fr-FR').includes(term);
      return matchesType && matchesTerm;
    });
  }, [documents, query, type]);

  const submit = () => setQuery(input.trim());

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Button
          compact
          icon="arrow-left"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/library'))}
        >
          Retour
        </Button>
        <Text variant="titleLarge">Recherche</Text>
        <View style={styles.headerSpacer} />
      </View>
      <Searchbar
        placeholder="Rechercher un cours, une annale…"
        value={input}
        onChangeText={setInput}
        onSubmitEditing={submit}
        onIconPress={submit}
        returnKeyType="search"
        style={styles.search}
      />
      <View style={styles.actions}>
        <SegmentedButtons value={type} onValueChange={setType} buttons={TYPES} style={styles.segments} />
        <Button mode="outlined" icon="creation-outline" onPress={() => setAiVisible(true)}>
          IA
        </Button>
      </View>
      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator size="large" animating color={colors.primary} />
          <Text variant="bodyMedium" style={styles.muted}>Chargement des documents…</Text>
        </View>
      ) : error ? (
        <Card mode="outlined" style={styles.state}>
          <MaterialCommunityIcons name="cloud-alert-outline" size={36} color={colors.primary} />
          <Text variant="titleMedium">Recherche indisponible</Text>
          <Text variant="bodyMedium" style={styles.muted}>{error}</Text>
          <Button onPress={loadDocuments}>Réessayer</Button>
        </Card>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item, index) => String(item?.id ?? index)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={(
            <Text variant="bodyMedium" style={styles.count}>
              {results.length} résultat{results.length > 1 ? 's' : ''}{query ? ` pour « ${query} »` : ''}
              {' · filtrés sur les documents reçus'}
            </Text>
          )}
          renderItem={({ item }) => (
            <BookCard id={item.id} name={item.nom || 'Document sans titre'} size="large" />
          )}
          ListEmptyComponent={(
            <View style={styles.empty}>
              <MaterialCommunityIcons name="magnify" size={38} color={colors.primary} />
              <Text variant="titleMedium">Aucun résultat</Text>
              <Text variant="bodyMedium" style={styles.muted}>Essaie un autre mot-clé ou change de filtre.</Text>
            </View>
          )}
        />
      )}
      <Portal>
        <Dialog visible={aiVisible} onDismiss={() => setAiVisible(false)}>
          <Dialog.Title>Bientôt disponible</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              La recherche IA n&apos;est pas encore disponible sur Congolibs. Utilise la recherche classique pour le moment.
          </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setAiVisible(false)}>J’ai compris</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  headerSpacer: { width: 66 },
  search: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, marginVertical: 8 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 8 },
  segments: { flex: 1 },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 22, backgroundColor: colors.surface, borderColor: colors.border },
  muted: { color: colors.textSecondary, textAlign: 'center' },
  row: { justifyContent: 'space-between', marginBottom: 16 },
  list: { paddingBottom: 24 },
  count: { marginVertical: 14, color: colors.textSecondary },
  empty: { alignItems: 'center', gap: 8, padding: 25, marginTop: 24 },
});
