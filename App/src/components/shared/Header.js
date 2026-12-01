import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts } from '../../constants/themes';

export default function Header({ title }) {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: colors.background }}>
      <Appbar.Header mode="small" elevated={false} style={{ backgroundColor: colors.background }}>
        <Appbar.Content
          title={title}
          titleStyle={{
            color: colors.text,
            fontFamily: fonts.poppinsSemiBold,
            fontSize: 18,
          }}
        />
        <Appbar.Action
          accessibilityLabel="Ouvrir les notifications"
          icon={({ color, size }) => (
            <MaterialCommunityIcons name="bell-outline" color={color} size={size} />
          )}
          onPress={() => router.push('/notifications')}
        />
      </Appbar.Header>
    </SafeAreaView>
  );
}
