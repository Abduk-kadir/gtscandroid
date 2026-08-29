import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

export async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) {
    console.log("Push notifications require a physical device");
    return null;
  }

  try {
    // Set default channel for Android
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
      });
    }

    // Request permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.log("Notification permission denied");
      return null;
    }

    // Get native device token (FCM on Android, APNs on iOS)
    const { data: token } = await Notifications.getDevicePushTokenAsync();
    console.log("Native Device Token:", token);

    return token;
  } catch (error) {
    console.log("Failed to get push token:", error?.message);
    return null;
  }
}

// Important: Call this once when app starts
export function setupNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

export function setupNotificationListeners(webViewRef) {
  const receivedListener = Notifications.addNotificationReceivedListener((notification) => {
    console.log("Notification received (foreground):", notification);
    // Optional: Send data to WebView
    if (webViewRef.current) {
      const data = JSON.stringify(notification.request.content.data || {});
      webViewRef.current.injectJavaScript(`
        window.dispatchEvent(new CustomEvent('nativeNotificationReceived', { 
          detail: ${data} 
        }));
      `);
    }
  });

  const responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
    console.log("User tapped notification:", response.notification.request.content.data);
    
    // Send to WebView when user taps
    if (webViewRef.current) {
      const data = JSON.stringify(response.notification.request.content.data || {});
      webViewRef.current.injectJavaScript(`
        window.dispatchEvent(new CustomEvent('nativeNotificationTapped', { 
          detail: ${data} 
        }));
      `);
    }
  });

  return () => {
    receivedListener.remove();
    responseListener.remove();
  };
}