import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { colors } from '../../constants/themes';
const SIZES = { large: { width: 150, height: 190 }, medium: { width: 110, height: 150 }, grid: { width: '100%', height: 180 } };
const COVER_PALETTE = ['#1D704B', '#1D6F72', '#8B6C36', '#357858', '#3F5D50', '#765D37'];
const getCoverColor = (seed) => { const value = String(seed || ''); let hash = 0; for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) % 9973; return COVER_PALETTE[hash % COVER_PALETTE.length]; };
const getInitials = (name) => { const words = String(name || '').split(/\s+/).filter(Boolean); return words.length ? (words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[1][0]}`).toUpperCase() : '?'; };
export default function BookCard({ name, image, size = 'medium', badge, id, onPress }) {
  const dim = SIZES[size] || SIZES.medium;
  const [imageFailed, setImageFailed] = useState(false);
  const handlePress = () => { if (onPress) onPress(); else router.push({ pathname: '/document/[id]', params: { id: id || name, name } }); };
  return <Pressable onPress={handlePress} accessibilityRole="button" accessibilityLabel={`Ouvrir ${name || 'ce document'}`} style={({ pressed }) => [styles.pressable, { width: dim.width }, typeof dim.width === 'string' && styles.fluid, pressed && styles.pressed]}>
    <Card mode="outlined" style={styles.card}>
      <View style={[styles.cover, { height: dim.height, backgroundColor: getCoverColor(name) }]}>
        {image && !imageFailed ? <Image source={image} style={styles.image} resizeMode="cover" onError={() => setImageFailed(true)} /> : <View style={styles.fallback}><MaterialCommunityIcons name="book-open-variant" size={40} color={colors.surface} /><Text variant="titleMedium" style={styles.initials}>{getInitials(name)}</Text></View>}
        {badge ? <View style={styles.badge}><Text variant="labelSmall" style={styles.badgeText}>{badge}</Text></View> : null}
      </View>
      <Card.Content style={styles.content}><Text variant="titleSmall" numberOfLines={2}>{name || 'Document sans titre'}</Text></Card.Content>
    </Card>
  </Pressable>;
}
const styles = StyleSheet.create({ pressable: { marginRight: 12 }, fluid: { marginRight: 0 }, pressed: { opacity: 0.78 }, card: { overflow: 'hidden', backgroundColor: colors.surface, borderColor: colors.border }, cover: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, image: { width: '100%', height: '100%' }, fallback: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 10 }, initials: { color: colors.surface }, badge: { position: 'absolute', top: 8, left: 8, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20, backgroundColor: colors.surface }, badgeText: { color: colors.text }, content: { paddingTop: 10, paddingBottom: 12 } });
