import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ActivityIndicator, Appbar, Button, Card, List, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../src/constants/themes';
import { getDownloadHistory } from '../src/services/api/extendedAPI';
import { getDocuments } from '../src/services/api/congolibsAPI';

export default function DownloadHistoryScreen() {
  const [items, setItems] = useState([]);
  const [names, setNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [history, documents] = await Promise.all([getDownloadHistory(), getDocuments().catch(() => [])]);
      const index = Object.fromEntries((documents || []).map((document) => [String(document.id), document.nom || 'Document']));
      setNames(index);
      setItems(history);
    } catch (requestError) {
      setError(requestError?.message || 'Impossible de charger l’historique.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <Appbar.Header style={styles.bar}>
        <Appbar.BackAction onPress={() => router.back()} accessibilityLabel="Retour" />
        <Appbar.Content title="Historique des téléchargements" />
      </Appbar.Header>
      {loading ? (
        <View style={styles.state}><ActivityIndicator animating color={colors.primaryDark} /><Text style={styles.muted}>Chargement…</Text></View>
      ) : error ? (
        <View style={styles.state}><Card mode="outlined" style={styles.card}><Card.Content style={styles.cardContent}><Text variant="titleMedium">Historique indisponible</Text><Text style={styles.muted}>{error}</Text><Button onPress={load}>Réessayer</Button></Card.Content></Card></View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item, index) => String(item?.id ?? `${item?.document}-${index}`)}
          contentContainerStyle={items.length ? styles.list : styles.emptyList}
          ListEmptyComponent={<Card mode="outlined" style={styles.card}><Card.Content style={styles.cardContent}><Text variant="titleMedium">Aucun téléchargement affiché</Text><Text style={styles.muted}>L’API n’a renvoyé aucun élément pour ce compte.</Text></Card.Content></Card>}
          renderItem={({ item }) => {
            const documentId = String(item?.document || '');
            const title = names[documentId] || `Document ${documentId.slice(0, 8)}`;
            const date = item?.date_telechargement ? new Date(item.date_telechargement).toLocaleString('fr-FR') : 'Date inconnue';
            return <List.Item title={title} description={date} left={(props) => <List.Icon {...props} icon="download-outline" color={colors.primaryDark} />} right={(props) => <List.Icon {...props} icon="chevron-right" />} onPress={() => documentId && router.push({ pathname: '/document/[id]', params: { id: documentId, name: title } })} accessibilityRole="button" />;
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  bar: { backgroundColor: colors.background },
  list: { paddingHorizontal: 12, paddingBottom: 24 },
  emptyList: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 12 },
  card: { width: '100%', backgroundColor: colors.surface, borderColor: colors.border },
  cardContent: { alignItems: 'center', gap: 12, paddingVertical: 20 },
  muted: { color: colors.textSecondary, textAlign: 'center' },
});
