import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo, useState } from 'react';
import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import Header from '../../src/components/shared/Header';
import ArcAddMenu, { useTabBarMetrics } from '../../src/components/shared/ArcAddMenu';
import { colors } from '../../src/constants/themes';

const TabIcon = memo(({ name, color, size, focused }) => (
  <View style={[styles.iconContainer, focused && styles.iconContainerFocused]}>
    <MaterialCommunityIcons name={name} color={color} size={size} />
  </View>
));

export default function TabsLayout() {
  const [arcOpen, setArcOpen] = useState(false);
  const tabBar = useTabBarMetrics();

  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={({ route }) => ({
          headerShown: !['index', 'discovery'].includes(route.name),
          header: () => <Header />,
          freezeOnBlur: true,
          sceneStyle: { backgroundColor: colors.background },
          tabBarActiveTintColor: '#0B2B07',
          tabBarInactiveTintColor: '#777777',
          tabBarStyle: {
            backgroundColor: colors.surface,
            height: tabBar.height,
            paddingTop: tabBar.paddingTop,
            paddingBottom: tabBar.paddingBottom,
            elevation: 0,
            borderTopWidth: 0.5,
            borderTopColor: '#E8ECE8',
          },
          tabBarButton: (props) => (
            <Pressable
              {...props}
              android_ripple={null}
              style={[props.style, ({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })]}
            />
          ),
          tabBarShowLabel: false,
          tabBarIconStyle: { margin: 0 },
          tabBarItemStyle: { paddingHorizontal: 2, paddingVertical: 2 },
          tabBarHideOnKeyboard: true,
        })}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Accueil',
            tabBarIcon: ({ color, size, focused }) => <TabIcon name="home-outline" color={color} size={size} focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="discovery"
          options={{
            title: 'Explorer',
            tabBarIcon: ({ color, size, focused }) => <TabIcon name="compass-outline" color={color} size={size} focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="add"
          options={{
            title: 'Ajouter',
            tabBarAccessibilityLabel: arcOpen ? "Fermer le menu d'ajout" : "Ouvrir le menu d'ajout",
            tabBarIcon: ({ color, size, focused }) => <TabIcon name={arcOpen ? 'close' : 'plus'} color={color} size={size} focused={focused} />,
          }}
          listeners={{
            tabPress: (event) => {
              event.preventDefault();
              setArcOpen((value) => !value);
            },
          }}
        />
        <Tabs.Screen
          name="profil"
          options={{
            title: 'Profil',
            tabBarIcon: ({ color, size, focused }) => <TabIcon name="account-outline" color={color} size={size} focused={focused} />,
          }}
        />
        <Tabs.Screen name="library" options={{ href: null, title: 'Bibliothèque' }} />
      </Tabs>
      <ArcAddMenu open={arcOpen} onRequestClose={() => setArcOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  iconContainer: { width: 46, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  iconContainerFocused: { backgroundColor: colors.primaryLight },
});
