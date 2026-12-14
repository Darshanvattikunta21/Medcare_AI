import React, { useState } from "react";
import { CategoryCards, MedicineCards, MobileScreen, SectionTitle } from "../components/mobile-ui";
import { Text, TextInput, View, Pressable, ScrollView, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { medicines, categories } from "@medicare/core";

const C = {
  navy: "#0F172A",
  cyan: "#06B6D4",
  cyanDark: "#0891B2",
  cyanLight: "#CFFAFE",
  cyanGlow: "rgba(6,182,212,0.15)",
  violet: "#8B5CF6",
  white: "#FFFFFF",
  sky: "#F0F9FF",
  slate100: "#F1F5F9",
  slate200: "#E2E8F0",
  slate300: "#CBD5E1",
  slate400: "#94A3B8",
  slate500: "#64748B",
  slate700: "#334155",
  slate800: "#1E293B",
  slate900: "#0F172A"
};

type SortOption = "popularity" | "price-low" | "price-high" | "name-asc";

export default function CatalogScreen() {
  const { category: initialCategory } = useLocalSearchParams<{ category?: string }>();
  const [searchQuery, setSearchQuery] = useState("");
  const [overrideCategory, setOverrideCategory] = useState<string | null | undefined>(undefined);
  const [sortBy, setSortBy] = useState<SortOption>("popularity");
  const [rxFilter, setRxFilter] = useState<"all" | "otc" | "rx">("all");
  const [searchFocused, setSearchFocused] = useState(false);

  const paramCategory =
    typeof initialCategory === "string" && categories.some((c) => c.id === initialCategory)
      ? initialCategory
      : null;
  const selectedCategory = overrideCategory !== undefined ? overrideCategory : paramCategory;
  const setSelectedCategory = (next: string | null) => setOverrideCategory(next);

  const filteredMedicines = medicines.filter((med) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      med.name.toLowerCase().includes(q) ||
      med.brand.toLowerCase().includes(q) ||
      med.description.toLowerCase().includes(q) ||
      med.tag.toLowerCase().includes(q);
    const matchesCategory = !selectedCategory || med.category === selectedCategory;
    const isRx = med.tag.toLowerCase() === "rx";
    const matchesRx = rxFilter === "all" || (rxFilter === "rx" ? isRx : !isRx);
    return matchesSearch && matchesCategory && matchesRx;
  });

  function parsePrice(str: string): number {
    return Number(str.replace(/[^0-9]/g, "") || 0);
  }

  const sortedMedicines = [...filteredMedicines].sort((a, b) => {
    if (sortBy === "price-low") return parsePrice(a.price) - parsePrice(b.price);
    if (sortBy === "price-high") return parsePrice(b.price) - parsePrice(a.price);
    if (sortBy === "name-asc") return a.name.localeCompare(b.name);
    return 0;
  });

  const activeCategoryName = selectedCategory
    ? categories.find((c) => c.id === selectedCategory)?.name ?? "Products"
    : "All Products";

  return (
    <MobileScreen
      activePath="/catalog"
      title="Browse Medicines"
      subtitle={`${medicines.length} products across ${categories.length} categories`}
    >
      {/* Search bar */}
      <View style={[styles.searchBar, searchFocused && styles.searchBarFocused]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          placeholder="Search tablets, injections, devices, ayurveda..."
          placeholderTextColor={C.slate400}
          style={styles.searchInput}
          onChangeText={setSearchQuery}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          value={searchQuery}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery("")} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* Category Cards Grid */}
      <SectionTitle
        title="Categories"
        action={selectedCategory ? "Show all" : undefined}
        onActionPress={() => setSelectedCategory(null)}
      />
      <CategoryCards selectedId={selectedCategory} onSelect={setSelectedCategory} />

      {/* Horizontal Quick Category Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.quickStrip}
      >
        <Pressable
          onPress={() => setSelectedCategory(null)}
          style={[styles.catPill, !selectedCategory && styles.catPillActive]}
        >
          <Text style={[styles.catPillText, !selectedCategory && styles.catPillTextActive]}>
            All ({medicines.length})
          </Text>
        </Pressable>
        {categories.map((cat) => {
          const count = medicines.filter((m) => m.category === cat.id).length;
          const active = selectedCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCategory(active ? null : cat.id)}
              style={[styles.catPill, active && styles.catPillActive]}
            >
              <Text style={[styles.catPillText, active && styles.catPillTextActive]}>
                {cat.icon} {cat.name} ({count})
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Sort & Rx Filter Row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sortRow}
      >
        {([
          { id: "popularity", label: "🔥 Popular" },
          { id: "price-low", label: "↑ Price: Low" },
          { id: "price-high", label: "↓ Price: High" },
          { id: "name-asc", label: "🔤 A–Z" }
        ] as const).map((opt) => (
          <Pressable
            key={opt.id}
            onPress={() => setSortBy(opt.id)}
            style={[styles.sortChip, sortBy === opt.id && styles.sortChipActive]}
          >
            <Text style={[styles.sortText, sortBy === opt.id && styles.sortTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}

        {([
          { id: "all", label: "All Types" },
          { id: "otc", label: "OTC" },
          { id: "rx", label: "Rx Only" }
        ] as const).map((f) => (
          <Pressable
            key={f.id}
            onPress={() => setRxFilter(f.id)}
            style={[styles.sortChip, rxFilter === f.id && styles.rxFilterActive]}
          >
            <Text style={[styles.sortText, rxFilter === f.id && styles.rxFilterTextActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <SectionTitle
        title={activeCategoryName}
        action={`${sortedMedicines.length} items`}
      />

      {sortedMedicines.length > 0 ? (
        <MedicineCards items={sortedMedicines} />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>💊</Text>
          <Text style={styles.emptyTitle}>No matching medicines</Text>
          <Text style={styles.emptyText}>Try clearing your search or category filters</Text>
          <Pressable
            onPress={() => {
              setSearchQuery("");
              setSelectedCategory(null);
              setRxFilter("all");
              setSortBy("popularity");
            }}
            style={styles.resetBtn}
          >
            <Text style={styles.resetBtnText}>Reset All Filters</Text>
          </Pressable>
        </View>
      )}
    </MobileScreen>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.slate200,
    paddingHorizontal: 14,
    paddingVertical: 2,
    shadowColor: "rgba(6,182,212,0.08)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2
  },
  searchBarFocused: { borderColor: C.cyan, backgroundColor: "#F0FDFF" },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, paddingVertical: 14, color: C.slate900, fontSize: 14 },
  clearBtn: { padding: 6 },
  clearText: { color: C.slate400, fontWeight: "700", fontSize: 15 },
  quickStrip: { gap: 8, paddingVertical: 2 },
  catPill: {
    borderWidth: 1,
    borderColor: C.slate200,
    backgroundColor: C.white,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7
  },
  catPillActive: {
    backgroundColor: C.navy,
    borderColor: C.navy
  },
  catPillText: { fontSize: 12, fontWeight: "700", color: C.slate700 },
  catPillTextActive: { color: C.cyan },
  sortRow: { alignItems: "center", gap: 8, paddingVertical: 2 },
  sortChip: {
    borderWidth: 1.5,
    borderColor: C.slate200,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
    backgroundColor: C.white
  },
  sortChipActive: { borderColor: C.cyan, backgroundColor: C.cyanGlow },
  sortText: { fontSize: 12, color: C.slate500, fontWeight: "600" },
  sortTextActive: { color: C.cyanDark, fontWeight: "800" },
  rxFilterActive: { borderColor: C.violet, backgroundColor: "rgba(139,92,246,0.1)" },
  rxFilterTextActive: { color: C.violet, fontWeight: "800" },
  emptyContainer: {
    padding: 36,
    alignItems: "center",
    gap: 8,
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.slate200
  },
  emptyIcon: { fontSize: 38 },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: C.slate800 },
  emptyText: { color: C.slate400, textAlign: "center", fontSize: 13 },
  resetBtn: {
    marginTop: 6,
    backgroundColor: C.navy,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10
  },
  resetBtnText: { color: C.cyan, fontWeight: "800", fontSize: 13 }
});
