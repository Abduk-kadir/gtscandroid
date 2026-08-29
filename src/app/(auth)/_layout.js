
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Stack, router } from "expo-router";
import { Pressable, Text } from "react-native";
import { useDispatch } from "react-redux";
import { resetLoginState } from "../../redux/slices/email/emailSlice";
import baseURL from "../../utils/baseUrl";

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

  const handleLogout = async () => {
    try {
      const userData = await AsyncStorage.getItem("user");
      const user = userData ? JSON.parse(userData) : null;
      const token = user?.token;
      const device_token = user?.device_token;

      if (token) {
        try {
          const formData = new FormData();
          formData.append("device_token", device_token ?? "");
          await axios.post(`${baseURL}mobile/MobileCommon/logout`, formData, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          });
        } catch (apiErr) {
          console.log("logout API error:", apiErr?.message);
        }
      }

      await AsyncStorage.removeMany(["user", "webAppUrl"]);
      dispatch(resetLoginState());

      // Go straight to the login screen and drop the WebApp screen from the
      // stack so the login page is shown first (no back navigation into the
      // logged-in WebView, and no loader flash from the root index redirect).
      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace("/(auth)");
    } catch (err) {
      console.log("logout error is:", err?.message);
    }
  };

  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Screen name="selectinstitute" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        options={{
          headerTitle: "",
          headerRight: () => (
            <Pressable
              onPress={handleLogout}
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
  );
}
