import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { INSTITUTES, setSelectedInstitute } from "../../utils/baseUrl";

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
  const [selectedId, setSelectedId] = useState(null);

  const goToLogin = async () => {
    if (!selectedId) return;
    await setSelectedInstitute(selectedId);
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
        <Text style={styles.heroTitle}>Select Institute</Text>
        <Text style={styles.heroSubtitle}>
          Choose your school to continue to login
        </Text>
      </LinearGradient>

      <View style={styles.sheet}>
        {INSTITUTES.map((institute) => {
          const selected = selectedId === institute.id;
          return (
            <Pressable
              key={institute.id}
              onPress={() => setSelectedId(institute.id)}
              style={({ pressed }) => [
                styles.card,
                selected && styles.cardSelected,
                pressed && styles.cardPressed,
              ]}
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
                  <Text style={styles.cardTitle}>{institute.label}</Text>
                </View>
                <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                  {selected && <View style={styles.radioInner} />}
                </View>
              </LinearGradient>
            </Pressable>
          );
        })}

        <Pressable
          onPress={goToLogin}
          disabled={!selectedId}
          style={({ pressed }) => [
            styles.continueButton,
            !selectedId && styles.continueButtonDisabled,
            pressed && styles.cardPressed,
          ]}
        >
          <Text style={styles.continueText}>Continue</Text>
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
    paddingTop: 56,
    paddingHorizontal: 28,
    paddingBottom: 32,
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
    marginTop: 4,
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
  cardSelected: {
    borderColor: COLORS.accent,
    borderWidth: 2,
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
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
    lineHeight: 22,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.textMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSelected: {
    borderColor: COLORS.accent,
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.accent,
  },
  continueButton: {
    marginTop: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
