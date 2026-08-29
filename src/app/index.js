import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

// Import your No Internet Screen
import NoInternetScreen from "../components/NoInternetScreen"; // ← Change path if needed

export default function Index() {
  const [ready, setReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    // Check internet connection
    const checkInternet = async () => {
      const state = await NetInfo.fetch();
      setIsConnected(state.isConnected);
    };

    checkInternet();

    // Listen for network changes
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const webAppUrl = await AsyncStorage.getItem("webAppUrl");

        // Only a saved webAppUrl means login actually completed.
        // "user" is written as soon as the login API responds (before the
        // student is selected), so it must not count as a valid session.
        setHasSession(!!webAppUrl);
      } catch {
        setHasSession(false);
      } finally {
        setReady(true);
      }
    };

    checkSession();
  }, []);

  // Show No Internet Screen if offline
  if (!isConnected) {
    return (
      <NoInternetScreen
        onRetry={() => {
          NetInfo.fetch().then((state) => {
            setIsConnected(state.isConnected);
          });
        }}
      />
    );
  }

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#4626f9" />
      </View>
    );
  }

  if (hasSession) {
    return <Redirect href="/(auth)/WebAppScreen" />;
  }

  return <Redirect href="/(auth)/selectinstitute" />;
}