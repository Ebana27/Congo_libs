import { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Card, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, fonts, radii, spacing } from '../../src/constants/themes';
import BookCard from '../../src/components/books/BookCard';
import { getDocuments } from '../../src/services/api/congolibsAPI';

const COVER_IMAGE = require('../../assets/images/books/congolibs-sample-cover.jpg');
const FILTERS = [
  { value: '', label: 'Tous' },
  { value: 'bepc', label: 'BEPC' },
  { value: 'bac', label: 'BAC' },
  { value: 'concours', label: 'Concours' },
  { value: 'livre', label: 'Livres' },
  { value: 'fac', label: 'Fac' },
];
const TYPE_LABELS = { livre: 'Livre', bac: 'Sujet', concours: 'Concours' };
const normalize = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr-FR');

function matchesFilter(document, value) {
  if (!value) return true;
  const name = normalize(document?.nom);
  if (value === 'bepc') return name.includes('bepc');
  if (value === 'bac') return (document?.type === 'bac' && !name.includes('bepc')) || name.includes('bac');
  if (value === 'concours') return document?.type === 'concours' || name.includes('concours');
  if (value === 'livre') return document?.type === 'livre';
  if (value === 'fac') return name.includes('fac') || name.includes('universite');
  return false;
}

function openDocument(document) {
  router.push({ pathname: '/document/[id]', params: { id: document.id, name: document.nom } });
}

function FeaturedDocument({ document }) {
  if (!document) return null;
  const typeLabel = TYPE_LABELS[document.type];
  const subject = [document.matiere, document.serie ? `Série ${document.serie}` : null].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={() => openDocument(document)}
      accessibilityRole="button"
      accessibilityLabel={`Lire ${document.nom || 'ce document'}`}
      style={({ pressed }) => [styles.featuredPressable, pressed && styles.pressed]}
    >
      <Card mode="contained" style={styles.featured}>
        <Card.Content style={styles.featuredContent}>
          <Image source={COVER_IMAGE} style={styles.featuredCover} resizeMode="cover" accessibilityLabel="Illustration de couverture CongoLibs" />
          <View style={styles.featuredCopy}>
            <View style={styles.tags}>
              {document.gratuit === true ? <Text style={styles.tag}>Gratuit</Text> : null}
              {typeLabel ? <Text style={styles.tag}>{typeLabel}</Text> : null}
            </View>
            <Text variant="titleMedium" numberOfLines={2} style={styles.featuredTitle}>{document.nom || 'Document sans titre'}</Text>
            {subject ? <Text variant="bodySmall" numberOfLines={1} style={styles.meta}>{subject}</Text> : null}
            <View style={styles.readButton}><Text variant="labelLarge" style={styles.readButtonText}>Lire</Text></View>
          </View>
        </Card.Content>
      </Card>
    </Pressable>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [documents, setDocuments] = useState([]);
  const [activeFilter, setActiveFilter] = useState('');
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
      setError(requestError?.message || 'Le catalogue est momentanément indisponible.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadDocuments(); }, [loadDocuments]);

  const filteredDocuments = useMemo(
    () => documents.filter((item) => matchesFilter(item, activeFilter)),
    [documents, activeFilter],
  );
  const featured = useMemo(
    () => [...filteredDocuments].sort((a, b) => new Date(b.date_creation || 0) - new Date(a.date_creation || 0))[0] || null,
    [filteredDocuments],
  );
  const consulted = useMemo(
    () => filteredDocuments.filter((item) => item.id !== featured?.id).slice(0, 6),
    [filteredDocuments, featured],
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, 12) + 2 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadDocuments(true)} tintColor={colors.primary} colors={[colors.primary]} />}
    >
      <View style={styles.topbar}>
        <Text style={styles.brand}>CongoLibs</Text>
        <View style={styles.topActions}>
          <Pressable onPress={() => router.push('/(tabs)/discovery')} accessibilityRole="button" accessibilityLabel="Rechercher" style={styles.topAction}>
            <MaterialCommunityIcons name="magnify" size={23} color={colors.text} />
          </Pressable>
          <Pressable onPress={() => router.push('/(tabs)/profil')} accessibilityRole="button" accessibilityLabel="Profil" style={styles.avatar}>
            <MaterialCommunityIcons name="account-outline" size={22} color={colors.text} />
          </Pressable>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {FILTERS.map((item) => {
          const selected = activeFilter === item.value;
          return (
            <Pressable
              key={item.value || 'all'}
              onPress={() => setActiveFilter(item.value)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.filterPill, selected && styles.filterPillSelected]}
            >
              <Text variant="labelMedium" style={[styles.filterText, selected && styles.filterTextSelected]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.sectionHeading}><Text variant="titleLarge" style={styles.heading}>Dernier ajout</Text></View>
      {loading ? (
        <View style={styles.state}><ActivityIndicator animating color={colors.primary} /></View>
      ) : error ? (
        <View style={styles.state}><Text variant="bodySmall" style={styles.meta}>{error}</Text></View>
      ) : featured ? (
        <FeaturedDocument document={featured} />
      ) : (
        <View style={styles.state}><Text variant="bodySmall" style={styles.meta}>Aucun document disponible.</Text></View>
      )}

      <View style={[styles.sectionHeading, styles.consultedHeading]}>
        <Text variant="titleLarge" style={styles.heading}>Les plus consultés</Text>
        <Pressable onPress={() => router.push('/(tabs)/discovery')} accessibilityRole="button"><Text variant="labelMedium" style={styles.viewAll}>Voir tout</Text></Pressable>
      </View>

      {consulted.length ? (
        <View style={styles.bookGrid}>
          {consulted.map((document) => (
            <BookCard key={document.id} id={document.id} name={document.nom || 'Document sans titre'} subtitle={document.matiere || ''} size="homeGrid" />
          ))}
        </View>
      ) : !loading && !error ? (
        <View style={styles.emptyGrid}><Text variant="bodySmall" style={styles.meta}>Aucun autre document.</Text></View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 18, paddingBottom: 28 },
  topbar: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  brand: { color: '#22B514', fontFamily: fonts.poppinsSemiBold, fontSize: 21, letterSpacing: -0.4 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  topAction: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F1F3F1', alignItems: 'center', justifyContent: 'center' },
  filters: { gap: 8, paddingVertical: spacing.sm, paddingRight: 10, marginBottom: spacing.md },
  filterPill: { minHeight: 34, paddingHorizontal: 15, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F3F1' },
  filterPillSelected: { backgroundColor: '#111111' },
  filterText: { color: colors.text },
  filterTextSelected: { color: '#FFFFFF' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  heading: { color: colors.text, fontFamily: fonts.poppinsSemiBold, fontSize: 19 },
  consultedHeading: { marginTop: spacing.md, marginBottom: spacing.md },
  viewAll: { color: colors.primaryDark },
  featuredPressable: { marginBottom: spacing.sm },
  pressed: { opacity: 0.82 },
  featured: { borderRadius: 17, backgroundColor: colors.primaryLight },
  featuredContent: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 14, paddingVertical: 13 },
  featuredCover: { width: 98, height: 132, borderRadius: 9, backgroundColor: colors.surface },
  featuredCopy: { flex: 1, alignItems: 'flex-start', gap: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { overflow: 'hidden', borderRadius: radii.pill, backgroundColor: '#FFFFFF', color: colors.text, paddingHorizontal: 9, paddingVertical: 4, fontSize: 11 },
  featuredTitle: { color: colors.text, fontFamily: fonts.poppinsSemiBold, lineHeight: 22 },
  meta: { color: colors.textSecondary, lineHeight: 19 },
  readButton: { minWidth: 74, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: colors.primary, paddingHorizontal: 15, paddingVertical: 7, marginTop: 1 },
  readButtonText: { color: '#0B2B07', fontFamily: fonts.poppinsSemiBold },
  state: { minHeight: 112, alignItems: 'center', justifyContent: 'center', padding: 18 },
  bookGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  emptyGrid: { minHeight: 72, justifyContent: 'center' },
});
