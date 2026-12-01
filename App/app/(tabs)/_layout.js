import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo, useState } from 'react';
import { Tabs } from 'expo-router';

import Header from '../../src/components/shared/Header';
import ArcAddMenu, { useTabBarMetrics } from '../../src/components/shared/ArcAddMenu';
import { colors } from '../../src/constants/themes';
import { Pressable, StyleSheet, View } from 'react-native';

const TITLES = {
  index: 'CONGOLIBS',
  library: 'Bibliothèque',
  discovery: 'Découverte',
  profil: 'Profil',
};

const HomeIcon = memo(({ color, size }) => <MaterialCommunityIcons name="home-outline" color={color} size={size} />);
const BookOpenIcon = memo(({ color, size }) => <MaterialCommunityIcons name="book-open-variant" color={color} size={size} />);
const CompassIcon = memo(({ color, size }) => <MaterialCommunityIcons name="compass-outline" color={color} size={size} />);
const UserIcon = memo(({ color, size }) => <MaterialCommunityIcons name="account-outline" color={color} size={size} />);
const AddTabIcon = memo(({ open, color, size }) =>
  open ? <MaterialCommunityIcons name="close" color={color} size={size} /> : <MaterialCommunityIcons name="plus" color={color} size={size} />
);

export default function TabsLayout() {
  const [arcOpen, setArcOpen] = useState(false);
  const tabBar = useTabBarMetrics();

  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={({ route }) => ({
          headerShown: route.name !== 'index',
          header: ({ route: headerRoute }) => <Header title={TITLES[headerRoute.name] || 'Congolibs'} />,
          freezeOnBlur: true,
          sceneStyle: { backgroundColor: colors.background },
          tabBarActiveTintColor: colors.primaryDark,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarStyle: {
            backgroundColor: colors.surface,
            height: tabBar.height,
            paddingTop: tabBar.paddingTop,
            paddingBottom: tabBar.paddingBottom,
            elevation: 0,
            borderTopWidth: 0.5,
            borderTopColor: '#cdcdcd',
          },
          tabBarButton: (props) => (
            <Pressable
              {...props}
              android_ripple={null}
              style={[props.style, ({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })]}
            />
          ),
          tabBarShowLabel: true,
          tabBarLabelStyle: {
            fontSize: 10.5,
            fontFamily: 'Poppins-Medium',
            marginTop: 2,
            includeFontPadding: false,
          },
          tabBarIconStyle: { marginTop: 0, marginBottom: 0 },
          tabBarItemStyle: { paddingHorizontal: 2, paddingVertical: 4 },
          tabBarHideOnKeyboard: true,
        })}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Accueil',
            tabBarIcon: ({ color, size }) => <HomeIcon color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: 'Bibliothèque',
            tabBarIcon: ({ color, size }) => <BookOpenIcon color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="add"
          options={{
            title: '',
            tabBarAccessibilityLabel: arcOpen ? "Fermer le menu d'ajout" : "Ouvrir le menu d'ajout",
            tabBarIcon: ({ color, size }) => <AddTabIcon open={arcOpen} color={color} size={size} />,
          }}
          listeners={{
            tabPress: (event) => {
              event.preventDefault();
              setArcOpen((value) => !value);
            },
          }}
        />
        <Tabs.Screen
          name="discovery"
          options={{
            title: 'Découverte',
            tabBarIcon: ({ color, size }) => <CompassIcon color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="profil"
          options={{
            title: 'Profil',
            tabBarIcon: ({ color, size }) => <UserIcon color={color} size={size} />,
          }}
        />
      </Tabs>
      <ArcAddMenu open={arcOpen} onRequestClose={() => setArcOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
