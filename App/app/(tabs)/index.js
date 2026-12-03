import { useCallback, useEffect, useMemo, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, spacing } from '../../src/constants/themes';
import BookCard from '../../src/components/books/BookCard';
import { getDocuments } from '../../src/services/api/congolibsAPI';

const TYPE_LABELS = { livre: 'Livre', bac: "Examen d’État", concours: 'Concours' };

const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
};

function FeaturedDocument({ document }) {
  if (!document) return null;
  const label = TYPE_LABELS[document.type] || 'Document';
  const date = formatDate(document.date_creation);
  return (
    <Card mode="contained" onPress={() => router.push({ pathname: '/document/[id]', params: { id: document.id, name: document.nom } })} style={styles.featured}>
      <Card.Content style={styles.featuredContent}>
        <View style={styles.featuredCover}>
          <MaterialCommunityIcons name="book-open-page-variant-outline" size={30} color={colors.primaryDark} />
        </View>
        <View style={styles.featuredCopy}>
          <Text variant="labelSmall" style={styles.kicker}>DERNIER AJOUT</Text>
          <Text variant="titleMedium" numberOfLines={2} style={styles.featuredTitle}>{document.nom || 'Document sans titre'}</Text>
          <Text variant="bodySmall" style={styles.meta}>{label}{date ? ` · ${date}` : ''}</Text>
          <Text variant="labelMedium" style={styles.openLabel}>Ouvrir le document</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.primaryDark} />
      </Card.Content>
    </Card>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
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
      setError(requestError?.message || 'Le catalogue est momentanément indisponible.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadDocuments(); }, [loadDocuments]);

  const featured = documents[0] || null;
  const examDocuments = useMemo(() => documents.filter((item) => item.type === 'bac').slice(0, 6), [documents]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, 12) + 6 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadDocuments(true)} tintColor={colors.primary} colors={[colors.primary]} />}
    >
      <View style={styles.topbar}>
        <Text variant="titleMedium" style={styles.brand}>CONGOLIBS</Text>
        <View style={styles.topActions}>
          <IconButton icon="magnify" size={22} onPress={() => router.push('/search')} accessibilityLabel="Rechercher" />
          <IconButton icon="bell-outline" size={21} onPress={() => router.push('/notifications')} accessibilityLabel="Notifications" />
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text variant="titleLarge" style={styles.heading}>À découvrir</Text>
          <Text variant="bodySmall" style={styles.meta}>Un document récemment ajouté au catalogue</Text>
        </View>
        <Button compact mode="text" onPress={() => router.push('/library')}>Tout voir</Button>
      </View>

      {loading ? (
        <View style={styles.state}><ActivityIndicator animating color={colors.primary} /><Text style={styles.meta}>Chargement du catalogue…</Text></View>
      ) : error ? (
        <Card mode="outlined" style={styles.stateCard}><Card.Content style={styles.stateContent}><Text variant="titleSmall">Catalogue indisponible</Text><Text variant="bodySmall" style={styles.meta}>{error}</Text><Button onPress={() => loadDocuments()}>Réessayer</Button></Card.Content></Card>
      ) : featured ? (
        <FeaturedDocument document={featured} />
      ) : (
        <Card mode="outlined" style={styles.stateCard}><Card.Content style={styles.stateContent}><Text variant="titleSmall">Aucun document disponible</Text><Text variant="bodySmall" style={styles.meta}>Les nouveaux documents apparaîtront ici.</Text></Card.Content></Card>
      )}

      <View style={[styles.sectionHeading, styles.examHeading]}>
        <View>
          <Text variant="titleLarge" style={styles.heading}>Examen d’État</Text>
          <Text variant="bodySmall" style={styles.meta}>Annales et documents de révision</Text>
        </View>
        <Button compact mode="text" onPress={() => router.push({ pathname: '/library', params: { type: 'bac' } })}>Voir tout</Button>
      </View>

      {loading ? null : examDocuments.length ? (
        <View style={styles.grid}>
          {examDocuments.map((document) => (
            <View key={document.id} style={styles.gridSlot}>
              <BookCard id={document.id} name={document.nom || 'Document sans titre'} size="grid" badge="BAC" />
            </View>
          ))}
        </View>
      ) : (
        <Card mode="outlined" style={styles.emptyCategory}>
          <Card.Content style={styles.emptyContent}>
            <MaterialCommunityIcons name="school-outline" size={24} color={colors.primaryDark} />
            <Text variant="bodyMedium" style={styles.meta}>Aucun document d’examen n’est encore disponible.</Text>
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 18, paddingBottom: 28 },
  topbar: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  brand: { color: colors.primaryDark, letterSpacing: 0.7 },
  topActions: { flexDirection: 'row', alignItems: 'center', marginRight: -8 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: spacing.sm },
  heading: { color: colors.text },
  meta: { color: colors.textSecondary, lineHeight: 19 },
  featured: { borderRadius: 16, backgroundColor: colors.primaryLight, marginBottom: spacing.lg },
  featuredContent: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  featuredCover: { width: 78, height: 92, borderRadius: 10, backgroundColor: '#D9EBDD', alignItems: 'center', justifyContent: 'center' },
  featuredCopy: { flex: 1, gap: 4 },
  kicker: { color: colors.primaryDark, letterSpacing: 0.6 },
  featuredTitle: { color: colors.text, lineHeight: 22 },
  openLabel: { color: colors.primaryDark, marginTop: 3 },
  state: { minHeight: 130, alignItems: 'center', justifyContent: 'center', gap: 9, padding: 20 },
  stateCard: { backgroundColor: colors.surface, borderColor: colors.border, marginBottom: spacing.lg },
  stateContent: { alignItems: 'center', gap: 7, paddingVertical: 14 },
  examHeading: { marginTop: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  gridSlot: { width: '48%' },
  emptyCategory: { borderColor: colors.border, backgroundColor: colors.surface },
  emptyContent: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
