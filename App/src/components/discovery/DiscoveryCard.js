import { Pressable, StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { colors } from '../../constants/themes';
export default function DiscoveryCard({ title, description, icon = 'book-open-variant', bg = colors.primary, onPress }) {
  const handlePress = () => { if (onPress) onPress(); else router.push({ pathname: '/search', params: { q: title, type: 'livre' } }); };
  return <Pressable onPress={handlePress} accessibilityRole="button" accessibilityLabel={`Explorer ${title}`} style={({ pressed }) => pressed && styles.pressed}><Card mode="outlined" style={styles.card}><Card.Content style={styles.content}><View style={[styles.iconWrap, { backgroundColor: bg }]}><MaterialCommunityIcons name={icon} size={24} color={colors.surface} /></View><View style={styles.texts}><Text variant="titleMedium" style={styles.title}>{title}</Text><Text variant="bodySmall" style={styles.description}>{description}</Text></View><MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} /></Card.Content></Card></Pressable>;
}
const styles = StyleSheet.create({ card: { backgroundColor: colors.surface, borderColor: colors.border }, content: { flexDirection: 'row', alignItems: 'center', gap: 14 }, iconWrap: { width: 50, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }, texts: { flex: 1 }, title: { color: colors.text }, description: { color: colors.textSecondary, marginTop: 2 }, pressed: { opacity: 0.78 } });
