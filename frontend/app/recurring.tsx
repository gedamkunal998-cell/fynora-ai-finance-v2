import React, { useCallback, useState } from "react";
import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";

import { useTheme } from "@/src/contexts/ThemeContext";
import { api } from "@/src/lib/api";
import { Card, CategoryIcon, EmptyState, ScreenHeader } from "@/src/components/ui";
import { formatINR, relativeDay } from "@/src/lib/format";
import { spacing } from "@/src/lib/theme";

export default function Recurring() {
  const { colors } = useTheme();
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const load = useCallback(async () => {
    try { setItems(await api<any[]>("/recurring")); } catch {}
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Recurring Expenses" back onBack={() => router.back()} subtitle="EMIs, subscriptions, bills" />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100, gap: 8 }}>
        {!items.length ? <EmptyState icon="autorenew" title="No recurring patterns" message="Once we see repeat charges, they'll show up here." /> : null}
        {items.map((r, i) => (
          <Card key={i} padded={false} testID={`recurring-${i}`}>
            <View style={{ flexDirection: "row", alignItems: "center", padding: 14, gap: 12 }}>
              <CategoryIcon category={r.category} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: "700" }} numberOfLines={1}>{r.merchant}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                  {r.count}× · avg {formatINR(r.avg_amount)} · last {r.last_date ? relativeDay(r.last_date) : "—"}
                </Text>
              </View>
              <Text style={{ color: colors.danger, fontWeight: "700" }}>{formatINR(r.avg_amount)}</Text>
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
