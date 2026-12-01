import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  LayoutAnimation,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { getProductImage } from '../data/productImages';
import type { Product, ProductCategory } from '../data/types';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Purifiers',
  'Dispensers',
  'Pumps',
  'Filters',
  'Spares',
];

type SortKey = 'featured' | 'price_asc' | 'price_desc' | 'rating';

export const CatalogScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const {
    user,
    theme,
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    isApprovedDealer,
    getEffectivePrice,
    unreadCount,
  } = useApp();

  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('featured');

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, category, search, sortBy, isApprovedDealer]);

  const handleSelectCat = (c: 'All' | ProductCategory) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setCategory(c);
  };

  const renderCard = ({ item }: { item: Product }) => {
    const price = getEffectivePrice(item);
    const comparePrice = isApprovedDealer ? item.retailPrice : item.mrp;
    const discountPct = Math.round(((comparePrice - price) / comparePrice) * 100);
    const isFav = wishlist.includes(item.id);

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate('ProductDetail', { product: item })}
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.imgWrap}>
          <Image
            source={getProductImage(item.imageFile)}
            style={styles.cardImg}
            resizeMode="cover"
          />
          {item.tag && (
            <View
              style={[
                styles.tagBadge,
                { backgroundColor: isApprovedDealer ? theme.purple : theme.primary },
              ]}
            >
              <Text style={styles.tagText}>{item.tag}</Text>
            </View>
          )}
          <TouchableOpacity
            onPress={() => toggleWishlist(item.id)}
            style={styles.heartBtn}
          >
            <Ionicons
              name={isFav ? 'heart' : 'heart-outline'}
              size={17}
              color={isFav ? '#EF4444' : '#475569'}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.cardBody}>
          <Text style={[styles.subCat, { color: theme.textMuted }]} numberOfLines={1}>
            {item.subCategory}
          </Text>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>
            {item.name}
          </Text>

          <View style={styles.ratingRow}>
            <Ionicons name="star" size={12} color="#F59E0B" />
            <Text style={[styles.ratingText, { color: theme.text }]}>
              {item.rating.toFixed(1)}
            </Text>
            <Text style={{ fontSize: 10, color: theme.textMuted }}>
              ({item.reviewCount})
            </Text>
          </View>

          <View style={styles.priceRow}>
            <Text
              style={[
                styles.price,
                { color: isApprovedDealer ? theme.purple : theme.text },
              ]}
            >
              ₹{price.toLocaleString('en-IN')}
            </Text>
            <Text style={[styles.strike, { color: theme.textMuted }]}>
              ₹{comparePrice.toLocaleString('en-IN')}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <Text style={[styles.saveText, { color: theme.success }]}>
              {isApprovedDealer ? `MOQ ${item.moq} · -${discountPct}%` : `${discountPct}% OFF`}
            </Text>
            <TouchableOpacity
              onPress={() => addToCart(item)}
              style={[
                styles.addBtn,
                { backgroundColor: isApprovedDealer ? theme.purple : theme.primary },
              ]}
            >
              <Ionicons name="add" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="water" size={20} color={theme.primary} />
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              Califnco Aqua
            </Text>
            {isApprovedDealer && (
              <View style={[styles.dealerPill, { backgroundColor: theme.purple }]}>
                <Text style={styles.dealerPillText}>DEALER B2B</Text>
              </View>
            )}
          </View>
          <Text style={{ fontSize: 11, color: theme.textMuted }}>
            Hi {user?.name?.split(' ')[0]} · {products.length} Pure Water Products
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('ProfileTab')}
          style={[styles.bellBtn, { backgroundColor: theme.surfaceAlt }]}
        >
          <Ionicons name="notifications-outline" size={20} color={theme.text} />
          {unreadCount > 0 && (
            <View style={styles.badgeDot}>
              <Text style={styles.badgeDotText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 12 }}>
            {user?.role === 'dealer' && user?.dealerStatus !== 'approved' && (
              <View
                style={[
                  styles.banner,
                  {
                    backgroundColor: theme.dark ? '#451A03' : '#FEF3C7',
                    borderColor: theme.warning,
                  },
                ]}
              >
                <Ionicons name="time" size={20} color={theme.warning} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', fontSize: 13, color: theme.text }}>
                    Dealer Account {user.dealerStatus === 'rejected' ? 'Rejected' : 'Pending Approval'}
                  </Text>
                  <Text style={{ fontSize: 11, color: theme.textMuted }}>
                    Once Califnco Admin approves your GSTIN ({user.gstin}), wholesale pricing & bulk checkout unlock automatically.
                  </Text>
                </View>
              </View>
            )}

            {isApprovedDealer ? (
              <View
                style={[
                  styles.heroBanner,
                  { backgroundColor: '#5B21B6' },
                ]}
              >
                <Text style={styles.heroOverline}>AUTHORIZED DISTRIBUTOR PORTAL</Text>
                <Text style={styles.heroTitle}>
                  Wholesale Pricing Active · Save up to 42%
                </Text>
                <Text style={styles.heroSub}>
                  {user?.businessName} · GSTIN {user?.gstin} · Bulk MOQ Ready
                </Text>
              </View>
            ) : (
              <View
                style={[
                  styles.heroBanner,
                  { backgroundColor: '#0B82F5' },
                ]}
              >
                <Text style={styles.heroOverline}>CALIFNCO PURE WATER CARE</Text>
                <Text style={styles.heroTitle}>
                  Copper & Alkaline RO Purifiers from ₹9,499
                </Text>
                <Text style={styles.heroSub}>
                  Free Installation · 56+ Genuine Purifiers, Pumps, Filters & Spares
                </Text>
              </View>
            )}

            <View
              style={[
                styles.searchBar,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Ionicons name="search" size={18} color={theme.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search RO purifiers, dispensers, pumps, membranes..."
                placeholderTextColor={theme.textMuted}
                style={{ flex: 1, color: theme.text, fontSize: 13 }}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Ionicons name="close-circle" size={18} color={theme.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {CATEGORIES.map((c) => {
                  const active = category === c;
                  return (
                    <TouchableOpacity
                      key={c}
                      onPress={() => handleSelectCat(c)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active
                            ? isApprovedDealer
                              ? theme.purple
                              : theme.primary
                            : theme.surface,
                          borderColor: active ? 'transparent' : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '700',
                          color: active ? '#FFF' : theme.text,
                        }}
                      >
                        {c}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.sortRow}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.textMuted }}>
                Showing {filtered.length} items
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {(
                    [
                      ['featured', 'Featured'],
                      ['price_asc', 'Price ↑'],
                      ['price_desc', 'Price ↓'],
                      ['rating', 'Top Rated'],
                    ] as const
                  ).map(([key, label]) => (
                    <TouchableOpacity
                      key={key}
                      onPress={() => setSortBy(key)}
                      style={[
                        styles.sortChip,
                        {
                          backgroundColor:
                            sortBy === key ? theme.primarySoft : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color: sortBy === key ? theme.primary : theme.textMuted,
                        }}
                      >
                        {label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        }
        renderItem={renderCard}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 46,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
  dealerPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  dealerPillText: { color: '#FFF', fontSize: 9, fontWeight: '900' },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDotText: { color: '#FFF', fontSize: 9, fontWeight: '900' },
  listContent: { padding: 14, paddingBottom: 30 },
  gridRow: { gap: 12, marginBottom: 12 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  heroBanner: {
    borderRadius: 18,
    padding: 18,
  },
  heroOverline: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroTitle: { color: '#FFF', fontSize: 18, fontWeight: '900', marginTop: 4 },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 11, marginTop: 4 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sortChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imgWrap: { aspectRatio: 1, backgroundColor: '#F1F5F9', position: 'relative' },
  cardImg: { width: '100%', height: '100%' },
  tagBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: { color: '#FFF', fontSize: 9, fontWeight: '800' },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { padding: 10, gap: 4 },
  subCat: { fontSize: 10, fontWeight: '600' },
  name: { fontSize: 12, fontWeight: '800', lineHeight: 16, minHeight: 32 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  ratingText: { fontSize: 11, fontWeight: '700' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2 },
  price: { fontSize: 15, fontWeight: '900' },
  strike: { fontSize: 11, textDecorationLine: 'line-through' },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  saveText: { fontSize: 10, fontWeight: '800' },
  addBtn: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
