import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Appbar, Button, Card, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { WebView } from 'react-native-webview';

import { colors } from '../src/constants/themes';
import { logError } from '../src/utils/logger';

const asString = (value) => (Array.isArray(value) ? value[0] : value || '');

export default function WebViewScreen() {
  const params = useLocalSearchParams();
  const url = asString(params.url);
  const title = asString(params.title);
  const [loading, setLoading] = useState(Boolean(url));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const retry = () => {
    setFailed(false);
    setLoading(true);
    setAttempt((value) => value + 1);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Appbar.Header style={styles.appbar} elevated={false}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title={title || 'Congolibs'} titleStyle={styles.appbarTitle} />
      </Appbar.Header>
      {!url || failed ? (
        <View style={styles.messageArea}>
          <Card mode="outlined" style={styles.messageCard}>
            <Card.Content style={styles.messageContent}>
              <View style={styles.iconBubble}><Text variant="headlineMedium">{failed ? '!' : '⌕'}</Text></View>
              <Text variant="titleLarge" style={styles.errorTitle}>{failed ? 'Page indisponible' : 'Aucune adresse fournie'}</Text>
              <Text variant="bodyMedium" style={styles.errorText}>{failed ? 'Vérifiez votre connexion ou réessayez dans un instant.' : 'Cette page ne peut pas être affichée sans adresse Web.'}</Text>
              {failed ? <Button mode="contained" icon="refresh" onPress={retry} style={styles.retry}>Réessayer</Button> : <Button mode="outlined" icon="arrow-left" onPress={() => router.back()} style={styles.retry}>Retour</Button>}
            </Card.Content>
          </Card>
        </View>
      ) : (
        <View style={styles.webContainer}>
          {loading ? <View style={styles.loader}><ActivityIndicator size="large" /><Text variant="bodyMedium" style={styles.loadingText}>Chargement de la page…</Text></View> : null}
          <WebView
            key={`${url}-${attempt}`}
            source={{ uri: url }}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
            onLoadEnd={() => setLoading(false)}
            onError={(event) => {
              setLoading(false);
              setFailed(true);
              logError('WEBVIEW', 'Chargement en erreur', event?.nativeEvent?.description || event);
            }}
            onHttpError={(event) => {
              setLoading(false);
              setFailed(true);
              logError('WEBVIEW', `HTTP ${event?.nativeEvent?.statusCode}`, event?.nativeEvent?.url);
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
