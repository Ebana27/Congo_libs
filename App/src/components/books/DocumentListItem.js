import { Image, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';
import { router } from 'expo-router';
import { colors, spacing } from '../../constants/themes';

const SAMPLE_COVER = require('../../../assets/images/books/congolibs-sample-cover.jpg');
const TYPE_LABELS = { livre: 'Livre', bac: 'Examen', concours: 'Concours' };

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
      <Image source={SAMPLE_COVER} style={styles.cover} resizeMode="cover" accessibilityLabel="Illustration de couverture CongoLibs" />
      <View style={styles.copy}>
        <Text variant="titleSmall" numberOfLines={2} style={styles.title}>{name}</Text>
        <Text variant="bodySmall" numberOfLines={1} style={styles.meta}>{type}{date ? ` · ${date}` : ''}</Text>
        <View style={styles.tag}><MaterialCommunityIcons name="book-open-page-variant-outline" size={13} color={colors.primaryDark} /><Text variant="labelSmall" style={styles.tagText}>Disponible au catalogue</Text></View>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 112, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: 16, padding: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  pressed: { opacity: 0.75 },
  cover: { width: 70, height: 94, borderRadius: 9, backgroundColor: colors.primaryLight },
  copy: { flex: 1, gap: 5 },
  title: { color: colors.text },
  meta: { color: colors.textSecondary },
  tag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: colors.primaryLight },
  tagText: { color: colors.primaryDark },
});
