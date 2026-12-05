import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Appbar, Button, Chip, IconButton, Snackbar, Text } from 'react-native-paper';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import BookCard from '../../src/components/books/BookCard';
import { colors, fonts, radii, spacing } from '../../src/constants/themes';
import { getCall, getDocuments } from '../../src/services/api/congolibsAPI';
import { downloadDocumentWithLicense } from '../../src/services/api/extendedAPI';
import { logStep, logWarn } from '../../src/utils/logger';

const COVER_IMAGE = require('../../assets/images/books/congolibs-sample-cover.jpg');
const TYPE_LABELS = { livre: 'Livre', concours: 'Concours', bac: 'Sujet d’examen' };
const asString = (value) => (Array.isArray(value) ? value[0] : value || '');

function BottomNavigation({ bottomInset }) {
  const tabs = [
    { icon: 'home-outline', label: 'Accueil', route: '/(tabs)' },
    { icon: 'compass-outline', label: 'Explorer', route: '/(tabs)/discovery' },
    { icon: 'plus', label: 'Ajouter', route: '/(tabs)/add' },
    { icon: 'account-outline', label: 'Profil', route: '/(tabs)/profil' },
  ];
  return (
    <View style={[styles.bottomSafe, { paddingBottom: Math.max(bottomInset, 5) }]}>
      <View style={styles.bottomBar}>
        {tabs.map((tab) => (
          <Pressable key={tab.label} onPress={() => router.replace(tab.route)} accessibilityRole="button" accessibilityLabel={tab.label} style={styles.bottomItem}>
            <MaterialCommunityIcons name={tab.icon} size={23} color={colors.textSecondary} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function DocumentDetailScreen() {
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const id = asString(params.id);
  const fallbackName = asString(params.name);
  const [doc, setDoc] = useState(null);
  const [relatedDocs, setRelatedDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [reading, setReading] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let mounted = true;
    getCall(`/documents/${encodeURIComponent(id)}/`)
      .then(async (data) => {
        if (!mounted) return;
        setDoc(data);
        if (data?.matiere) {
          try {
            const documents = await getDocuments();
            const subject = String(data.matiere).toLocaleLowerCase('fr-FR');
            if (mounted) {
              setRelatedDocs((Array.isArray(documents) ? documents : [])
                .filter((item) => item?.id !== id && String(item?.matiere || '').toLocaleLowerCase('fr-FR') === subject)
                .slice(0, 4));
            }
          } catch {}
        }
      })
      .catch((error) => {
        if (mounted) setNotice(error?.message || 'La fiche n’a pas pu être actualisée.');
      })
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [id]);

  const name = doc?.nom || fallbackName || 'Document';
  const typeLabel = TYPE_LABELS[doc?.type] || '';
  const subject = [doc?.matiere, doc?.serie ? `Série ${doc.serie}` : null].filter(Boolean).join(' · ');
  const description = typeof doc?.description === 'string' ? doc.description.trim() : '';

  const shareDownloadedFile = async (uri) => {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: name, UTI: 'com.adobe.pdf' });
    } else {
      setNotice('Le document a été téléchargé dans vos fichiers.');
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    logStep('bouton Télécharger', { id, nom: name });
    try {
      const uri = await downloadDocumentWithLicense(id, name);
      logStep('partage système', uri);
      await shareDownloadedFile(uri);
    } catch (error) {
      logWarn('LECTURE', 'échec géré', error.message);
      setNotice(error.message || 'Impossible de télécharger ce document pour le moment.');
    } finally {
      setDownloading(false);
    }
  };

  const handleRead = async () => {
    const driveId = doc?.lien_telechargement;
    logStep('bouton Lire', { id, nom: name, lienDrive: driveId || 'absent (API publique)' });
    if (driveId) {
      router.push({ pathname: '/reader', params: { driveId, title: name } });
      return;
    }
    setReading(true);
    try {
      const uri = await downloadDocumentWithLicense(id, name);
      await shareDownloadedFile(uri);
    } catch (error) {
      logWarn('LECTURE', 'échec géré', error.message);
      setNotice(error.message || 'Impossible d’ouvrir ce document pour le moment.');
    } finally {
      setReading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={styles.appbar} elevated={false}>
        <Appbar.BackAction onPress={() => router.back()} />
        <View style={styles.appbarSpacer} />
        <IconButton icon={favorite ? 'heart' : 'heart-outline'} iconColor={favorite ? colors.primaryDark : colors.text} onPress={() => setFavorite((value) => !value)} accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'} />
      </Appbar.Header>
      {loading && !doc ? (
        <View style={styles.loading}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.coverFrame}>
            <Image source={COVER_IMAGE} style={styles.cover} resizeMode="cover" accessibilityLabel="Illustration de couverture CongoLibs" />
          </View>
          <View style={styles.heading}>
            <Text variant="headlineSmall" style={styles.title}>{name}</Text>
            {subject ? <Text variant="bodyMedium" style={styles.subtitle}>{subject}</Text> : null}
          </View>
          {(doc?.gratuit === true || typeLabel) ? (
            <View style={styles.tags}>
              {doc?.gratuit === true ? <Chip compact style={styles.chip}>Gratuit</Chip> : null}
              {typeLabel ? <Chip compact style={styles.chip}>{typeLabel}</Chip> : null}
            </View>
          ) : null}
          {description ? <Text variant="bodyMedium" style={styles.description}>{description}</Text> : null}
          <View style={styles.actions}>
            <Button mode="contained" loading={reading} disabled={reading || downloading} onPress={handleRead} contentStyle={styles.actionButton} style={styles.action}>Lire</Button>
            <Button mode="outlined" loading={downloading} disabled={reading || downloading} onPress={handleDownload} contentStyle={styles.actionButton} style={styles.action}>Télécharger</Button>
          </View>
          {relatedDocs.length ? (
            <View style={styles.relatedSection}>
              <Text variant="titleLarge" style={styles.sectionTitle}>Dans la même matière</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.relatedList}>
                {relatedDocs.map((item) => <BookCard key={item.id} id={item.id} name={item.nom || 'Document sans titre'} size="medium" />)}
              </ScrollView>
            </View>
          ) : null}
        </ScrollView>
      )}
      <BottomNavigation bottomInset={insets.bottom} />
      <Snackbar visible={Boolean(notice)} onDismiss={() => setNotice('')} duration={4000}>{notice}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  appbar: { backgroundColor: colors.background },
  appbarSpacer: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', paddingHorizontal: 20, paddingTop: spacing.sm, paddingBottom: 22, gap: spacing.md },
  coverFrame: { width: 156, height: 214, overflow: 'hidden', borderRadius: radii.md, backgroundColor: colors.primaryLight },
  cover: { width: '100%', height: '100%' },
  heading: { width: '100%', alignItems: 'center', gap: 5 },
  title: { color: colors.text, fontFamily: fonts.poppinsSemiBold, textAlign: 'center' },
  subtitle: { color: colors.textSecondary, textAlign: 'center' },
  tags: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.primaryLight },
  description: { width: '100%', color: colors.textSecondary, lineHeight: 23 },
  actions: { width: '100%', flexDirection: 'row', gap: 10 },
  action: { flex: 1, borderRadius: 9 },
  actionButton: { minHeight: 48, paddingHorizontal: 3 },
  relatedSection: { width: '100%', marginTop: spacing.xs },
  sectionTitle: { color: colors.text, fontFamily: fonts.poppinsSemiBold, fontSize: 18, marginBottom: spacing.sm },
  relatedList: { paddingBottom: spacing.xs },
  bottomSafe: { backgroundColor: colors.surface, borderTopWidth: 0.5, borderTopColor: colors.border },
  bottomBar: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  bottomItem: { width: '25%', minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
