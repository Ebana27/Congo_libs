import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { router } from 'expo-router';
import { colors, spacing } from '../../constants/themes';

const TYPE_LABELS = { livre: 'Livre', bac: "Examen d’État", concours: 'Concours' };

const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
};

export default function DocumentListItem({ document }) {
  const name = document?.nom || 'Document sans titre';
  const type = TYPE_LABELS[document?.type] || 'Document';
  const date = formatDate(document?.date_creation);
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/document/[id]', params: { id: document?.id, name } })}
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir ${name}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.cover}><MaterialCommunityIcons name="book-open-page-variant-outline" size={25} color={colors.primaryDark} /></View>
      <View style={styles.copy}>
        <Text variant="titleSmall" numberOfLines={2} style={styles.title}>{name}</Text>
        <Text variant="bodySmall" style={styles.meta}>{type}{date ? ` · ${date}` : ''}</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: 14, padding: 10, backgroundColor: colors.primaryLight },
  pressed: { opacity: 0.75 },
  cover: { width: 56, height: 64, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#D9EBDD' },
  copy: { flex: 1, gap: 5 },
  title: { color: colors.text },
  meta: { color: colors.textSecondary },
});
