
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Stack, router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useDispatch } from "react-redux";
import Loader from "../../components/loader";
import ToastMessage from "../../components/toastmessage";
import { resetLoginState } from "../../redux/slices/email/emailSlice";
import { getApiBaseURL } from "../../utils/baseUrl";

const COLORS = {
  accent: "#007aff",
};

const screenOptions = {
  headerStyle: { backgroundColor: COLORS.accent },
  headerTintColor: "#ffffff",
  headerTitleStyle: { fontWeight: "700", fontSize: 18, letterSpacing: 0.3 },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: "#eef2ff" },
};

export default function AuthLayout() {
  const dispatch = useDispatch();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const webAppUrl = await AsyncStorage.getItem("webAppUrl");
      let userRole = null;
      let fcmToken = "";
      if (webAppUrl) {
        const queryString = webAppUrl.split("?")[1] ?? "";
        const params = new URLSearchParams(queryString);
        userRole = params.get("userRole");
        fcmToken = params.get("fcmToken") ?? "";
      }

      let logoutOk = true;
      let logoutMessage = "Logout successful";
      if (webAppUrl) {
        try {
          const apiBaseURL = await getApiBaseURL();
          const logoutPath =
            userRole === "Parent"
              ? "/api/parmanent-personal-information/logout"
              : "/api/staff/logout";
          const { data } = await axios.post(`${apiBaseURL}${logoutPath}`, { fcmToken });
          if (typeof data?.message === "string" && data.message.trim()) {
            logoutMessage = data.message;
          }
        } catch (apiErr) {
          console.log("logout API error:", apiErr?.message);
          logoutOk = false;
          const apiError = apiErr?.response?.data;
          logoutMessage =
            (typeof apiError === "string" && apiError) ||
            apiError?.message ||
            apiErr?.message ||
            "Logout failed";
        }
      }

      await AsyncStorage.removeMany(["user", "webAppUrl"]);
      dispatch(resetLoginState());

      setLoggingOut(false);
      ToastMessage(logoutOk ? "success" : "error", logoutMessage, "");
      await new Promise((resolve) => setTimeout(resolve, 1200));

      // Go straight to the login screen and drop the WebApp screen from the
      // stack so the login page is shown first (no back navigation into the
      // logged-in WebView, and no loader flash from the root index redirect).
      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace("/(auth)");
    } catch (err) {
      console.log("logout error is:", err?.message);
      setLoggingOut(false);
      ToastMessage("error", err?.message ?? "Logout failed", "");
    }
  };

  return (
    <View style={{ flex: 1 }}>
    {loggingOut && (
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 20,
          elevation: 20,
          backgroundColor: "rgba(255,255,255,0.6)",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Loader />
      </View>
    )}
    <Stack screenOptions={screenOptions}>
      <Stack.Screen name="selectinstitute" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        options={{
          headerTitle: "",
          headerRight: () => (
            <Pressable
              onPress={handleLogout}
              disabled={loggingOut}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginRight: 12,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor: "rgba(255,255,255,0.18)",
              }}
            >
              <Ionicons name="log-out-outline" size={20} color="white" />
              <Text style={{ color: "white", fontSize: 14, fontWeight: "600" }}>
                Logout
              </Text>
            </Pressable>
          ),
        }}
        name="WebAppScreen"
      />
      <Stack.Screen options={{ title: "Verify OTP" }} name="otp" />
    </Stack>
    </View>
  );
}
