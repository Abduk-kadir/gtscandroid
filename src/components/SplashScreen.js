import * as ExpoSplashScreen from "expo-splash-screen";
import { useCallback, useRef } from "react";
import { Image, StatusBar, StyleSheet, View } from "react-native";

export default function CustomSplash() {
  const didHideNativeSplash = useRef(false);

  const hideNativeSplash = useCallback(() => {
    if (didHideNativeSplash.current) return;
    didHideNativeSplash.current = true;
    ExpoSplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <View style={styles.container} onLayout={hideNativeSplash}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <Image
        source={require("../../assets/images/splash-icon.jpg")}
        style={styles.image}
        resizeMode="cover"
        onLoadEnd={hideNativeSplash}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
    backgroundColor: "#ffffff",
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
});
