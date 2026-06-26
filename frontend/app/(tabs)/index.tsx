import React, { useCallback, useEffect, useState } from "react";
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useFocusEffect } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

import { useTheme } from "@/src/contexts/ThemeContext";
import { useAuth } from "@/src/contexts/AuthContext";
import { api } from "@/src/lib/api";
import { formatINR, relativeDay } from "@/src/lib/format";
import { t } from "@/src/lib/i18n";
import { Card, CategoryIcon, FynoraLogo, GradientCard, ScreenHeader } from "@/src/components/ui";
import { GaugeChart, DonutChart } from "@/src/components/charts";
import { gradients, spacing } from "@/src/lib/theme";

type Dash = {
  income: number;
  expenses: number;
  savings: number;
  spending_score: number;
  rating: string;
  categories: { category: string; amount: number }[];
  recent: any[];
  month: string;
};

export default function Dashboard() {
  const { colors, language } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<Dash | null>(null);
  const [streak, setStreak] = useState<{ current_streak: number; best_streak: number } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [d, s] = await Promise.all([api<Dash>("/dashboard"), api<any>("/streak")]);
      setData(d); setStreak(s);
    } catch (e) {
      // ignore
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));
  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };
  const w = Dimensions.get("window").width;

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        testID="dashboard-scroll"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", padding: spacing.lg, gap: 12 }}>
          <FynoraLogo size={36} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>Namaste 🙏</Text>
            <Text style={{ color: colors.text, fontWeight: "700", fontSize: 16 }}>{user?.name?.split(" ")[0] || "Friend"}</Text>
          </View>
          <TouchableOpacity testID="open-settings" onPress={() => router.push("/settings" as any)} style={{ padding: 8 }}>
            <MaterialIcons name="settings" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Score card */}
        <View style={{ paddingHorizontal: spacing.lg }}>
          <GradientCard colors={gradients.secondary as any} style={{ padding: 18 }} testID="score-card">
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View>
                <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 12 }}>{data?.month || t("this_month", language)}</Text>
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 22 }}>{t("spending_score", language)}</Text>
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 14, marginTop: 4 }}>
                  {data?.rating || "—"}
                </Text>
              </View>
              <View>
                <GaugeChart score={data?.spending_score ?? 0} size={160} />
              </View>
            </View>
          </GradientCard>
        </View>

        {/* Income / Expense / Savings */}
        <View style={{ padding: spacing.lg, gap: spacing.sm }}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <StatCard label={t("income", language)} value={data?.income || 0} icon="trending-up" color="#00D09C" testID="stat-income" />
            <StatCard label={t("expenses", language)} value={data?.expenses || 0} icon="trending-down" color="#EF4444" testID="stat-expenses" />
          </View>
          <StatCard
            label={t("savings", language)}
            value={data?.savings || 0}
            icon="savings"
            color="#6366F1"
            full
            testID="stat-savings"
          />
        </View>

        {/* Streak */}
        <View style={{ paddingHorizontal: spacing.lg }}>
          <Card testID="streak-card">
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: "#F9731622", alignItems: "center", justifyContent: "center" }}>
                <MaterialIcons name="local-fire-department" size={26} color="#F97316" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}>No Spend Streak</Text>
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                  Current: <Text style={{ color: colors.text, fontWeight: "700" }}>{streak?.current_streak ?? 0} days</Text> · Best:{" "}
                  <Text style={{ color: colors.text, fontWeight: "700" }}>{streak?.best_streak ?? 0} days</Text>
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={colors.textMuted} />
            </View>
          </Card>
        </View>

        {/* Quick actions */}
        <View style={{ padding: spacing.lg, flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
          <QuickAction icon="add-circle" label="Add" onPress={() => router.push("/add-transaction" as any)} testID="quick-add" />
          <QuickAction icon="sms" label="Scan SMS" onPress={() => router.push("/scan-sms" as any)} testID="quick-sms" />
          <QuickAction icon="flag" label="Goals" onPress={() => router.push("/goals" as any)} testID="quick-goals" />
          <QuickAction icon="calendar-today" label="Calendar" onPress={() => router.push("/calendar" as any)} testID="quick-calendar" />
          <QuickAction icon="emoji-events" label="Badges" onPress={() => router.push("/achievements" as any)} testID="quick-achievements" />
          <QuickAction icon="storefront" label="Merchants" onPress={() => router.push("/merchants" as any)} testID="quick-merchants" />
        </View>

        {/* Category breakdown */}
        {data?.categories?.length ? (
          <View style={{ paddingHorizontal: spacing.lg, marginBottom: 16 }}>
            <Card testID="categories-card">
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <Text style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}>Where it went</Text>
                <TouchableOpacity onPress={() => router.push("/(tabs)/budgets" as any)}>
                  <Text style={{ color: colors.primary, fontSize: 12, fontWeight: "600" }}>Manage budgets</Text>
                </TouchableOpacity>
              </View>
              <View style={{ flexDirection: "row", gap: 18, alignItems: "center" }}>
                <DonutChart
                  data={data.categories.slice(0, 6).map((c) => ({ label: c.category, value: c.amount }))}
                  size={140}
                  thickness={20}
                  centerLabel={formatINR(data.expenses, true)}
                  centerSub="Total"
                />
                <View style={{ flex: 1, gap: 6 }}>
                  {data.categories.slice(0, 5).map((c) => (
                    <View key={c.category} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <CategoryIcon category={c.category} size={26} />
                      <Text style={{ color: colors.text, flex: 1, fontSize: 12 }} numberOfLines={1}>{c.category}</Text>
                      <Text style={{ color: colors.textMuted, fontSize: 12 }}>{formatINR(c.amount, true)}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </Card>
          </View>
        ) : null}

        {/* Recent transactions */}
        <View style={{ paddingHorizontal: spacing.lg }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <Text style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}>{t("recent", language)}</Text>
            <TouchableOpacity testID="see-all-txns" onPress={() => router.push("/(tabs)/transactions" as any)}>
              <Text style={{ color: colors.primary, fontSize: 12, fontWeight: "600" }}>{t("see_all", language)}</Text>
            </TouchableOpacity>
          </View>
          <View style={{ gap: 8 }}>
            {(data?.recent || []).map((tx) => (
              <Card key={tx.txn_id} padded={false} testID={`recent-${tx.txn_id}`}>
                <View style={{ flexDirection: "row", alignItems: "center", padding: 14, gap: 12 }}>
                  <CategoryIcon category={tx.category} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: "600", fontSize: 14 }} numberOfLines={1}>
                      {tx.merchant}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                      {tx.category} · {relativeDay(tx.date)}
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: tx.type === "credit" ? colors.success : colors.danger,
                      fontWeight: "700",
                      fontSize: 14,
                    }}
                  >
                    {tx.type === "credit" ? "+" : "-"}
                    {formatINR(tx.amount)}
                  </Text>
                </View>
              </Card>
            ))}
            {!data?.recent?.length ? (
              <Card>
                <Text style={{ color: colors.textMuted, fontSize: 13 }}>
                  No transactions yet. Tap Add to log your first one, or import SMS from the Scan SMS card.
                </Text>
              </Card>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  label, value, icon, color, full, testID,
}: { label: string; value: number; icon: string; color: string; full?: boolean; testID?: string }) {
  const { colors } = useTheme();
  return (
    <View testID={testID} style={{ flex: full ? undefined : 1, width: full ? "100%" : undefined, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 18, padding: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: `${color}22`, alignItems: "center", justifyContent: "center" }}>
          <MaterialIcons name={icon as any} size={18} color={color} />
        </View>
        <Text style={{ color: colors.textMuted, fontSize: 12 }}>{label}</Text>
      </View>
      <Text style={{ color: colors.text, fontWeight: "800", fontSize: 20 }}>{formatINR(value)}</Text>
    </View>
  );
}

function QuickAction({ icon, label, onPress, testID }: { icon: string; label: string; onPress: () => void; testID?: string }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity testID={testID} onPress={onPress} activeOpacity={0.8} style={{ flexBasis: "30%", flexGrow: 1, alignItems: "center", paddingVertical: 14, borderRadius: 16, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, gap: 6 }}>
      <MaterialIcons name={icon as any} size={22} color={colors.primary} />
      <Text style={{ color: colors.text, fontSize: 12, fontWeight: "600" }}>{label}</Text>
    </TouchableOpacity>
  );
}
