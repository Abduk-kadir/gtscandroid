import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

const COLORS = {
  accent: "#007aff",
  accentDark: "#0066d6",
  accentLight: "#5ac8fa",
  text: "#111114",
  textMuted: "#6b6b70",
  cardBg: "#ffffff",
  border: "#e2e8f0",
};

export default function SelectInstitute() {
  const goToLogin = () => {
    router.push("/(auth)");
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.accent} />

      <LinearGradient
        colors={[COLORS.accent, COLORS.accentLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <Text style={styles.brand}>GTSC</Text>
        <Text style={styles.heroTitle}>Select your board</Text>
        <Text style={styles.heroSubtitle}>
          Choose CBSE or ICSE to continue to login
        </Text>
      </LinearGradient>

      <View style={styles.sheet}>
        <Pressable
          onPress={goToLogin}
          style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        >
          <LinearGradient
            colors={["#e8f2ff", "#ffffff"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardInner}
          >
            <View style={styles.iconWrap}>
              <Ionicons name="school-outline" size={28} color={COLORS.accent} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>CBSE</Text>
              <Text style={styles.cardHint}>Central Board of Secondary Education</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={COLORS.textMuted} />
          </LinearGradient>
        </Pressable>

        <Pressable
          onPress={goToLogin}
          style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        >
          <LinearGradient
            colors={["#e8f2ff", "#ffffff"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardInner}
          >
            <View style={styles.iconWrap}>
              <Ionicons name="library-outline" size={28} color={COLORS.accent} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>ICSE</Text>
              <Text style={styles.cardHint}>Indian Certificate of Secondary Education</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={COLORS.textMuted} />
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#eef2ff",
  },
  hero: {
    paddingTop: 72,
    paddingHorizontal: 28,
    paddingBottom: 52,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  brand: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 2.4,
    marginBottom: 14,
  },
  heroTitle: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    marginTop: 10,
    color: "rgba(255,255,255,0.88)",
    fontSize: 16,
    lineHeight: 22,
  },
  sheet: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
    gap: 16,
  },
  card: {
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.cardBg,
    shadowColor: COLORS.accent,
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  cardInner: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 22,
    paddingHorizontal: 18,
    gap: 14,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "rgba(0,122,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  cardHint: {
    marginTop: 4,
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
});
