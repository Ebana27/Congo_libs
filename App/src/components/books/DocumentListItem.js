import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { router } from 'expo-router';
import { colors, fonts } from '../../constants/themes';

const SAMPLE_COVER = require('../../../assets/images/books/congolibs-sample-cover.jpg');
const TYPE_LABELS = { livre: 'Livre', bac: 'Sujet d’examen', concours: 'Concours' };

const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
};

export default function DocumentListItem({ document }) {
  const name = document?.nom || 'Document sans titre';
  const type = TYPE_LABELS[document?.type] || '';
  const date = formatDate(document?.date_creation);
  const subject = document?.matiere || '';
  const metadata = [subject, type, date].filter(Boolean).join(' · ');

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
        {metadata ? <Text variant="bodySmall" numberOfLines={1} style={styles.meta}>{metadata}</Text> : null}
        {document?.gratuit === true ? <Text variant="labelSmall" style={styles.free}>Gratuit</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 95, flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: colors.border },
  pressed: { opacity: 0.75 },
  cover: { width: 58, height: 78, borderRadius: 7, backgroundColor: colors.primaryLight },
  copy: { flex: 1, gap: 5 },
  title: { color: colors.text, fontFamily: fonts.poppinsMedium },
  meta: { color: colors.textSecondary },
  free: { alignSelf: 'flex-start', color: colors.primaryDark },
});
