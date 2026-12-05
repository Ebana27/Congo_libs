import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { fontAssets } from '../src/constants/fonts';
import { useFonts } from 'expo-font';
import { paperTheme } from '../src/constants/paperTheme';
import { ToastProvider } from '../src/components/shared/ToastProvider';

export const unstable_settings = {
  initialRouteName: 'onboarding/index',
};

export default function RootLayout() {
  const [fontsLoaded] = useFonts(fontAssets);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <ToastProvider>
        <StatusBar style="dark" backgroundColor={paperTheme.colors.background} translucent={false} />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'none',
            contentStyle: { backgroundColor: paperTheme.colors.background },
          }}
        >
          <Stack.Screen name="onboarding/index" />
          <Stack.Screen name="onboarding/intro" />
          <Stack.Screen name="auth/login" />
          <Stack.Screen name="auth/signup" />
          <Stack.Screen name="auth/resetpwd" />
          <Stack.Screen name="auth/reset-confirm" />
          <Stack.Screen name="auth/change-password" />
          <Stack.Screen name="auth/verify-email" />
          <Stack.Screen name="download-history" />
          <Stack.Screen name="document/[id]" />
          <Stack.Screen name="reader" />
          <Stack.Screen name="(tabs)" />
        </Stack>
        </ToastProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
