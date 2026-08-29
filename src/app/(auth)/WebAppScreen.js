import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

import NoInternetScreen from "../../components/NoInternetScreen";
import {
  setupNotificationHandler,
  setupNotificationListeners,
} from "../../services/notification";

export default function WebAppScreen() {
  const [webUrl, setWebUrl] = useState("");
  const [isConnected, setIsConnected] = useState(true);
  const webViewRef = useRef(null);
  const canGoBackRef = useRef(false);
  useEffect(() => {
    const checkInternet = async () => {
      const state = await NetInfo.fetch();
      setIsConnected(state.isConnected ?? true);
    };

    checkInternet();

    // Listen for network changes
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? true);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    AsyncStorage.getItem("webAppUrl").then((url) => {
      console.log("WebAppScreen webUrl:", url);
      setWebUrl(url ?? "");
    });
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBackRef.current && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      BackHandler.exitApp();
      return true;
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    setupNotificationHandler();
  }, []);
  useEffect(() => {
    if (!webUrl) return;

    const cleanupListeners = setupNotificationListeners(webViewRef);

    return () => {
      if (cleanupListeners) cleanupListeners();
    };
  }, [webUrl]);

  if (!isConnected) {
    return (
      <NoInternetScreen
        onRetry={() => {
          NetInfo.fetch().then((state) => {
            setIsConnected(state.isConnected ?? true);
          });
        }}
      />
    );
  }

  if (!webUrl) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#4626f9" />
      </View>
    );
  }

  return (
    <WebView
     ref={webViewRef}
      key={webUrl}
      style={styles.container}
      source={{ uri: webUrl }}
      incognito
      cacheEnabled={false}
      sharedCookiesEnabled={false}
      onNavigationStateChange={(navState) => {
        canGoBackRef.current = navState.canGoBack;
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
