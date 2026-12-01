import { Pressable, StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../constants/themes';
export default function CollectionCard({ title, Icon, icon = 'bookshelf', bg = colors.primary, width = 120, height = 170, onPress }) {
  const iconName = typeof Icon === 'string' ? Icon : icon;
  return <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} style={({ pressed }) => [pressed && styles.pressed]}><Card mode="contained" style={[styles.cover, { width, height, backgroundColor: bg }]}><View style={styles.content}><MaterialCommunityIcons name={iconName} size={30} color="rgba(255,255,255,0.88)" /><Text variant="titleSmall" numberOfLines={3} style={styles.title}>{title}</Text></View></Card></Pressable>;
}
const styles = StyleSheet.create({ cover: { borderRadius: 14, marginRight: 12, overflow: 'hidden' }, content: { flex: 1, padding: 12, justifyContent: 'space-between' }, title: { color: colors.surface }, pressed: { opacity: 0.78 } });
