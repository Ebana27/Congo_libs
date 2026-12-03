import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { colors } from '../../constants/themes';

const SIZES = {
  large: { width: '48%', height: 116 },
  medium: { width: 110, height: 112 },
  grid: { width: '100%', height: 108 },
};

export default function BookCard({ name, image, size = 'medium', badge, id, onPress }) {
  const dimensions = SIZES[size] || SIZES.medium;
  const [imageFailed, setImageFailed] = useState(false);
  const handlePress = () => {
    if (onPress) onPress();
    else router.push({ pathname: '/document/[id]', params: { id: id || name, name } });
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir ${name || 'ce document'}`}
      style={({ pressed }) => [styles.pressable, { width: dimensions.width }, size === 'grid' && styles.fluid, pressed && styles.pressed]}
    >
      <Card mode="outlined" style={styles.card}>
        <View style={[styles.cover, { height: dimensions.height }]}>
          {image && !imageFailed ? (
            <Image source={image} style={styles.image} resizeMode="cover" onError={() => setImageFailed(true)} />
          ) : (
            <MaterialCommunityIcons name="book-open-page-variant-outline" size={32} color={colors.primaryDark} />
          )}
          {badge ? <View style={styles.badge}><Text variant="labelSmall" style={styles.badgeText}>{badge}</Text></View> : null}
        </View>
        <Card.Content style={styles.content}>
          <Text variant="titleSmall" numberOfLines={2} style={styles.title}>{name || 'Document sans titre'}</Text>
        </Card.Content>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { marginRight: 12 },
  fluid: { marginRight: 0 },
  pressed: { opacity: 0.78 },
  card: { overflow: 'hidden', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 13 },
  cover: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', margin: 6, borderRadius: 9, backgroundColor: colors.primaryLight },
  image: { width: '100%', height: '100%' },
  badge: { position: 'absolute', top: 6, left: 6, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 10, backgroundColor: colors.surface },
  badgeText: { color: colors.primaryDark },
  content: { paddingHorizontal: 9, paddingTop: 2, paddingBottom: 10 },
  title: { color: colors.text },
});
