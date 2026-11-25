import { View } from 'react-native';
import { RequestInbox } from '@/components/request/RequestInbox';
import { RequestSpeech } from '@/components/request/RequestSpeech';
import { useFonts } from 'expo-font';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppSplash } from '@/components/layout/AppSplash';
import { StatusScreen } from '@/components/layout/StatusScreen';
import { FONTS } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

// 스플래시 최소 표시 시간 (ms)
const MIN_SPLASH_MS = 1500;

SplashScreen.preventAutoHideAsync();

// 화면에서 에러가 나면 앱 대신 이 화면을 보여준다
export function ErrorBoundary({ error }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      image={require('@assets/images/surprised.png')}
      message="오류가 발생했어요."
    />
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts(FONTS);
  const [minTimePassed, setMinTimePassed] = useState(false);
  const fontsReady = loaded || !!error;

  useEffect(() => {
    const timer = setTimeout(() => setMinTimePassed(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  // 폰트가 준비되면 네이티브 스플래시를 내리고, 같은 모양의 AppSplash 로 이어서 보여준다
  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync();
  }, [fontsReady]);

  if (!fontsReady) return null;

  if (!minTimePassed) {
    return (
      <>
        <StatusBar style="dark" />
        <AppSplash />
      </>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
        <RequestSpeech />
        <RequestInbox />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'slide_from_right',
          }}
        />
      </View>
    </>
  );
}
