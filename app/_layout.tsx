import { Redirect, Stack, router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { ActivityIndicator, Platform, Pressable, Text, View } from "react-native";
import { useEffect, useRef } from "react";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { TiketProvider } from "../context/TiketContext";
import { ThemeProvider, useTema } from "../context/ThemeContext";
import { buatHeaderOptions } from "../constants/styles";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Komponen dalam: butuh useTema() sehingga berada di dalam ThemeProvider.
function AuthGuard() {
  const segments = useSegments();
  const { isLoading, session, error, cobaUlangProfil, signOut } = useAuth();
  const { styles, colors } = useTema();

  const lastProcessedId = useRef<string | null>(null);

  useEffect(() => {
    if (isLoading || !session || Platform.OS === "web") return;
    const navigateFromNotification = (response: Notifications.NotificationResponse) => {
      const id = response.notification.request.identifier;
      if (lastProcessedId.current === id) return;
      lastProcessedId.current = id;
      const data = response.notification.request.content.data;
      const screen = data?.screen;
      const tiketId = data?.tiket_id;
      if (typeof screen === "string" && screen) router.push(screen as never);
      else if (typeof tiketId === "string" && tiketId) router.push(`/tiket/${tiketId}` as never);
      else router.push("/" as never);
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
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.authErrorContainer}>
        <Text style={styles.errorMessageText}>{error}</Text>
        <View style={styles.authErrorActions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => void cobaUlangProfil()}
            style={styles.submitButton}
          >
            <Text style={styles.submitText}>Coba lagi</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => void signOut()}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryText}>Keluar</Text>
          </Pressable>
        </View>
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
