import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Toast from "react-native-toast-message";
import { Provider } from "react-redux";
import CustomSplash from "../components/SplashScreen";
import store from "../redux/store/store";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppIsReady(true);
      SplashScreen.hideAsync().catch(() => {});
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.root}>
      <Provider store={store}>
        <Stack screenOptions={{ headerShown: false }} />
        <Toast />
      </Provider>
      {!appIsReady && <CustomSplash />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
