import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

import { useTheme } from "@/src/contexts/ThemeContext";
import { api } from "@/src/lib/api";
import { formatINR } from "@/src/lib/format";
import { Card, CategoryIcon, EmptyState, ScreenHeader, GradientButton } from "@/src/components/ui";
import { spacing } from "@/src/lib/theme";
import { t } from "@/src/lib/i18n";

type Budget = {
  budget_id: string;
  category: string;
  amount: number;
  used: number;
  remaining: number;
  percent: number;
};

export default function Budgets() {
  const { colors, language } = useTheme();
  const router = useRouter();
  const [items, setItems] = useState<Budget[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { setItems(await api<Budget[]>("/budgets")); } catch {}
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const totalBudget = items.reduce((s, b) => s + b.amount, 0);
  const totalUsed = items.reduce((s, b) => s + b.used, 0);

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        title={t("budgets_title", language)}
        subtitle={t("of_used", language, { used: formatINR(totalUsed), total: formatINR(totalBudget) })}
        right={
          <TouchableOpacity
            testID="add-budget-btn"
            onPress={() => router.push("/add-budget" as any)}
            style={{ width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: colors.primary }}
          >
            <MaterialIcons name="add" size={22} color="#000" />
          </TouchableOpacity>
        }
      />
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120, gap: 10 }}
      >
        {!items.length ? (
          <>
            <EmptyState icon="pie-chart-outline" title={t("no_budgets_yet", language)} message={t("no_budgets_hint", language)} />
            <GradientButton testID="create-first-budget" label={t("create_first_budget", language)} onPress={() => router.push("/add-budget" as any)} />
          </>
        ) : (
          items.map((b) => {
            const danger = b.percent >= 90;
            const warn = b.percent >= 70 && b.percent < 90;
            const color = danger ? colors.danger : warn ? colors.warning : colors.primary;
            return (
              <Card key={b.budget_id} testID={`budget-${b.budget_id}`}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <CategoryIcon category={b.category} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}>{b.category}</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                      {formatINR(b.used)} of {formatINR(b.amount)}
                    </Text>
                  </View>
                  <Text style={{ color, fontWeight: "800", fontSize: 16 }}>{Math.round(b.percent)}%</Text>
                </View>
                <View style={{ height: 8, backgroundColor: colors.surfaceAlt, borderRadius: 4, overflow: "hidden", marginTop: 12 }}>
                  <View style={{ width: `${Math.min(100, b.percent)}%`, height: 8, backgroundColor: color }} />
                </View>
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
                  <Text style={{ color: colors.textMuted, fontSize: 11 }}>Remaining</Text>
                  <Text style={{ color: colors.text, fontSize: 12, fontWeight: "600" }}>{formatINR(b.remaining)}</Text>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
