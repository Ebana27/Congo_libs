import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { router } from 'expo-router';
import { colors, fonts } from '../../constants/themes';

const SAMPLE_COVER = require('../../../assets/images/books/congolibs-sample-cover.jpg');
const SIZES = {
  large: { width: '48%', height: 190 },
  medium: { width: 112, height: 148 },
  grid: { width: '100%', height: 178 },
  homeGrid: { width: '31%', height: 112 },
};

export default function BookCard({ name, subtitle, image, size = 'medium', badge, id, onPress }) {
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
      style={({ pressed }) => [styles.pressable, { width: dimensions.width }, size === 'grid' && styles.fluid, size === 'homeGrid' && styles.homeGrid, pressed && styles.pressed]}
    >
      <Card mode={size === 'homeGrid' ? 'contained' : 'outlined'} style={[styles.card, size === 'homeGrid' && styles.homeCard]}>
        <View style={[styles.cover, { height: dimensions.height }, size === 'homeGrid' && styles.homeCover]}>
          <Image
            source={image && !imageFailed ? image : SAMPLE_COVER}
            style={styles.image}
            resizeMode="cover"
            onError={() => { if (image) setImageFailed(true); }}
            accessibilityLabel="Illustration de couverture CongoLibs"
          />
          {badge ? <View style={styles.badge}><Text variant="labelSmall" style={styles.badgeText}>{badge}</Text></View> : null}
        </View>
        <Card.Content style={[styles.content, size === 'homeGrid' && styles.homeContent]}>
          <Text variant="titleSmall" numberOfLines={2} style={[styles.title, size === 'homeGrid' && styles.homeTitle]}>{name || 'Document sans titre'}</Text>
          {subtitle ? <Text variant="bodySmall" numberOfLines={1} style={styles.subtitle}>{subtitle}</Text> : null}
        </Card.Content>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { marginRight: 12 },
  fluid: { marginRight: 0 },
  homeGrid: { marginRight: 0 },
  pressed: { opacity: 0.78 },
  card: { overflow: 'hidden', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14 },
  homeCard: { borderWidth: 0, borderRadius: 9, backgroundColor: 'transparent' },
  cover: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', margin: 6, borderRadius: 10, backgroundColor: colors.primaryLight },
  homeCover: { margin: 0, borderRadius: 8 },
  image: { width: '100%', height: '100%' },
  badge: { position: 'absolute', top: 7, left: 7, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: colors.surface },
  badgeText: { color: colors.primaryDark },
  content: { paddingHorizontal: 9, paddingTop: 2, paddingBottom: 10 },
  homeContent: { paddingHorizontal: 1, paddingTop: 6, paddingBottom: 2 },
  title: { color: colors.text },
  homeTitle: { fontFamily: fonts.poppinsMedium, fontSize: 12, lineHeight: 17 },
  subtitle: { color: colors.textSecondary, fontSize: 11, lineHeight: 15 },
});
