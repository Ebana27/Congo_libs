import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';

import { colors } from '../../src/constants/themes';

export default function AddScreen() {
  return (
    <View style={styles.container}>
      <Card mode="outlined" style={styles.card}>
        <Card.Content style={styles.content}>
          <View style={styles.iconBubble}>
            <MaterialCommunityIcons name="file-upload-outline" size={36} color={colors.primaryDark} />
          </View>
          <Text variant="headlineSmall" style={styles.title}>Ajouter un document</Text>
          <Text variant="bodyLarge" style={styles.text}>
            Le dépôt de documents n’est pas encore disponible dans l’application. Aucun envoi ne sera effectué depuis cet écran.
          </Text>
          <View style={styles.notice}>
            <MaterialCommunityIcons name="information-outline" size={20} color={colors.primary} />
            <Text variant="bodyMedium" style={styles.noticeText}>La fonctionnalité sera proposée lorsqu’un service de dépôt sera intégré.</Text>
          </View>
          <Button mode="contained-tonal" icon="bookshelf" style={styles.button} disabled>À venir</Button>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: 20 },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 24 },
  content: { alignItems: 'center', paddingHorizontal: 18, paddingVertical: 30 },
  iconBubble: { width: 84, height: 84, borderRadius: 26, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  title: { color: colors.text, textAlign: 'center' },
  text: { color: colors.textSecondary, textAlign: 'center', lineHeight: 25, marginTop: 12 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14, backgroundColor: colors.background, borderRadius: 16, marginTop: 22 },
  noticeText: { flex: 1, color: colors.textSecondary, lineHeight: 21 },
  button: { marginTop: 24, borderRadius: 12 },
});
