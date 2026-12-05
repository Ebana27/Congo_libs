import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Image, ScrollView, Share, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Appbar, Button, Card, Chip, IconButton, Snackbar, Surface, Text } from 'react-native-paper';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';

import { colors, radii, spacing } from '../../src/constants/themes';
import { getCall } from '../../src/services/api/congolibsAPI';
import { downloadDocumentWithLicense } from '../../src/services/api/extendedAPI';
import { logStep, logWarn } from '../../src/utils/logger';

const COVER_IMAGE = require('../../assets/images/books/congolibs-sample-cover.jpg');
const TYPE_LABELS = { livre: 'Livre', concours: 'Concours', bac: 'Examen' };
const asString = (value) => (Array.isArray(value) ? value[0] : value || '');

export default function DocumentDetailScreen() {
  const params = useLocalSearchParams();
  const id = asString(params.id);
  const fallbackName = asString(params.name);
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [reading, setReading] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let mounted = true;
    getCall(`/documents/${encodeURIComponent(id)}/`)
      .then((data) => mounted && setDoc(data))
      .catch((error) => {
        if (mounted) setNotice(error?.message || 'La fiche n’a pas pu être actualisée.');
      })
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [id]);

  const name = doc?.nom || fallbackName || 'Document';
  const type = doc?.type || '';
  const date = doc?.date_creation ? new Date(doc.date_creation).toLocaleDateString('fr-FR') : null;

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

  const handleShare = async () => {
    try {
      await Share.share({ title: name, message: `Découvre « ${name} » sur Congolibs.` });
    } catch {
      setNotice('Impossible de partager ce document pour le moment.');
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
        <Appbar.Content title="Document" titleStyle={styles.appbarTitle} />
        <IconButton icon={favorite ? 'heart' : 'heart-outline'} iconColor={favorite ? colors.primary : colors.text} onPress={() => setFavorite((value) => !value)} accessibilityLabel={favorite ? 'Retirer des favoris locaux' : 'Ajouter aux favoris locaux'} />
        <IconButton icon="share-variant-outline" onPress={handleShare} accessibilityLabel="Partager" />
      </Appbar.Header>
      {loading && !doc ? (
        <View style={styles.loading}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Surface style={styles.coverFrame} elevation={0}>
            <Image source={COVER_IMAGE} style={styles.cover} resizeMode="cover" accessibilityLabel="Illustration fictive de couverture CongoLibs" />
          </Surface>
          <View style={styles.heading}>
            <View style={styles.metadataRow}>
              {type ? <Chip compact icon="tag-outline" style={styles.chip}>{TYPE_LABELS[type] || type}</Chip> : null}
              {date ? <Text variant="bodySmall" style={styles.meta}>Ajouté le {date}</Text> : null}
            </View>
            <Text variant="headlineSmall" style={styles.title}>{name}</Text>
          </View>
          <Card mode="contained" style={styles.infoCard}>
            <Card.Content style={styles.infoContent}>
              <View style={styles.infoIcon}><MaterialCommunityIcons name="book-open-page-variant-outline" size={21} color={colors.primaryDark} /></View>
              <View style={styles.infoCopy}>
                <Text variant="titleSmall" style={styles.sectionTitle}>À propos</Text>
                <Text variant="bodySmall" style={styles.body}>Consultez ce document ou tentez de l’enregistrer sur votre appareil.</Text>
              </View>
            </Card.Content>
          </Card>
          <View style={styles.actions}>
            <Button mode="contained" icon="book-open-variant" loading={reading} disabled={reading || downloading} onPress={handleRead} contentStyle={styles.actionButton} style={styles.action}>
              Lire
            </Button>
            <Button mode="outlined" icon="download-outline" loading={downloading} disabled={reading || downloading} onPress={handleDownload} contentStyle={styles.actionButton} style={styles.action}>
              Télécharger
            </Button>
          </View>
          <Text variant="bodySmall" style={styles.licenseNote}>La lecture et le téléchargement nécessitent l’autorisation du serveur. Une erreur de licence doit être résolue côté API.</Text>
          <View style={styles.localNote}>
            <MaterialCommunityIcons name={favorite ? 'heart' : 'heart-outline'} size={18} color={colors.primaryDark} />
            <Text variant="bodySmall" style={styles.meta}>{favorite ? 'Ajouté aux favoris sur cet appareil.' : 'Les favoris sont enregistrés uniquement sur cet appareil.'}</Text>
          </View>
        </ScrollView>
      )}
      <Snackbar visible={Boolean(notice)} onDismiss={() => setNotice('')} duration={4000}>{notice}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  appbar: { backgroundColor: colors.background },
  appbarTitle: { color: colors.text, fontSize: 18 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', paddingHorizontal: 20, paddingTop: spacing.sm, paddingBottom: 36, gap: spacing.md },
  coverFrame: { width: 164, height: 224, overflow: 'hidden', borderRadius: radii.md, backgroundColor: colors.primaryLight, elevation: 4 },
  cover: { width: '100%', height: '100%' },
  heading: { width: '100%', alignItems: 'center', gap: 8 },
  metadataRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  chip: { backgroundColor: colors.primaryLight },
  title: { color: colors.text, textAlign: 'center' },
  meta: { color: colors.textSecondary, lineHeight: 19 },
  infoCard: { width: '100%', backgroundColor: colors.primaryLight, borderRadius: radii.md },
  infoContent: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  infoIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  infoCopy: { flex: 1, gap: 4 },
  sectionTitle: { color: colors.text },
  body: { color: colors.textSecondary, lineHeight: 19 },
  actions: { width: '100%', flexDirection: 'row', gap: 10 },
  action: { flex: 1, borderRadius: radii.pill },
  actionButton: { minHeight: 48, paddingHorizontal: 3 },
  licenseNote: { width: '100%', color: colors.textSecondary, lineHeight: 19 },
  localNote: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 9, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
});
