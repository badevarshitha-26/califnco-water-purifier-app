import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { getProductImage } from '../data/productImages';
import { ImageLightbox } from '../components/ImageLightbox';
import type { Product } from '../data/types';

export const ProductDetailScreen: React.FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const product: Product = route.params.product;
  const {
    theme,
    isApprovedDealer,
    getEffectivePrice,
    addToCart,
    wishlist,
    toggleWishlist,
  } = useApp();

  const minQty = isApprovedDealer ? product.moq : 1;
  const [qty, setQty] = useState(minQty);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const price = getEffectivePrice(product);
  const compare = isApprovedDealer ? product.retailPrice : product.mrp;
  const savings = Math.round(((compare - price) / compare) * 100);
  const isFav = wishlist.includes(product.id);
  const imgSource = getProductImage(product.imageFile);

  const handleAdd = (goToCart: boolean) => {
    addToCart(product, qty);
    if (goToCart) {
      navigation.navigate('MainTabs', { screen: 'CartTab' });
    } else {
      Alert.alert(
        'Added to Cart',
        `${qty} × ${product.name} added at ₹${price.toLocaleString('en-IN')}/unit.`
      );
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => setLightboxOpen(true)}
          style={styles.heroWrap}
        >
          <Image source={imgSource} style={styles.heroImg} resizeMode="cover" />
          <View style={styles.zoomHint}>
            <Ionicons name="expand" size={14} color="#FFF" />
            <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '700' }}>
              Tap to Zoom
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => toggleWishlist(product.id)}
            style={styles.favFloat}
          >
            <Ionicons
              name={isFav ? 'heart' : 'heart-outline'}
              size={22}
              color={isFav ? '#EF4444' : '#334155'}
            />
          </TouchableOpacity>
        </TouchableOpacity>

        <View style={styles.content}>
          <View style={styles.metaRow}>
            <Text style={[styles.sku, { color: theme.primary }]}>
              {product.category.toUpperCase()} · {product.sku}
            </Text>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={13} color="#F59E0B" />
              <Text style={{ fontWeight: '800', fontSize: 12, color: theme.text }}>
                {product.rating.toFixed(1)} ({product.reviewCount})
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>{product.name}</Text>
          <Text style={[styles.shortDesc, { color: theme.textMuted }]}>
            {product.shortDescription}
          </Text>

          <View
            style={[
              styles.priceCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {isApprovedDealer && (
              <View style={[styles.wholesaleTag, { backgroundColor: theme.purple }]}>
                <Text style={styles.wholesaleTagText}>
                  WHOLESALE DEALER RATE · MOQ {product.moq} UNITS
                </Text>
              </View>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
              <Text
                style={[
                  styles.priceBig,
                  { color: isApprovedDealer ? theme.purple : theme.primary },
                ]}
              >
                ₹{price.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.strike, { color: theme.textMuted }]}>
                ₹{compare.toLocaleString('en-IN')}
              </Text>
              <Text style={{ color: theme.success, fontWeight: '800', fontSize: 13 }}>
                Save {savings}%
              </Text>
            </View>
            <Text style={{ fontSize: 11, color: theme.textMuted, marginTop: 4 }}>
              In Stock ({product.stock} units available) · {product.warranty}
            </Text>

            <View style={styles.qtySection}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.text }}>
                {isApprovedDealer ? 'Bulk Order Quantity' : 'Quantity'}
              </Text>
              <View style={styles.qtyRow}>
                <TouchableOpacity
                  onPress={() => setQty((q) => Math.max(minQty, q - (isApprovedDealer ? 5 : 1)))}
                  style={[styles.qtyBtn, { backgroundColor: theme.surfaceAlt }]}
                >
                  <Ionicons name="remove" size={18} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.qtyVal, { color: theme.text }]}>{qty}</Text>
                <TouchableOpacity
                  onPress={() => setQty((q) => q + (isApprovedDealer ? 5 : 1))}
                  style={[styles.qtyBtn, { backgroundColor: theme.surfaceAlt }]}
                >
                  <Ionicons name="add" size={18} color={theme.text} />
                </TouchableOpacity>
              </View>
            </View>

            {isApprovedDealer && (
              <View style={styles.bulkPresets}>
                {[product.moq, 10, 25, 50].map((preset) => (
                  <TouchableOpacity
                    key={preset}
                    onPress={() => setQty(Math.max(product.moq, preset))}
                    style={[
                      styles.presetPill,
                      {
                        backgroundColor:
                          qty === preset ? theme.purple : theme.surfaceAlt,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '800',
                        color: qty === preset ? '#FFF' : theme.text,
                      }}
                    >
                      {preset} pcs
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View
            style={[
              styles.sectionCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              About This Product
            </Text>
            <Text style={[styles.bodyText, { color: theme.textMuted }]}>
              {product.description}
            </Text>
          </View>

          <View
            style={[
              styles.sectionCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Technical Specifications
            </Text>
            {Object.entries(product.specs).map(([k, v]) => (
              <View
                key={k}
                style={[styles.specRow, { borderBottomColor: theme.border }]}
              >
                <Text style={{ fontSize: 12, color: theme.textMuted }}>{k}</Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.text }}>
                  {v}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { backgroundColor: theme.surface, borderTopColor: theme.border },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 10, color: theme.textMuted }}>
            Total ({qty} unit{qty > 1 ? 's' : ''})
          </Text>
          <Text style={{ fontSize: 18, fontWeight: '900', color: theme.text }}>
            ₹{(price * qty).toLocaleString('en-IN')}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => handleAdd(false)}
          style={[
            styles.cartBtn,
            { borderColor: isApprovedDealer ? theme.purple : theme.primary },
          ]}
        >
          <Text
            style={{
              fontWeight: '800',
              fontSize: 13,
              color: isApprovedDealer ? theme.purple : theme.primary,
            }}
          >
            Add to Cart
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleAdd(true)}
          style={[
            styles.buyBtn,
            { backgroundColor: isApprovedDealer ? theme.purple : theme.primary },
          ]}
        >
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13 }}>
            {isApprovedDealer ? 'Bulk Order' : 'Buy Now'}
          </Text>
        </TouchableOpacity>
      </View>

      <ImageLightbox
        visible={lightboxOpen}
        source={imgSource}
        title={product.name}
        onClose={() => setLightboxOpen(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  heroWrap: { aspectRatio: 1, backgroundColor: '#F1F5F9', position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  zoomHint: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(15,23,42,0.7)',
  },
  favFloat: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 16, gap: 14 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sku: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { fontSize: 20, fontWeight: '900', lineHeight: 26 },
  shortDesc: { fontSize: 13, lineHeight: 19 },
  priceCard: { borderRadius: 18, padding: 16, borderWidth: 1 },
  wholesaleTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  wholesaleTagText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
  priceBig: { fontSize: 26, fontWeight: '900' },
  strike: { fontSize: 15, textDecorationLine: 'line-through' },
  qtySection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyVal: { fontSize: 16, fontWeight: '900', minWidth: 28, textAlign: 'center' },
  bulkPresets: { flexDirection: 'row', gap: 8, marginTop: 12 },
  presetPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  sectionCard: { borderRadius: 18, padding: 16, borderWidth: 1, gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  bodyText: { fontSize: 13, lineHeight: 20 },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    paddingBottom: 22,
    borderTopWidth: 1,
  },
  cartBtn: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 13,
    borderWidth: 1.5,
  },
  buyBtn: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 13,
  },
});
