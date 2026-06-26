import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

import { useTheme } from "@/src/contexts/ThemeContext";
import { api } from "@/src/lib/api";
import { Input, GradientButton, ScreenHeader, CategoryIcon } from "@/src/components/ui";
import { ALL_CATEGORIES, spacing } from "@/src/lib/theme";
import { t } from "@/src/lib/i18n";

export default function AddTransaction() {
  const { colors, language } = useTheme();
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [type, setType] = useState<"debit" | "credit">("debit");
  const [category, setCategory] = useState<string | undefined>();
  const [payment, setPayment] = useState("upi");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const save = async () => {
    setErr(null);
    const amt = parseFloat(amount);
    if (!amt || !merchant.trim()) {
      setErr(t("enter_amount_merchant", language));
      return;
    }
    setLoading(true);
    try {
      await api("/transactions", {
        method: "POST",
        body: JSON.stringify({
          amount: amt,
          type,
          merchant: merchant.trim(),
          category,
          payment_method: payment,
          source: "manual",
        }),
      });
      router.back();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={t("add_transaction_title", language)} back onBack={() => router.back()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: 14, paddingBottom: 60 }}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {(["debit", "credit"] as const).map((tp) => (
              <TouchableOpacity
                key={tp}
                testID={`type-${tp}`}
                onPress={() => setType(tp)}
                style={{
                  flex: 1,
                  paddingVertical: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: type === tp ? (tp === "debit" ? colors.danger : colors.success) : colors.border,
                  backgroundColor: type === tp ? `${tp === "debit" ? colors.danger : colors.success}22` : colors.surface,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: tp === "debit" ? colors.danger : colors.success, fontWeight: "700" }}>
                  {tp === "debit" ? t("spent", language) : t("received", language)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Input testID="amount-input" icon="payments" placeholder={t("amount_placeholder", language)} keyboardType="numeric" value={amount} onChangeText={setAmount} />
          <Input testID="merchant-input" icon="storefront" placeholder={t("merchant_placeholder", language)} value={merchant} onChangeText={setMerchant} />

          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 4 }}>{t("category_auto", language)}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 6 }}>
            {ALL_CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c}
                testID={`pick-cat-${c}`}
                onPress={() => setCategory(c === category ? undefined : c)}
                activeOpacity={0.8}
                style={{
                  alignItems: "center",
                  gap: 4,
                  padding: 10,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: category === c ? colors.primary : colors.border,
                  backgroundColor: category === c ? `${colors.primary}22` : colors.surface,
                  width: 84,
                }}
              >
                <CategoryIcon category={c} size={32} />
                <Text style={{ color: colors.text, fontSize: 11 }} numberOfLines={1}>{c}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={{ color: colors.textMuted, fontSize: 12 }}>{t("payment_method", language)}</Text>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {(["upi", "card", "cash", "manual"] as const).map((p) => (
              <TouchableOpacity
                key={p}
                testID={`pay-${p}`}
                onPress={() => setPayment(p)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: payment === p ? colors.primary : colors.border,
                  backgroundColor: payment === p ? `${colors.primary}22` : colors.surface,
                }}
              >
                <Text style={{ color: colors.text, fontWeight: "600", textTransform: "uppercase", fontSize: 11 }}>{t(`payment_${p}`, language)}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {err ? <Text style={{ color: colors.danger, fontSize: 13 }}>{err}</Text> : null}
          <GradientButton testID="save-txn-button" label={t("save_transaction", language)} onPress={save} loading={loading} icon="check" />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
