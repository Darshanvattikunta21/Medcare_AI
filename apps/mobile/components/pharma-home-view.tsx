import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import {
  fetchAdminSettings,
  getErrorMessage,
  updateAdminStock,
  type AdminSettingsResponse
} from "@medicare/api-client";
import { AnimPressable, Card, SectionTitle } from "./mobile-ui";

const CATEGORY_ICONS: Record<string, string> = {
  tablets: "💊",
  injections: "💉",
  devices: "🩺",
  ayurveda: "🌿",
  baby: "🍼",
  "first-aid": "🩹"
};

export function PharmaHomeView() {
  const router = useRouter();
  const [data, setData] = useState<AdminSettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminSettings()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        // Fallback handled in UI
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function quickRestock(medicineId: string) {
    setUpdatingId(medicineId);
    try {
      await updateAdminStock({ medicineId, stockStatus: "in_stock" });
      setData((prev) =>
        prev
          ? {
              ...prev,
              medicines: prev.medicines.map((m) =>
                m.id === medicineId ? { ...m, stockStatus: "in_stock" } : m
              )
            }
          : prev
      );
    } catch (err) {
      Alert.alert("Restock failed", getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  }

  const allMeds = data?.medicines ?? [];
  const inStock = allMeds.filter((m) => m.stockStatus === "in_stock");
  const limited = allMeds.filter((m) => m.stockStatus === "limited");
  const outOfStock = allMeds.filter((m) => m.stockStatus === "out_of_stock");
  const alertMeds = [...outOfStock, ...limited];

  return (
    <View style={styles.container}>
      {/* Store Overview Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <View style={styles.portalPill}>
              <Text style={styles.portalPillText}>PHARMACY OPERATIONS</Text>
            </View>
            <Text style={styles.heroTitle}>CityCare Central Pharmacy</Text>
            <Text style={styles.heroSub}>Store #PH-4921 · License DL-MH-2026-8849</Text>
          </View>
          <View style={styles.heroBadgeCircle}>
            <Text style={styles.heroEmoji}>🏪</Text>
          </View>
        </View>

        <View style={styles.heroActions}>
          <AnimPressable
            containerStyle={{ flex: 1 }}
            scaleTo={0.96}
            onPress={() => router.push("/admin")}
            style={styles.heroPrimaryBtn}
          >
            <Text style={styles.heroPrimaryBtnText}>📦 Stock Manager</Text>
          </AnimPressable>
          <AnimPressable
            containerStyle={{ flex: 1 }}
            scaleTo={0.96}
            onPress={() => router.push("/prescriptions/vault-review")}
            style={styles.heroSecondaryBtn}
          >
            <Text style={styles.heroSecondaryBtnText}>📋 Rx Queue</Text>
          </AnimPressable>
        </View>
      </View>

      {/* Real-Time Inventory Status */}
      <SectionTitle title="Real-Time Inventory" action={`${allMeds.length} items`} />
      <View style={styles.statusRow}>
        <View style={[styles.statusBox, styles.statusGreen]}>
          <Text style={[styles.statusCount, { color: "#15803d" }]}>
            {loading ? "…" : inStock.length}
          </Text>
          <Text style={[styles.statusLabel, { color: "#166534" }]}>In Stock</Text>
        </View>
        <View style={[styles.statusBox, styles.statusYellow]}>
          <Text style={[styles.statusCount, { color: "#a16207" }]}>
            {loading ? "…" : limited.length}
          </Text>
          <Text style={[styles.statusLabel, { color: "#854d0e" }]}>Limited</Text>
        </View>
        <View style={[styles.statusBox, styles.statusRed]}>
          <Text style={[styles.statusCount, { color: "#b91c1c" }]}>
            {loading ? "…" : outOfStock.length}
          </Text>
          <Text style={[styles.statusLabel, { color: "#991b1b" }]}>Out of Stock</Text>
        </View>
      </View>

      {/* Stock Attention Needed */}
      {alertMeds.length > 0 && (
        <>
          <SectionTitle title="Stock Attention Needed" action={`${alertMeds.length} alerts`} />
          <View style={styles.alertList}>
            {alertMeds.slice(0, 4).map((med) => {
              const isOut = med.stockStatus === "out_of_stock";
              const isUpdating = updatingId === med.id;
              const icon = CATEGORY_ICONS[med.category] ?? "💊";
              return (
                <Card
                  key={med.id}
                  style={[
                    styles.alertCard,
                    { borderLeftWidth: 4, borderLeftColor: isOut ? "#dc2626" : "#d97706" }
                  ]}
                >
                  <View style={styles.alertLeft}>
                    <View style={styles.alertIconCircle}>
                      <Text style={styles.alertIcon}>{icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.alertName} numberOfLines={1}>{med.name}</Text>
                      <Text style={[styles.alertStatus, { color: isOut ? "#dc2626" : "#d97706" }]}>
                        {isOut ? "Out of stock" : "Low stock"}
                      </Text>
                    </View>
                  </View>
                  <AnimPressable
                    scaleTo={0.95}
                    disabled={isUpdating}
                    onPress={() => quickRestock(med.id)}
                    style={styles.restockBtn}
                  >
                    {isUpdating ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Text style={styles.restockBtnText}>Restock</Text>
                    )}
                  </AnimPressable>
                </Card>
              );
            })}
          </View>
        </>
      )}

      {/* Operations Hub 2x2 Grid */}
      <SectionTitle title="Operations Hub" action="Manage" />
      <View style={styles.opsGrid}>
        <View style={styles.opsRow}>
          <AnimPressable
            containerStyle={styles.opsCol}
            scaleTo={0.97}
            onPress={() => router.push("/admin")}
            style={styles.opsCard}
          >
            <View style={[styles.opsIconBadge, { backgroundColor: "#ecfdf5" }]}>
              <Text style={styles.opsIcon}>📦</Text>
            </View>
            <Text style={styles.opsTitle}>Inventory Matrix</Text>
            <Text style={styles.opsSub}>Toggle stock across all 6 medicine categories.</Text>
          </AnimPressable>

          <AnimPressable
            containerStyle={styles.opsCol}
            scaleTo={0.97}
            onPress={() => router.push("/admin")}
            style={styles.opsCard}
          >
            <View style={[styles.opsIconBadge, { backgroundColor: "#eff6ff" }]}>
              <Text style={styles.opsIcon}>🚚</Text>
            </View>
            <Text style={styles.opsTitle}>Delivery Engine</Text>
            <Text style={styles.opsSub}>
              Base ₹{data?.deliveryBaseCharge ?? 20} + ₹{data?.deliveryRatePerKm ?? 5}/km
            </Text>
          </AnimPressable>
        </View>

        <View style={styles.opsRow}>
          <AnimPressable
            containerStyle={styles.opsCol}
            scaleTo={0.97}
            onPress={() => router.push("/prescriptions/vault-review")}
            style={styles.opsCard}
          >
            <View style={[styles.opsIconBadge, { backgroundColor: "#fef3c7" }]}>
              <Text style={styles.opsIcon}>📋</Text>
            </View>
            <Text style={styles.opsTitle}>Rx Review Queue</Text>
            <Text style={styles.opsSub}>Verify and approve uploaded prescriptions.</Text>
          </AnimPressable>

          <AnimPressable
            containerStyle={styles.opsCol}
            scaleTo={0.97}
            onPress={() => router.push("/orders")}
            style={styles.opsCard}
          >
            <View style={[styles.opsIconBadge, { backgroundColor: "#f3e8ff" }]}>
              <Text style={styles.opsIcon}>🧾</Text>
            </View>
            <Text style={styles.opsTitle}>Dispatch Orders</Text>
            <Text style={styles.opsSub}>Track live deliveries, riders, and ETAs.</Text>
          </AnimPressable>
        </View>
      </View>

      {/* Automated Dispatch Formula Banner */}
      <Card soft style={styles.formulaBanner}>
        <View style={{ flex: 1 }}>
          <Text style={styles.formulaTitle}>🚚 Active Delivery Formula</Text>
          <Text style={styles.formulaSub}>
            ₹{data?.deliveryBaseCharge ?? 20} base + ₹{data?.deliveryRatePerKm ?? 5}/km
          </Text>
        </View>
        <AnimPressable
          scaleTo={0.95}
          onPress={() => router.push("/admin")}
          style={styles.formulaBtn}
        >
          <Text style={styles.formulaBtnText}>Edit Rates</Text>
        </AnimPressable>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  heroCard: {
    backgroundColor: "#064e3b",
    borderRadius: 20,
    padding: 18,
    gap: 16,
    borderWidth: 1,
    borderColor: "#0f766e"
  },
  heroTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  portalPill: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 8
  },
  portalPillText: { color: "#a7f3d0", fontSize: 10, fontWeight: "800", letterSpacing: 0.8 },
  heroTitle: { color: "#ffffff", fontSize: 20, fontWeight: "800" },
  heroSub: { color: "#ccfbf1", fontSize: 12, marginTop: 4 },
  heroBadgeCircle: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center"
  },
  heroEmoji: { fontSize: 28 },
  heroActions: { flexDirection: "row", gap: 10 },
  heroPrimaryBtn: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center"
  },
  heroPrimaryBtnText: { color: "#065f46", fontWeight: "800", fontSize: 13 },
  heroSecondaryBtn: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.32)",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center"
  },
  heroSecondaryBtnText: { color: "#ffffff", fontWeight: "700", fontSize: 13 },
  statusRow: { flexDirection: "row", gap: 10 },
  statusBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 4
  },
  statusGreen: { backgroundColor: "#f0fdf4", borderColor: "#bbf7d0" },
  statusYellow: { backgroundColor: "#fefce8", borderColor: "#fef08a" },
  statusRed: { backgroundColor: "#fef2f2", borderColor: "#fecaca" },
  statusCount: { fontSize: 22, fontWeight: "800" },
  statusLabel: { fontSize: 11, fontWeight: "700" },
  alertList: { gap: 8 },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    gap: 10
  },
  alertLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  alertIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center"
  },
  alertIcon: { fontSize: 18 },
  alertName: { fontSize: 14, fontWeight: "700", color: "#0f172a" },
  alertStatus: { fontSize: 12, fontWeight: "600", marginTop: 2 },
  restockBtn: {
    backgroundColor: "#0f766e",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 78,
    alignItems: "center"
  },
  restockBtnText: { color: "#ffffff", fontSize: 12, fontWeight: "700" },
  opsGrid: { gap: 10 },
  opsRow: { flexDirection: "row", gap: 10 },
  opsCol: { flex: 1 },
  opsCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 14,
    gap: 6
  },
  opsIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2
  },
  opsIcon: { fontSize: 20 },
  opsTitle: { fontSize: 14, fontWeight: "800", color: "#0f172a" },
  opsSub: { fontSize: 12, color: "#64748b", lineHeight: 17 },
  formulaBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#ecfdf5",
    borderColor: "#a7f3d0"
  },
  formulaTitle: { fontSize: 14, fontWeight: "800", color: "#065f46" },
  formulaSub: { fontSize: 12, color: "#475569", marginTop: 2 },
  formulaBtn: {
    backgroundColor: "#0f766e",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10
  },
  formulaBtnText: { color: "#ffffff", fontSize: 12, fontWeight: "700" }
});
