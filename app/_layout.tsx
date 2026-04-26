import { useEffect, Component } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { Stack, useSegments, Redirect } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { supabase } from "@/lib/supabase";
import { queryClient } from "@/lib/queryClient";
import { useAuthStore } from "@/stores/authStore";
import { DEV_SKIP_AUTH, FAKE_SESSION } from "@/lib/devConfig";
import "../global.css";

// Must be called before any reanimated animation module loads.
// Placed after all imports so it runs after the import block but before
// any screen component imports util.ts transitively.
import { configureReanimatedLogger, ReanimatedLogLevel } from "react-native-reanimated";
configureReanimatedLogger({ level: ReanimatedLogLevel.error });

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
          <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 8 }}>
            Something went wrong
          </Text>
          <Text style={{ fontSize: 13, color: "#666", textAlign: "center" }}>
            {(this.state.error as Error).message}
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { session, isLoading } = useAuthStore();
  const segments = useSegments();

  // Show a spinner while supabase resolves the stored session.
  // This prevents the blank white screen that occurs when the Stack
  // renders before auth state is known.
  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#d946ef" />
      </View>
    );
  }

  const inAuthGroup = segments[0] === "(auth)";

  // Use declarative <Redirect> instead of router.replace() in a useEffect.
  // expo-router v6 processes Redirect synchronously within the render cycle,
  // avoiding the "redirect middleware: Unable to defer" error that occurs when
  // router.replace() is called before navigation is fully initialized.
  if (!session && !inAuthGroup) {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (session && inAuthGroup) {
    return <Redirect href="/(tabs)" />;
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const { setSession, setLoading } = useAuthStore();

  useEffect(() => {
    if (DEV_SKIP_AUTH) {
      setSession(FAKE_SESSION);
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider>
            <StatusBar style="auto" />
            <AuthGuard>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen
                  name="scan"
                  options={{ presentation: "fullScreenModal" }}
                />
                <Stack.Screen name="+not-found" />
              </Stack>
            </AuthGuard>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
