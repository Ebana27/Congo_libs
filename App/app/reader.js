import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Appbar, Button, Card, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { WebView } from 'react-native-webview';

import { colors } from '../src/constants/themes';
import { logError, logStep } from '../src/utils/logger';

const asString = (value) => (Array.isArray(value) ? value[0] : value || '');

export default function ReaderScreen() {
  const params = useLocalSearchParams();
  const title = asString(params.title);
  const driveId = asString(params.driveId);
  const url = asString(params.url);
  const file = asString(params.file);
  const uri = driveId ? `https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview` : url || file;
  const [loading, setLoading] = useState(Boolean(uri));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  logStep('lecteur ouvert', { titre: title || '(sans titre)', source: uri || 'Aucune source fournie' });

  const retry = () => {
    setFailed(false);
    setLoading(true);
    setAttempt((value) => value + 1);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Appbar.Header style={styles.appbar} elevated={false}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title={title || 'Lire le document'} titleStyle={styles.appbarTitle} />
      </Appbar.Header>
      {!uri || failed ? (
        <View style={styles.messageArea}>
          <Card mode="outlined" style={styles.messageCard}>
            <Card.Content style={styles.messageContent}>
              <View style={styles.iconBubble}><Text variant="headlineMedium">{failed ? '!' : '⌕'}</Text></View>
              <Text variant="titleLarge" style={styles.errorTitle}>{failed ? 'Impossible d’ouvrir le document' : 'Contenu indisponible'}</Text>
              <Text variant="bodyMedium" style={styles.errorText}>{failed ? 'Vérifiez votre connexion, puis relancez le chargement.' : 'Aucune source de lecture n’a été transmise pour ce document. Vous pouvez revenir à sa fiche et utiliser le téléchargement.'}</Text>
              {failed ? <Button mode="contained" icon="refresh" onPress={retry} style={styles.retry}>Réessayer</Button> : <Button mode="outlined" icon="arrow-left" onPress={() => router.back()} style={styles.retry}>Retour à la fiche</Button>}
            </Card.Content>
          </Card>
        </View>
      ) : (
        <View style={styles.webContainer}>
          {loading ? <View style={styles.loader}><ActivityIndicator size="large" /><Text variant="bodyMedium" style={styles.loadingText}>Chargement du document…</Text></View> : null}
          <WebView
            key={`${uri}-${attempt}`}
            source={{ uri }}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
            allowsInlineMediaPlayback
            allowingReadAccessToURL={file || undefined}
            onLoadEnd={() => { setLoading(false); logStep('WebView chargée'); }}
            onError={(event) => {
              setLoading(false);
              setFailed(true);
              logError('LECTURE', 'WebView en erreur', event?.nativeEvent?.description || event);
            }}
            onHttpError={(event) => {
              setLoading(false);
              setFailed(true);
              logError('LECTURE', `WebView HTTP ${event?.nativeEvent?.statusCode}`, event?.nativeEvent?.url);
            }}
            style={styles.web}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  appbar: { backgroundColor: colors.background },
  appbarTitle: { fontSize: 18 },
  webContainer: { flex: 1, backgroundColor: colors.surface },
  web: { flex: 1, backgroundColor: colors.surface },
  loader: { ...StyleSheet.absoluteFillObject, zIndex: 1, gap: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  loadingText: { color: colors.textSecondary },
  messageArea: { flex: 1, justifyContent: 'center', padding: 22 },
  messageCard: { backgroundColor: colors.surface, borderColor: colors.border },
  messageContent: { alignItems: 'center', paddingVertical: 24 },
  iconBubble: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight, marginBottom: 16 },
  errorTitle: { color: colors.text, textAlign: 'center' },
  errorText: { color: colors.textSecondary, textAlign: 'center', marginTop: 10, lineHeight: 22 },
  retry: { marginTop: 20 },
});
