import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Appbar, Button, Card, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, spacing } from '../src/constants/themes';

export default function NotificationsScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <Appbar.Header style={styles.appbar}>
        <Appbar.BackAction onPress={() => router.back()} accessibilityLabel="Retour" />
        <Appbar.Content title="Centre de notifications" titleStyle={styles.appbarTitle} />
      </Appbar.Header>
      <View style={styles.content}>
        <Card mode="outlined" style={styles.card}>
          <Card.Content style={styles.cardContent}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="bell-outline" size={27} color={colors.primaryDark} />
            </View>
            <Text variant="titleMedium" style={styles.title}>Aucune notification</Text>
            <Text variant="bodyMedium" style={styles.body}>Les nouveautés et alertes réelles apparaîtront ici lorsqu’un service de notifications sera disponible.</Text>
            <Button mode="outlined" icon="bookshelf" onPress={() => router.push('/library')} style={styles.button}>Parcourir la bibliothèque</Button>
          </Card.Content>
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  appbar: { backgroundColor: colors.background },
  appbarTitle: { color: colors.text },
  content: { flex: 1, justifyContent: 'center', padding: 18 },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 16 },
  cardContent: { alignItems: 'center', paddingVertical: spacing.xl, gap: 12 },
  iconCircle: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  title: { color: colors.text, marginTop: spacing.xs },
  body: { color: colors.textSecondary, textAlign: 'center', lineHeight: 21 },
  button: { marginTop: spacing.sm, borderColor: colors.border },
});
