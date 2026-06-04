import { Stack, useRouter, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import SafeAreaScreen from './../components/SafeAreaScreen';
import { StatusBar } from "react-native";
import { useEffect } from "react";
import { useAuthStore } from './../store/authStore';

export default function RootLayout() {

  const router = useRouter();
  const segments = useSegments();   // tells which screen user is on
  const { token , user , checkAuth } = useAuthStore();

  useEffect(()=>{
    checkAuth(); // check if user/token already saved (AsyncStorage or API)
  },[]);

  useEffect(()=>{

    const isAuthScreen = segments[0] === "(auth)";    //check if user is on login/signup group
    const isSignedIn = user && token;     // signed in if both exist

    if(!isAuthScreen && !isSignedIn) router.replace('/(auth)');
    else if(isSignedIn && isAuthScreen) router.replace('/(tabs)');

  },[user,token,segments]);

  return (
    <SafeAreaProvider>
      <SafeAreaScreen>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </SafeAreaScreen>
      <StatusBar style="dark"/>
    </SafeAreaProvider>
  )
}
