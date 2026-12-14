import { MobileScreen, ProfileBlocks, SectionTitle, Card, AnimPressable } from "../components/mobile-ui";
import { useAuth } from "../lib/use-auth";
import {
  authenticateWithBiometrics,
  clearBiometricVault,
  getBiometricStatus,
  getBiometricVault,
  saveBiometricVault,
  type BiometricStatus
} from "../lib/biometrics";
import { updateProfileSettings } from "@medicare/api-client";
import { useEffect, useState } from "react";
import { Alert, Linking, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";

export default function ProfileScreen() {
  const { user, token, logout, refetchUser } = useAuth();
  const router = useRouter();
  const [optimisticSettings, setOptimisticSettings] = useState<{
    biometricLogin?: boolean;
    notificationsEnabled?: boolean;
  }>({});
  const [savingSettings, setSavingSettings] = useState(false);
  const [bioStatus, setBioStatus] = useState<BiometricStatus | null>(null);
  const [bioLinkedEmail, setBioLinkedEmail] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getBiometricStatus(), getBiometricVault()]).then(([status, vault]) => {
      if (!active) return;
      setBioStatus(status);
      setBioLinkedEmail(vault?.email ?? null);
    });
    return () => {
      active = false;
    };
  }, []);

  const biometricOn = optimisticSettings.biometricLogin ?? user?.settings?.biometricLogin ?? true;
  const notificationsOn =
    optimisticSettings.notificationsEnabled ?? user?.settings?.notificationsEnabled ?? true;

  async function saveSetting(key: "biometricLogin" | "notificationsEnabled", value: boolean) {
    setOptimisticSettings((prev) => ({ ...prev, [key]: value }));
    setSavingSettings(true);
    try {
      await updateProfileSettings({ [key]: value });
      await refetchUser();
      setOptimisticSettings((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    } catch (err: any) {
      Alert.alert("Settings update failed", err?.message || "Unable to save settings.");
      setOptimisticSettings((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleEnrollFingerprint() {
    const res = await authenticateWithBiometrics("Scan your fingerprint to link with MediCare AI");
    if (!res.ok) {
      if (res.reason === "not_enrolled") {
        Alert.alert(
          "No Fingerprint Enrolled",
          res.message || "Add a fingerprint in your phone's Security settings first.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Phone Settings", onPress: () => Linking.openSettings() }
          ]
        );
      } else if (res.reason !== "cancelled") {
        Alert.alert("Fingerprint Verification", res.message || "Could not verify fingerprint.");
      }
      return false;
    }

    if (token && user?.email) {
      await saveBiometricVault({
        email: user.email,
        name: user.name,
        role: user.role,
        token
      });
      setBioLinkedEmail(user.email);
    }
    await saveSetting("biometricLogin", true);
    Alert.alert("Fingerprint Added", "Your fingerprint is now linked for quick biometric sign-in.");
    return true;
  }

  async function toggleSetting(key: "biometricLogin" | "notificationsEnabled", value: boolean) {
    if (key === "biometricLogin") {
      if (value) {
        await handleEnrollFingerprint();
      } else {
        await clearBiometricVault();
        setBioLinkedEmail(null);
        await saveSetting("biometricLogin", false);
      }
      return;
    }
    await saveSetting(key, value);
  }

  const isAdminOrPharmacist = user?.role === "pharmacist" || user?.role === "admin";
  const initials = (user?.name || "PO")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (isAdminOrPharmacist) {
    return (
      <MobileScreen
        activePath="/profile"
        title="Pharmacy Profile"
        subtitle="Store details, license & operations"
      >
        {/* Pharma Account Card */}
        <Card style={styles.accountCard}>
          <View style={styles.pharmaAvatar}>
            <Text style={styles.pharmaAvatarText}>{initials}</Text>
          </View>
          <Text style={styles.accountName}>{user?.name || "Pharma Owner"}</Text>
          <Text style={styles.accountMeta}>{user?.email || "pharma@email.com"}</Text>
          <Text style={styles.accountMeta}>{user?.phone || "+91 99999 11111"}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>🏥 Verified Pharmacist Partner</Text>
          </View>
          <View style={styles.actionRow}>
            <AnimPressable
              containerStyle={{ flex: 1 }}
              scaleTo={0.96}
              onPress={() => router.push("/profile/edit")}
              style={styles.editBtn}
            >
              <Text style={styles.editBtnText}>✏️ Edit Profile</Text>
            </AnimPressable>
            <AnimPressable
              containerStyle={{ flex: 1 }}
              scaleTo={0.96}
              onPress={async () => {
                await logout();
                router.replace("/login");
              }}
              style={styles.logoutBtn}
            >
              <Text style={styles.logoutBtnText}>🚪 Log Out</Text>
            </AnimPressable>
          </View>
        </Card>

        {/* Store Details */}
        <SectionTitle title="Partner Store Details" />
        <Card soft style={styles.storeCard}>
          <View style={styles.storeRow}>
            <Text style={styles.storeLabel}>Pharmacy Name</Text>
            <Text style={styles.storeValue}>CityCare Central Pharmacy</Text>
          </View>
          <View style={styles.storeRow}>
            <Text style={styles.storeLabel}>Store ID</Text>
            <Text style={styles.storeValue}>#PH-4921</Text>
          </View>
          <View style={styles.storeRow}>
            <Text style={styles.storeLabel}>Drug License</Text>
            <Text style={styles.storeValue}>DL-MH-2026-8849</Text>
          </View>
          <View style={styles.storeRow}>
            <Text style={styles.storeLabel}>Status</Text>
            <Text style={[styles.storeValue, { color: "#059669" }]}>● Active · Live Dispensing</Text>
          </View>
        </Card>

        {/* Operations Shortcuts */}
        <SectionTitle title="Quick Operations" />
        <Card style={styles.opsCard}>
          <AnimPressable
            scaleTo={0.97}
            onPress={() => router.push("/admin")}
            style={styles.primaryOpsBtn}
          >
            <Text style={styles.primaryOpsBtnText}>📦 Open Stock & Delivery Manager</Text>
          </AnimPressable>
          <AnimPressable
            scaleTo={0.97}
            onPress={() => router.push("/prescriptions/vault-review")}
            style={styles.secondaryOpsBtn}
          >
            <Text style={styles.secondaryOpsBtnText}>📋 Open Rx Review Queue</Text>
          </AnimPressable>
        </Card>
      </MobileScreen>
    );
  }

  return (
    <MobileScreen activePath="/profile" title="Health Profile" subtitle="Personal info, conditions, and medications">
      <ProfileBlocks />

      <SectionTitle
        title="App settings"
        action={biometricOn ? "Biometric on" : "Biometric off"}
        onActionPress={() => toggleSetting("biometricLogin", !biometricOn)}
      />
      <Card style={styles.settingsCard}>
        <View style={styles.settingRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingTitle}>🔐 {bioStatus?.label || "Fingerprint"} Login</Text>
            <Text style={styles.settingSub}>
              {bioLinkedEmail && bioLinkedEmail === user?.email
                ? `✓ Linked for ${bioLinkedEmail}`
                : bioStatus && !bioStatus.enrolled
                  ? "No fingerprint enrolled on device yet"
                  : "Verify fingerprint to enable 1-tap sign-in"}
            </Text>
          </View>
          <Switch
            value={biometricOn}
            disabled={savingSettings}
            onValueChange={(val) => toggleSetting("biometricLogin", val)}
            trackColor={{ false: "#cbd5e1", true: "#67e8f9" }}
            thumbColor={biometricOn ? "#0891b2" : "#f8fafc"}
          />
        </View>

        <AnimPressable
          scaleTo={0.97}
          onPress={handleEnrollFingerprint}
          style={styles.fingerprintBtn}
        >
          <Text style={styles.fingerprintBtnText}>
            {bioLinkedEmail === user?.email
              ? "👆 Re-verify Fingerprint"
              : "👆 Add / Verify Fingerprint"}
          </Text>
        </AnimPressable>

        <View style={styles.settingDivider} />

        <View style={styles.settingRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingTitle}>🔔 Order & Health Alerts</Text>
            <Text style={styles.settingSub}>Live delivery updates and medication reminders</Text>
          </View>
          <Switch
            value={notificationsOn}
            disabled={savingSettings}
            onValueChange={(val) => toggleSetting("notificationsEnabled", val)}
            trackColor={{ false: "#cbd5e1", true: "#67e8f9" }}
            thumbColor={notificationsOn ? "#0891b2" : "#f8fafc"}
          />
        </View>

        <View style={styles.settingDivider} />

        <Pressable onPress={() => router.push("/profile/addresses")} style={styles.settingLinkRow}>
          <Text style={styles.settingTitle}>📍 Saved Delivery Addresses</Text>
          <Text style={styles.settingChevron}>Manage →</Text>
        </Pressable>

        <View style={styles.settingDivider} />

        <Pressable onPress={() => router.push("/settings/help")} style={styles.settingLinkRow}>
          <Text style={styles.settingTitle}>❓ Help & Support</Text>
          <Text style={styles.settingChevron}>Open →</Text>
        </Pressable>
      </Card>

      <View style={{ marginTop: 12, marginBottom: 40 }}>
        <AnimPressable
          scaleTo={0.96}
          onPress={async () => {
            await logout();
            router.replace("/login");
          }}
          style={{
            backgroundColor: "#fee2e2",
            borderWidth: 1,
            borderColor: "#fca5a5",
            paddingVertical: 14,
            paddingHorizontal: 16,
            borderRadius: 14,
            alignItems: "center"
          }}
        >
          <Text style={{ color: "#dc2626", fontWeight: "bold", fontSize: 15 }}>
            🚪  Log Out
          </Text>
        </AnimPressable>
      </View>
    </MobileScreen>
  );
}

const styles = StyleSheet.create({
  accountCard: { alignItems: "center", padding: 20, gap: 6 },
  pharmaAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#064e3b",
    borderWidth: 3,
    borderColor: "#10b981",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4
  },
  pharmaAvatarText: { color: "#ffffff", fontSize: 22, fontWeight: "800" },
  accountName: { fontSize: 20, fontWeight: "800", color: "#0f172a" },
  accountMeta: { fontSize: 13, color: "#64748b" },
  roleBadge: {
    marginTop: 4,
    backgroundColor: "#ecfdf5",
    borderColor: "#a7f3d0",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4
  },
  roleBadgeText: { fontSize: 12, fontWeight: "700", color: "#065f46" },
  actionRow: { flexDirection: "row", gap: 10, width: "100%", marginTop: 12 },
  editBtn: {
    backgroundColor: "#f0f9ff",
    borderWidth: 1,
    borderColor: "#bae6fd",
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: "center"
  },
  editBtnText: { color: "#0369a1", fontWeight: "700", fontSize: 13 },
  logoutBtn: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: "center"
  },
  logoutBtnText: { color: "#dc2626", fontWeight: "700", fontSize: 13 },
  storeCard: { gap: 10, backgroundColor: "#ecfdf5", borderColor: "#a7f3d0" },
  storeRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  storeLabel: { fontSize: 13, color: "#475569", fontWeight: "600" },
  storeValue: { fontSize: 13, color: "#0f172a", fontWeight: "700" },
  opsCard: { gap: 10 },
  primaryOpsBtn: {
    backgroundColor: "#0f766e",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center"
  },
  primaryOpsBtnText: { color: "#ffffff", fontWeight: "800", fontSize: 14 },
  secondaryOpsBtn: {
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center"
  },
  secondaryOpsBtnText: { color: "#065f46", fontWeight: "700", fontSize: 14 },
  settingsCard: { gap: 12 },
  settingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  settingLinkRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 4 },
  settingTitle: { fontSize: 14, fontWeight: "700", color: "#0f172a" },
  settingSub: { fontSize: 12, color: "#64748b", marginTop: 2 },
  settingChevron: { fontSize: 13, fontWeight: "700", color: "#0891b2" },
  settingDivider: { height: 1, backgroundColor: "#e2e8f0" },
  fingerprintBtn: {
    backgroundColor: "#ecfeff",
    borderWidth: 1,
    borderColor: "#a5f3fc",
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: "center"
  },
  fingerprintBtnText: { color: "#0e7490", fontWeight: "800", fontSize: 13 }
});
