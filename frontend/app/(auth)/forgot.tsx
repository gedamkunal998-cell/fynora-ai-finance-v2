import React, { useState } from "react";
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTheme } from "@/src/contexts/ThemeContext";
import { useAuth } from "@/src/contexts/AuthContext";
import { GradientButton, GhostButton, Input, ScreenHeader } from "@/src/components/ui";

export default function Forgot() {
  const { colors } = useTheme();
  const { forgotPassword, resetPassword } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPw, setNewPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const request = async () => {
    setError(null); setMsg(null); setLoading(true);
    try {
      const r = await forgotPassword(email.trim());
      setMsg("Reset link sent to email (or check below in dev mode).");
      if (r.dev_token) setToken(r.dev_token);
      setStep("reset");
    } catch (e: any) {
      setError(e.message);
    } finally { setLoading(false); }
  };

  const reset = async () => {
    setError(null); setMsg(null); setLoading(true);
    try {
      await resetPassword(token.trim(), newPw);
      setMsg("Password updated. Please log in.");
      setTimeout(() => router.replace("/(auth)/login" as any), 800);
    } catch (e: any) {
      setError(e.message);
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Reset Password" subtitle="We'll send a one-time link" back onBack={() => router.back()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24, gap: 14 }} keyboardShouldPersistTaps="handled">
          {step === "request" ? (
            <>
              <Input testID="forgot-email-input" icon="alternate-email" placeholder="Your registered email" autoCapitalize="none" value={email} onChangeText={setEmail} />
              <GradientButton testID="forgot-submit-button" label="Send reset link" onPress={request} loading={loading} />
              <GhostButton testID="have-token-button" label="I have a token" onPress={() => setStep("reset")} />
            </>
          ) : (
            <>
              <Input testID="reset-token-input" icon="vpn-key" placeholder="Reset token" autoCapitalize="none" value={token} onChangeText={setToken} />
              <Input testID="reset-newpw-input" icon="lock-outline" placeholder="New password" secureTextEntry value={newPw} onChangeText={setNewPw} />
              <GradientButton testID="reset-submit-button" label="Update password" onPress={reset} loading={loading} />
              <GhostButton testID="back-to-request" label="Back" onPress={() => setStep("request")} />
            </>
          )}
          {msg ? <Text style={{ color: colors.primary, fontSize: 13 }}>{msg}</Text> : null}
          {error ? <Text style={{ color: colors.danger, fontSize: 13 }}>{error}</Text> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
