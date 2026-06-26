import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

import { useTheme } from "@/src/contexts/ThemeContext";
import { api } from "@/src/lib/api";
import { formatINR, formatDate } from "@/src/lib/format";
import { Card, CategoryIcon, EmptyState, Input, Pill, ScreenHeader } from "@/src/components/ui";
import { ALL_CATEGORIES, spacing } from "@/src/lib/theme";
import { t } from "@/src/lib/i18n";

export default function Transactions() {
  const { colors, language } = useTheme();
  const RANGES = [
    { key: "today", label: t("range_today", language) },
    { key: "week", label: t("range_week", language) },
    { key: "month", label: t("range_month", language) },
    { key: "all", label: t("range_all", language) },
  ];
  const router = useRouter();
  const [range, setRange] = useState("month");
  const [cat, setCat] = useState("All");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ range, ...(cat !== "All" ? { category: cat } : {}), ...(search ? { search } : {}) });
      const data = await api<any[]>(`/transactions?${qs.toString()}`);
      setItems(data);
    } catch {}
  }, [range, cat, search]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const remove = async (id: string) => {
    try { await api(`/transactions/${id}`, { method: "DELETE" }); load(); } catch {}
  };

  const total = items.reduce((s, t) => s + (t.type === "debit" ? t.amount : 0), 0);

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        title={t("transactions_title", language)}
        subtitle={t("items_spent", language, { count: items.length, amount: formatINR(total) })}
        right={
          <TouchableOpacity
            testID="open-add-txn"
            onPress={() => router.push("/add-transaction" as any)}
            style={{ width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: colors.primary }}
          >
            <MaterialIcons name="add" size={22} color="#000" />
          </TouchableOpacity>
        }
      />
      <View style={{ paddingHorizontal: spacing.lg, gap: 10 }}>
        <Input
          testID="txn-search-input"
          icon="search"
          placeholder={t("search_merchant", language)}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={load}
          returnKeyType="search"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 6 }}>
          {RANGES.map((r) => (
            <Pill key={r.key} label={r.label} active={range === r.key} onPress={() => setRange(r.key)} testID={`range-${r.key}`} />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
          <Pill label={t("all_categories", language)} active={cat === "All"} onPress={() => setCat("All")} testID="cat-All" />
          {ALL_CATEGORIES.map((c) => (
            <Pill key={c} label={c} active={cat === c} onPress={() => setCat(c)} testID={`cat-${c}`} />
          ))}
        </ScrollView>
      </View>

      <FlatList
        testID="txn-list"
        data={items}
        keyExtractor={(it) => it.txn_id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120, gap: 8 }}
        ListEmptyComponent={
          <EmptyState
            testID="txn-empty"
            icon="receipt-long"
            title={t("no_transactions", language)}
            message={t("no_transactions_hint", language)}
          />
        }
        renderItem={({ item }) => (
          <Card padded={false} testID={`txn-${item.txn_id}`}>
            <View style={{ flexDirection: "row", alignItems: "center", padding: 14, gap: 12 }}>
              <CategoryIcon category={item.category} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: "600" }} numberOfLines={1}>
                  {item.merchant}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                  {item.category} · {item.payment_method} · {formatDate(item.date)}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={{ color: item.type === "credit" ? colors.success : colors.danger, fontWeight: "700" }}>
                  {item.type === "credit" ? "+" : "-"}{formatINR(item.amount)}
                </Text>
                <TouchableOpacity onPress={() => remove(item.txn_id)} testID={`delete-${item.txn_id}`}>
                  <MaterialIcons name="delete-outline" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        )}
      />
    </SafeAreaView>
  );
}
