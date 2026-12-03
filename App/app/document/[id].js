import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Appbar, Button, Card, Chip, IconButton, Snackbar, Surface, Text } from 'react-native-paper';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';

import { colors } from '../../src/constants/themes';
import { getCall } from '../../src/services/api/congolibsAPI';
import { downloadDocumentWithLicense } from '../../src/services/api/extendedAPI';
import { logStep, logWarn } from '../../src/utils/logger';

const TYPE_LABELS = { livre: 'Livre', concours: 'Concours', bac: 'Bac' };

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
        <Appbar.Content title="Détail du document" titleStyle={styles.appbarTitle} />
        <IconButton icon="share-variant-outline" onPress={handleShare} accessibilityLabel="Partager" />
      </Appbar.Header>
      {loading && !doc ? (
        <View style={styles.loading}><ActivityIndicator size="large" /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Surface style={styles.cover} elevation={0}>
            <MaterialCommunityIcons name="book-open-page-variant-outline" size={64} color={colors.primary} />
            <Text variant="labelMedium" style={styles.coverLabel}>CONGOLIBS</Text>
          </Surface>
          <View style={styles.heading}>
            {type ? <Chip compact icon="tag-outline" style={styles.chip}>{TYPE_LABELS[type] || type}</Chip> : null}
            <Text variant="headlineSmall" style={styles.title}>{name}</Text>
            {date ? <Text variant="bodyMedium" style={styles.meta}>Ajouté le {date}</Text> : null}
          </View>
          <Card mode="outlined" style={styles.infoCard}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>À propos</Text>
              <Text variant="bodyMedium" style={styles.body}>Consultez ou téléchargez ce document depuis la bibliothèque Congolibs.</Text>
            </Card.Content>
          </Card>
          <View style={styles.actions}>
            <Button mode="contained" icon="book-open-variant" loading={reading} disabled={reading || downloading} onPress={handleRead} contentStyle={styles.primaryButton}>Lire</Button>
            <Button mode="outlined" icon="download-outline" loading={downloading} disabled={reading || downloading} onPress={handleDownload} contentStyle={styles.secondaryButton}>Télécharger</Button>
          </View>
          <Text variant="bodySmall" style={styles.licenseNote}>Si le serveur demande une licence d’accès, l’application la réclame puis retente le téléchargement.</Text>
          <Card mode="outlined" style={styles.localCard}>
            <Card.Content style={styles.localRow}>
              <View style={styles.localCopy}>
                <Text variant="titleSmall">Favori sur cet appareil</Text>
                <Text variant="bodySmall" style={styles.meta}>Ce réglage est local et n’est pas synchronisé.</Text>
              </View>
              <IconButton icon={favorite ? 'heart' : 'heart-outline'} iconColor={favorite ? colors.primary : colors.textSecondary} onPress={() => setFavorite((value) => !value)} accessibilityLabel={favorite ? 'Retirer des favoris locaux' : 'Ajouter aux favoris locaux'} />
            </Card.Content>
          </Card>
        </ScrollView>
      )}
      <Snackbar visible={Boolean(notice)} onDismiss={() => setNotice('')} duration={4000}>{notice}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  appbar: { backgroundColor: colors.background },
  appbarTitle: { fontSize: 18 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, paddingBottom: 36, gap: 18 },
  cover: { height: 190, borderRadius: 24, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', gap: 10 },
  coverLabel: { color: colors.primaryDark, letterSpacing: 2 },
  heading: { alignItems: 'flex-start', gap: 8 },
  chip: { backgroundColor: colors.primaryLight },
  title: { color: colors.text },
  meta: { color: colors.textSecondary },
  infoCard: { borderColor: colors.border, backgroundColor: colors.surface },
  sectionTitle: { marginBottom: 8, color: colors.text },
  body: { color: colors.textSecondary, lineHeight: 22 },
  actions: { gap: 10 },
  primaryButton: { minHeight: 50 },
  secondaryButton: { minHeight: 50, borderColor: colors.primary },
  licenseNote: { color: colors.textSecondary, lineHeight: 19 },
  localCard: { borderColor: colors.border, backgroundColor: colors.surface },
  localRow: { flexDirection: 'row', alignItems: 'center' },
  localCopy: { flex: 1, gap: 4 },
});
