import { useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { supabase } from "../../services/supabase";
import { useTema } from "../../context/ThemeContext";

export default function Login() {
  const { styles, colors, darkMode } = useTema();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nama, setNama] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const submit = async () => {
    if (isRegistering && !nama.trim()) {
      setErrorMsg("Nama tidak boleh kosong.");
      return;
    }
    setLoading(true);
    setErrorMsg("");
    try {
      const result = isRegistering
        ? await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { nama: nama.trim() } },
          })
        : await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
      if (result.error) setErrorMsg(result.error.message);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.safeArea}
      contentContainerStyle={styles.authScrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.authContent}>
        <View style={styles.authBrand}>
          <Image source={require("../../image/ResolveU-Logo.png")} style={styles.authMark} resizeMode="contain" />
          <Image
            source={darkMode ? require("../../image/ResolveU-Text-Dark.png") : require("../../image/ResolveU-Text-Light.png")}
            style={styles.authWordmark}
            resizeMode="contain"
          />
          <Text style={styles.authSubtitle}>
            {isRegistering
              ? "Buat akun untuk mengirim laporan IT kampus"
              : "Masuk untuk mengelola laporan IT kampus"}
          </Text>
        </View>
        <View style={styles.authForm}>
          {isRegistering && (
            <TextInput
              placeholder="Nama"
              placeholderTextColor={colors.inkSubtle}
              style={styles.input}
              value={nama}
              onChangeText={setNama}
            />
          )}
          <TextInput
            placeholder="Email"
            placeholderTextColor={colors.inkSubtle}
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TextInput
            placeholder="Kata sandi"
            placeholderTextColor={colors.inkSubtle}
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          {errorMsg.length > 0 && (
            <View style={styles.errorRow}>
              <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.open} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}
          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={submit}
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          >
            {loading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={styles.submitText}>{isRegistering ? "Daftar" : "Masuk"}</Text>
            )}
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setIsRegistering((value) => !value)}
          style={styles.authToggle}
        >
          <Text style={styles.linkText}>
            {isRegistering ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
