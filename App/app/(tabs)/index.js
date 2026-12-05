import { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Card, IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, radii, spacing } from '../../src/constants/themes';
import BookCard from '../../src/components/books/BookCard';
import { getDocuments } from '../../src/services/api/congolibsAPI';

const COVER_IMAGE = require('../../assets/images/books/congolibs-sample-cover.jpg');
const FILTERS = [
  { value: '', label: 'Tout' },
  { value: 'livre', label: 'Livres' },
  { value: 'bac', label: 'BAC' },
  { value: 'concours', label: 'Concours' },
];
const TYPE_LABELS = { livre: 'Livre', bac: 'Examen', concours: 'Concours' };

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
    <Pressable
      onPress={() => router.push({ pathname: '/document/[id]', params: { id: document.id, name: document.nom } })}
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir ${document.nom || 'ce document'}`}
      style={({ pressed }) => [styles.featuredPressable, pressed && styles.pressed]}
    >
      <Card mode="contained" style={styles.featured}>
        <Card.Content style={styles.featuredContent}>
          <Image source={COVER_IMAGE} style={styles.featuredCover} resizeMode="cover" />
          <View style={styles.featuredCopy}>
            <Text variant="labelSmall" style={styles.kicker}>DERNIER AJOUT</Text>
            <Text variant="titleMedium" numberOfLines={2} style={styles.featuredTitle}>{document.nom || 'Document sans titre'}</Text>
            <Text variant="bodySmall" numberOfLines={1} style={styles.meta}>{label}{date ? ` · ${date}` : ''}</Text>
            <Text variant="labelMedium" style={styles.openLabel}>Ouvrir le document</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={colors.primaryDark} />
        </Card.Content>
      </Card>
    </Pressable>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [documents, setDocuments] = useState([]);
  const [activeType, setActiveType] = useState('');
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

  const filteredDocuments = useMemo(
    () => activeType ? documents.filter((item) => item.type === activeType) : documents,
    [documents, activeType],
  );
  const featured = filteredDocuments[0] || null;
  const recentDocuments = filteredDocuments.slice(1, 7);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, 12) + 4 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadDocuments(true)} tintColor={colors.primary} colors={[colors.primary]} />}
    >
      <View style={styles.topbar}>
        <Text variant="headlineSmall" style={styles.brand}>CongoLibs</Text>
        <View style={styles.topActions}>
          <IconButton icon="magnify" size={23} onPress={() => router.push('/search')} accessibilityLabel="Rechercher un document" />
          <IconButton icon="bell-outline" size={22} onPress={() => router.push('/notifications')} accessibilityLabel="Notifications" />
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {FILTERS.map((item) => {
          const selected = activeType === item.value;
          return (
            <Pressable
              key={item.value || 'all'}
              onPress={() => setActiveType(item.value)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.filterPill, selected && styles.filterPillSelected]}
            >
              <Text variant="labelMedium" style={[styles.filterText, selected && styles.filterTextSelected]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.sectionHeading}>
        <View style={styles.headingCopy}>
          <Text variant="titleLarge" style={styles.heading}>À découvrir</Text>
          <Text variant="bodySmall" style={styles.meta}>Des ressources pour apprendre et réviser</Text>
        </View>
        <Button compact mode="text" onPress={() => router.push({ pathname: '/(tabs)/discovery', params: activeType ? { type: activeType } : {} })}>Explorer</Button>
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

      <View style={[styles.sectionHeading, styles.recentHeading]}>
        <View style={styles.headingCopy}>
          <Text variant="titleLarge" style={styles.heading}>Ressources récentes</Text>
          <Text variant="bodySmall" style={styles.meta}>Les documents disponibles dans le catalogue</Text>
        </View>
        <Button compact mode="text" onPress={() => router.push('/(tabs)/discovery')}>Tout voir</Button>
      </View>

      {loading ? null : recentDocuments.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bookRail}>
          {recentDocuments.map((document) => (
            <BookCard key={document.id} id={document.id} name={document.nom || 'Document sans titre'} size="medium" badge={TYPE_LABELS[document.type]} />
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyRail}>
          <MaterialCommunityIcons name="bookshelf" size={23} color={colors.primaryDark} />
          <Text variant="bodySmall" style={styles.meta}>{filteredDocuments.length ? 'Il n’y a pas encore d’autre document dans cette sélection.' : 'Les documents ajoutés apparaîtront ici.'}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 18, paddingBottom: 30 },
  topbar: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  brand: { color: colors.primaryDark, fontWeight: '700', letterSpacing: -0.4 },
  topActions: { flexDirection: 'row', alignItems: 'center', marginRight: -8 },
  filters: { gap: 8, paddingVertical: spacing.sm, paddingRight: 10, marginBottom: spacing.md },
  filterPill: { minHeight: 34, paddingHorizontal: 15, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEF1EE' },
  filterPillSelected: { backgroundColor: colors.text },
  filterText: { color: colors.text },
  filterTextSelected: { color: colors.surface },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: spacing.sm },
  headingCopy: { flex: 1, gap: 2 },
  heading: { color: colors.text },
  meta: { color: colors.textSecondary, lineHeight: 19 },
  featuredPressable: { marginBottom: spacing.lg },
  pressed: { opacity: 0.8 },
  featured: { borderRadius: radii.lg, backgroundColor: colors.primaryLight },
  featuredContent: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 12 },
  featuredCover: { width: 88, height: 116, borderRadius: 10, backgroundColor: colors.surface },
  featuredCopy: { flex: 1, gap: 5 },
  kicker: { color: colors.primaryDark, letterSpacing: 0.8 },
  featuredTitle: { color: colors.text, lineHeight: 22 },
  openLabel: { color: colors.primaryDark, marginTop: 2 },
  state: { minHeight: 140, alignItems: 'center', justifyContent: 'center', gap: 9, padding: 20 },
  stateCard: { backgroundColor: colors.surface, borderColor: colors.border, marginBottom: spacing.lg },
  stateContent: { alignItems: 'center', gap: 7, paddingVertical: 14 },
  recentHeading: { marginTop: spacing.sm, marginBottom: spacing.md },
  bookRail: { paddingBottom: spacing.sm, paddingRight: 5 },
  emptyRail: { minHeight: 90, borderRadius: radii.md, backgroundColor: colors.surface, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
