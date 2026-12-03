import { router } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../constants/themes';

export default function Header() {
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <Appbar.Header mode="small" elevated={false} style={styles.bar}>
        <Appbar.Content title="CONGOLIBS" titleStyle={styles.title} />
        <Appbar.Action icon="bell-outline" onPress={() => router.push('/notifications')} accessibilityLabel="Ouvrir les notifications" />
      </Appbar.Header>
    </SafeAreaView>
  );
}

const styles = {
  safe: { backgroundColor: colors.background },
  bar: { backgroundColor: colors.background },
  title: { color: colors.primaryDark, fontFamily: fonts.poppinsSemiBold, fontSize: 18, letterSpacing: 0.6 },
};
