import { useAuth } from "@/utils/auth/useAuth";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@/components/theme";
import { AuthModal } from "@/utils/auth/useAuthModal";
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
} from "@expo-google-fonts/montserrat";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 30, // 30 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  const { initiate, isReady } = useAuth();

  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
  });

  useEffect(() => {
    initiate();
  }, [initiate]);

  useEffect(() => {
    if (isReady && fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [isReady, fontsLoaded]);

  if (!isReady || !fontsLoaded) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <Stack
            screenOptions={{ headerShown: false }}
            initialRouteName="index"
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="transaction/[id]"
              options={{
                headerShown: true,
                title: "Transaction Details",
                headerStyle: { backgroundColor: "#1e293b" },
                headerTintColor: "#ffffff",
                headerTitleStyle: { fontFamily: "Montserrat_600SemiBold" },
              }}
            />
            <Stack.Screen
              name="country/[code]"
              options={{
                headerShown: true,
                title: "Country Transactions",
                headerStyle: { backgroundColor: "#1e293b" },
                headerTintColor: "#ffffff",
                headerTitleStyle: { fontFamily: "Montserrat_600SemiBold" },
              }}
            />
            <Stack.Screen
              name="invoice/create"
              options={{
                headerShown: true,
                title: "Create Invoice",
                headerStyle: { backgroundColor: "#1e293b" },
                headerTintColor: "#ffffff",
                headerTitleStyle: { fontFamily: "Montserrat_600SemiBold" },
              }}
            />
          </Stack>
          <AuthModal />
        </GestureHandlerRootView>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
