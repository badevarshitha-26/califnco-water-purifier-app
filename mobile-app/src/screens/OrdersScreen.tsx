import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { getProductImage } from '../data/productImages';
import type { Order, OrderStatus } from '../data/types';

const STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
];

export const OrdersScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, orders, isApprovedDealer } = useApp();

  const renderOrder = ({ item }: { item: Order }) => {
    const activeIdx = Math.max(0, STEPS.indexOf(item.status));

    return (
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.topRow}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[styles.orderNum, { color: theme.text }]}>
                {item.orderNumber}
              </Text>
              {item.isBulkOrder && (
                <View style={[styles.bulkPill, { backgroundColor: theme.purple }]}>
                  <Text style={styles.bulkText}>BULK B2B</Text>
                </View>
              )}
            </View>
            <Text style={{ fontSize: 11, color: theme.textMuted }}>
              {new Date(item.createdAt).toLocaleString('en-IN')}
            </Text>
          </View>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor:
                  item.status === 'Delivered'
                    ? '#DCFCE7'
                    : item.status === 'Cancelled'
                      ? '#FEE2E2'
                      : theme.primarySoft,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: '800',
                color:
                  item.status === 'Delivered'
                    ? '#15803D'
                    : item.status === 'Cancelled'
                      ? '#B91C1C'
                      : theme.primary,
              }}
            >
              {item.status}
            </Text>
          </View>
        </View>

        {item.items.map((prod) => (
          <View key={prod.productId} style={styles.itemRow}>
            <Image
              source={getProductImage(prod.imageFile)}
              style={styles.thumb}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={{ fontWeight: '700', fontSize: 12, color: theme.text }}
                numberOfLines={1}
              >
                {prod.name}
              </Text>
              <Text style={{ fontSize: 11, color: theme.textMuted }}>
                ₹{prod.unitPrice.toLocaleString('en-IN')} × {prod.quantity}
              </Text>
            </View>
            <Text style={{ fontWeight: '800', fontSize: 13, color: theme.text }}>
              ₹{prod.subtotal.toLocaleString('en-IN')}
            </Text>
          </View>
        ))}

        {item.status !== 'Cancelled' && (
          <View style={styles.stepper}>
            {STEPS.map((st, idx) => {
              const reached = idx <= activeIdx;
              return (
                <View key={st} style={styles.stepItem}>
                  <View
                    style={[
                      styles.stepDot,
                      {
                        backgroundColor: reached ? theme.success : theme.border,
                      },
                    ]}
                  />
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: reached ? '800' : '500',
                      color: reached ? theme.text : theme.textMuted,
                    }}
                  >
                    {st}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        <View style={[styles.footerRow, { borderTopColor: theme.border }]}>
          <View>
            <Text style={{ fontSize: 11, color: theme.textMuted }}>
              {item.paymentMethod}
              {item.razorpayPaymentId ? ` · ${item.razorpayPaymentId}` : ''}
            </Text>
            <Text style={{ fontSize: 11, color: theme.textMuted }} numberOfLines={1}>
              {item.address.city} - {item.address.pincode}
            </Text>
          </View>
          <Text style={{ fontSize: 16, fontWeight: '900', color: theme.primary }}>
            ₹{item.totalAmount.toLocaleString('en-IN')}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {isApprovedDealer ? 'Dealer Bulk Orders' : 'My Orders'}
        </Text>
        <Text style={{ fontSize: 12, color: theme.textMuted }}>
          {orders.length} order(s)
        </Text>
      </View>

      {orders.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="receipt-outline" size={56} color={theme.textMuted} />
          <Text style={{ fontSize: 18, fontWeight: '800', color: theme.text }}>
            No Orders Yet
          </Text>
          <Text style={{ fontSize: 12, color: theme.textMuted, textAlign: 'center' }}>
            Place your first order to track live dispatch status and Razorpay receipts here.
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('ShopTab')}
            style={[styles.btn, { backgroundColor: theme.primary }]}
          >
            <Text style={{ color: '#FFF', fontWeight: '800' }}>Shop Now</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 30 }}
          renderItem={renderOrder}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingTop: 48,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 19, fontWeight: '900' },
  card: { borderRadius: 18, padding: 14, borderWidth: 1, gap: 10 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  orderNum: { fontSize: 15, fontWeight: '900' },
  bulkPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
  bulkText: { color: '#FFF', fontSize: 9, fontWeight: '900' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 42, height: 42, borderRadius: 8, backgroundColor: '#F1F5F9' },
  stepper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingVertical: 6,
  },
  stepItem: { alignItems: 'center', gap: 4, flex: 1 },
  stepDot: { width: 10, height: 10, borderRadius: 5 },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 10,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 10,
  },
  btn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 13,
    marginTop: 6,
  },
});
