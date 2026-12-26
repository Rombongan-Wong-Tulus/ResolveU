import { Redirect, Stack, router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useEffect, useRef } from "react";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { TiketProvider } from "../context/TiketContext";
import { ThemeProvider, useTema } from "../context/ThemeContext";
import { buatHeaderOptions } from "../constants/styles";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// Tombol kecil di header untuk berpindah tema terang/gelap.
function TombolKeluar() {
  const { signOut } = useAuth();
  const { styles } = useTema();
  return <Pressable accessibilityRole="button" onPress={signOut} style={styles.themeButton}><Text style={styles.themeButtonText}>Keluar</Text></Pressable>;
}

function TombolTema() {
  const { darkMode, toggleTema, styles } = useTema();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={toggleTema}
      style={styles.themeButton}
    >
      <Text style={styles.themeButtonText}>
        {darkMode ? "Mode Terang" : "Mode Gelap"}
      </Text>
    </Pressable>
  );
}

// Komponen dalam: butuh useTema() sehingga berada di dalam ThemeProvider.
function AuthGuard() {
  const segments = useSegments();
  const { isLoading, session, error } = useAuth();
  const { styles } = useTema();

  const lastProcessedId = useRef<string | null>(null);

  useEffect(() => {
    if (isLoading || !session) return;
    const navigateFromNotification = (response: Notifications.NotificationResponse) => {
      const id = response.notification.request.identifier;
      if (lastProcessedId.current === id) return;
      lastProcessedId.current = id;
      const screen = response.notification.request.content.data?.screen;
      router.push(typeof screen === "string" && screen ? screen as never : "/" as never);
    };
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) navigateFromNotification(response);
    });
    const received = Notifications.addNotificationReceivedListener(() => undefined);
    const response = Notifications.addNotificationResponseReceivedListener(navigateFromNotification);
    return () => {
      received.remove();
      response.remove();
    };
  }, [isLoading, session]);
  const inAuth = segments[0] === "(auth)" || segments[0] === "login";

  if (isLoading) {
    return (
      <View style={styles.authLoadingContainer}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.authErrorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!session && !inAuth) return <Redirect href="/login" />;
  if (session && inAuth) return <Redirect href="/" />;
  return <AuthenticatedStack />;
}

function AuthenticatedStack() {
  const { darkMode, colors } = useTema();

  return (
    <>
      <StatusBar style={darkMode ? "light" : "dark"} />
      <Stack screenOptions={buatHeaderOptions(colors)}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
        <Stack.Screen
          name="[...unmatched]"
          options={{ title: "Tidak Ditemukan" }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TiketProvider>
          <AuthGuard />
        </TiketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
