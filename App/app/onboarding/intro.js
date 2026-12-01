import { useRef, useState } from 'react';
import { FlatList, Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, spacing } from '../../src/constants/themes';
const ONBOARDING_DONE_KEY = 'congolibs_onboarding_done';
const SLIDES = [
  { key: '1', image: require('../../assets/onboarding/onboarding-library.png'), imageLabel: 'Étudiante avec des livres et une bibliothèque numérique sur téléphone', title: 'Ta bibliothèque, dans ta poche', text: 'Congolibs rassemble livres, annales du bac et sujets de concours dans une seule application, pensée pour les élèves et les étudiants.' },
  { key: '2', image: require('../../assets/onboarding/onboarding-search-download.png'), imageLabel: 'Téléphone avec une recherche de documents et un téléchargement', title: 'Cherche, découvre, télécharge', text: 'Retrouve tes matières grâce à une recherche simple. Télécharge tes documents et consulte-les même sans connexion.' },
  { key: '3', image: require('../../assets/onboarding/onboarding-everywhere.png'), imageLabel: 'Étudiant en déplacement avec un livre et son téléphone', title: 'Ton savoir, partout avec toi', text: 'Révise en classe, à la maison ou en déplacement. Tes favoris et tes téléchargements te suivent sur tous tes appareils.' },
];

export default function OnboardingIntro() {
  const { width, height } = useWindowDimensions();
  const imageSize = Math.min(width - 72, height * 0.36, 300);
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);
  const finish = async () => {
    try { await AsyncStorage.setItem(ONBOARDING_DONE_KEY, '1'); } catch (e) {}
    router.replace('/auth/login');
  };
  const isLast = index === SLIDES.length - 1;
  const onMomentumScrollEnd = (e) => setIndex(Math.max(0, Math.min(SLIDES.length - 1, Math.round(e.nativeEvent.contentOffset.x / width))));
  const goNext = () => {
    if (isLast) return finish();
    listRef.current?.scrollToOffset({ offset: (index + 1) * width, animated: true });
  };

  return (
    <View style={styles.container}>
      <Button mode="text" onPress={finish} style={styles.skip} accessibilityLabel="Passer l’introduction">Passer</Button>
      <FlatList ref={listRef} data={SLIDES} keyExtractor={(item) => item.key} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onMomentumScrollEnd} accessibilityLabel="Présentation de Congolibs" renderItem={({ item }) => {
        return <View style={[styles.slide, { width }]}><View style={[styles.art, { width: imageSize, height: imageSize }]}><Image source={item.image} style={styles.illustration} resizeMode="contain" accessible accessibilityLabel={item.imageLabel} /></View><Text variant="headlineSmall" style={styles.title}>{item.title}</Text><Text variant="bodyLarge" style={styles.text}>{item.text}</Text></View>;
      }} />
      <View style={styles.dots} accessibilityLabel={`Diapositive ${index + 1} sur ${SLIDES.length}`}>
        {SLIDES.map((slide, i) => <View key={slide.key} style={[styles.dot, i === index && styles.dotActive]} />)}
      </View>
      <Button mode="contained" onPress={goNext} style={styles.nextButton} contentStyle={styles.buttonContent}>{isLast ? 'Commencer' : 'Suivant'}</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingBottom: spacing.xl },
  skip: { position: 'absolute', top: 54, right: spacing.md, zIndex: 2 },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 36 },
  art: { alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  illustration: { width: '100%', height: '100%' },
  title: { color: colors.text, textAlign: 'center', marginBottom: spacing.md },
  text: { color: colors.textSecondary, textAlign: 'center', lineHeight: 25 },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.border },
  dotActive: { width: 26, backgroundColor: colors.primaryDark },
  nextButton: { borderRadius: 14, marginHorizontal: 36 },
  buttonContent: { minHeight: 50 },
});
