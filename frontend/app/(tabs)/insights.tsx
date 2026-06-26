import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

import { useTheme } from "@/src/contexts/ThemeContext";
import { api } from "@/src/lib/api";
import { Card, GradientCard, ScreenHeader, GradientButton, EmptyState } from "@/src/components/ui";
import { spacing, gradients } from "@/src/lib/theme";

export default function Insights() {
  const { colors } = useTheme();
  const router = useRouter();
  const [insights, setInsights] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api<{ insights: string[] }>("/insights");
      setInsights(r.insights || []);
    } catch {} finally { setLoading(false); }
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    try {
      const r = await api<{ insights: string[] }>("/insights/refresh", { method: "POST" });
      setInsights(r.insights || []);
    } catch {} finally { setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        title="AI Insights"
        subtitle="Hinglish dost ki tarah"
        right={
          <TouchableOpacity testID="refresh-insights" onPress={refresh} style={{ padding: 8 }}>
            {refreshing ? <ActivityIndicator color={colors.primary} /> : <MaterialIcons name="refresh" size={22} color={colors.text} />}
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120, gap: 12 }}>
        <GradientCard colors={gradients.secondary as any} testID="ai-header-card">
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" }}>
              <MaterialIcons name="auto-awesome" size={24} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>Powered by Claude Sonnet 4.5</Text>
              <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 12 }}>Smart insights, refreshed daily</Text>
            </View>
          </View>
        </GradientCard>

        {loading && !insights.length ? (
          <View style={{ paddingVertical: 40, alignItems: "center" }}>
            <ActivityIndicator color={colors.primary} />
            <Text style={{ color: colors.textMuted, marginTop: 8 }}>Generating insights…</Text>
          </View>
        ) : insights.length ? (
          insights.map((line, i) => (
            <Card key={i} testID={`insight-${i}`}>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <MaterialIcons name="bolt" size={20} color={colors.primary} />
                <Text style={{ color: colors.text, fontSize: 14, flex: 1, lineHeight: 20 }}>{line}</Text>
              </View>
            </Card>
          ))
        ) : (
          <EmptyState icon="auto-awesome" title="No insights yet" message="Add transactions to unlock personalized AI insights." />
        )}

        <Card>
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: `${colors.info}22`, alignItems: "center", justifyContent: "center" }}>
              <MaterialIcons name="event-note" size={22} color={colors.info} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: "700" }}>Weekly Report</Text>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>Auto-generated every Sunday</Text>
            </View>
            <TouchableOpacity testID="open-weekly-report" onPress={() => router.push("/report" as any)}>
              <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        </Card>

        <Card>
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: `${colors.warning}22`, alignItems: "center", justifyContent: "center" }}>
              <MaterialIcons name="autorenew" size={22} color={colors.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: "700" }}>Recurring Expenses</Text>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>EMIs, subscriptions and bills</Text>
            </View>
            <TouchableOpacity testID="open-recurring" onPress={() => router.push("/recurring" as any)}>
              <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
