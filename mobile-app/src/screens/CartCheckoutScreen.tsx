import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { getProductImage } from '../data/productImages';
import { OsmAddressPickerModal } from '../components/OsmAddressPickerModal';
import { RazorpayCheckoutModal } from '../components/RazorpayCheckoutModal';
import type { DeliveryAddress } from '../data/types';

export const CartCheckoutScreen: React.FC<{ navigation: any }> = ({
  navigation,
}) => {
  const {
    user,
    theme,
    cart,
    isApprovedDealer,
    getEffectivePrice,
    updateCartQty,
    removeFromCart,
    placeOrder,
    updateSavedAddress,
  } = useApp();

  const [address, setAddress] = useState<DeliveryAddress>(
    user?.address || {
      label: 'Home',
      fullAddress: 'Flat 402, Jubilee Enclave, Madhapur',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500081',
      lat: 17.4483,
      lng: 78.3915,
    }
  );
  const [mapOpen, setMapOpen] = useState(false);
  const [rzpOpen, setRzpOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Razorpay' | 'COD'>(
    'Razorpay'
  );
  const [useWallet, setUseWallet] = useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + getEffectivePrice(item.product) * item.quantity,
    0
  );
  const discount =
    useWallet && user
      ? Math.min(user.walletBalance, Math.round(subtotal * 0.15))
      : 0;
  const taxable = Math.max(0, subtotal - discount);
  const gstAmount = Math.round(taxable * 0.18);
  const delivery = subtotal >= 2000 || subtotal === 0 ? 0 : 149;
  const grandTotal = taxable + gstAmount + delivery;

  const finalizeOrder = async (razorpayPaymentId?: string) => {
    try {
      const order = await placeOrder({
        address,
        paymentMethod,
        razorpayPaymentId,
        useWalletDiscount: useWallet,
      });
      Alert.alert(
        'Order Confirmed!',
        `Order ${order.orderNumber} placed successfully${
          razorpayPaymentId ? `\nPayment ID: ${razorpayPaymentId}` : ''
        }.\nPush, Email & SMS confirmation triggered.`,
        [{ text: 'View Orders', onPress: () => navigation.navigate('OrdersTab') }]
      );
    } catch (err: any) {
      Alert.alert('Order Error', err?.message || 'Could not place order.');
    }
  };

  if (cart.length === 0) {
    return (
      <View style={[styles.emptyWrap, { backgroundColor: theme.bg }]}>
        <Ionicons name="cart-outline" size={64} color={theme.textMuted} />
        <Text style={[styles.emptyTitle, { color: theme.text }]}>
          Your Cart is Empty
        </Text>
        <Text style={{ fontSize: 13, color: theme.textMuted, textAlign: 'center' }}>
          Browse 56+ water purifiers, dispensers, pumps, filters & spares.
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('ShopTab')}
          style={[styles.shopBtn, { backgroundColor: theme.primary }]}
        >
          <Text style={{ color: '#FFF', fontWeight: '800' }}>Explore Catalog</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {isApprovedDealer ? 'Wholesale Bulk Cart' : 'Cart & Checkout'}
        </Text>
        <Text style={{ fontSize: 12, color: theme.textMuted }}>
          {cart.reduce((s, c) => s + c.quantity, 0)} total item(s)
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {cart.map((entry) => {
          const unitPrice = getEffectivePrice(entry.product);
          return (
            <View
              key={entry.product.id}
              style={[
                styles.itemCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Image
                source={getProductImage(entry.product.imageFile)}
                style={styles.thumb}
              />
              <View style={{ flex: 1, gap: 4 }}>
                <Text
                  style={{ fontWeight: '800', fontSize: 13, color: theme.text }}
                  numberOfLines={2}
                >
                  {entry.product.name}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.primary }}>
                  ₹{unitPrice.toLocaleString('en-IN')} / unit
                </Text>
                <View style={styles.qtyRow}>
                  <TouchableOpacity
                    onPress={() =>
                      updateCartQty(
                        entry.product.id,
                        entry.quantity - (isApprovedDealer ? 5 : 1)
                      )
                    }
                    style={[styles.qtyBtn, { backgroundColor: theme.surfaceAlt }]}
                  >
                    <Ionicons name="remove" size={15} color={theme.text} />
                  </TouchableOpacity>
                  <Text style={{ fontWeight: '800', color: theme.text }}>
                    {entry.quantity}
                  </Text>
                  <TouchableOpacity
                    onPress={() =>
                      updateCartQty(
                        entry.product.id,
                        entry.quantity + (isApprovedDealer ? 5 : 1)
                      )
                    }
                    style={[styles.qtyBtn, { backgroundColor: theme.surfaceAlt }]}
                  >
                    <Ionicons name="add" size={15} color={theme.text} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => removeFromCart(entry.product.id)}
                    style={{ marginLeft: 'auto' }}
                  >
                    <Ionicons name="trash-outline" size={18} color={theme.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        })}

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="location" size={18} color={theme.primary} />
              <Text style={[styles.cardTitle, { color: theme.text }]}>
                Delivery Location (OpenStreetMap)
              </Text>
            </View>
            <TouchableOpacity onPress={() => setMapOpen(true)}>
              <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 12 }}>
                Change Pin
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={{ fontSize: 13, color: theme.text, marginTop: 6 }}>
            {address.fullAddress}
          </Text>
          <Text style={{ fontSize: 11, color: theme.textMuted }}>
            {address.city}, {address.state} - {address.pincode} ({address.lat.toFixed(4)},{' '}
            {address.lng.toFixed(4)})
          </Text>
        </View>

        {user && user.walletBalance > 0 && (
          <View
            style={[
              styles.card,
              styles.rowBetween,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', fontSize: 13, color: theme.text }}>
                Apply Referral Wallet (₹{user.walletBalance})
              </Text>
              <Text style={{ fontSize: 11, color: theme.textMuted }}>
                Use up to 15% of order subtotal
              </Text>
            </View>
            <Switch value={useWallet} onValueChange={setUseWallet} />
          </View>
        )}

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 10 }]}>
            Payment Method
          </Text>
          {(['Razorpay', 'COD'] as const).map((m) => (
            <TouchableOpacity
              key={m}
              onPress={() => setPaymentMethod(m)}
              style={[
                styles.payOption,
                {
                  borderColor:
                    paymentMethod === m ? theme.primary : theme.border,
                  backgroundColor:
                    paymentMethod === m ? theme.primarySoft : theme.bg,
                },
              ]}
            >
              <Ionicons
                name={m === 'Razorpay' ? 'card' : 'cash'}
                size={18}
                color={paymentMethod === m ? theme.primary : theme.textMuted}
              />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', fontSize: 13, color: theme.text }}>
                  {m === 'Razorpay'
                    ? 'Razorpay Online (Test Mode UPI/Card)'
                    : 'Cash / Cheque on Delivery'}
                </Text>
                <Text style={{ fontSize: 11, color: theme.textMuted }}>
                  {m === 'Razorpay'
                    ? 'Instant receipt & verified payment ID'
                    : 'Pay when technician delivers & installs'}
                </Text>
              </View>
              <Ionicons
                name={
                  paymentMethod === m
                    ? 'radio-button-on'
                    : 'radio-button-off'
                }
                size={20}
                color={paymentMethod === m ? theme.primary : theme.textMuted}
              />
            </TouchableOpacity>
          ))}
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border, gap: 6 },
          ]}
        >
          <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 4 }]}>
            GST Invoice Summary
          </Text>
          <View style={styles.rowBetween}>
            <Text style={{ fontSize: 12, color: theme.textMuted }}>Subtotal</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: theme.text }}>
              ₹{subtotal.toLocaleString('en-IN')}
            </Text>
          </View>
          {discount > 0 && (
            <View style={styles.rowBetween}>
              <Text style={{ fontSize: 12, color: theme.success }}>
                Referral Wallet Discount
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.success }}>
                -₹{discount.toLocaleString('en-IN')}
              </Text>
            </View>
          )}
          <View style={styles.rowBetween}>
            <Text style={{ fontSize: 12, color: theme.textMuted }}>GST (18%)</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: theme.text }}>
              ₹{gstAmount.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={{ fontSize: 12, color: theme.textMuted }}>Delivery</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: theme.success }}>
              {delivery === 0 ? 'FREE' : `₹${delivery}`}
            </Text>
          </View>
          <View
            style={[
              styles.rowBetween,
              {
                borderTopWidth: 1,
                borderTopColor: theme.border,
                paddingTop: 10,
                marginTop: 6,
              },
            ]}
          >
            <Text style={{ fontSize: 15, fontWeight: '900', color: theme.text }}>
              Grand Total
            </Text>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '900',
                color: isApprovedDealer ? theme.purple : theme.primary,
              }}
            >
              ₹{grandTotal.toLocaleString('en-IN')}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => {
            if (paymentMethod === 'Razorpay') setRzpOpen(true);
            else finalizeOrder();
          }}
          style={[
            styles.checkoutBtn,
            { backgroundColor: isApprovedDealer ? theme.purple : theme.primary },
          ]}
        >
          <Ionicons name="shield-checkmark" size={18} color="#FFF" />
          <Text style={styles.checkoutText}>
            {paymentMethod === 'Razorpay'
              ? `Pay ₹${grandTotal.toLocaleString('en-IN')} via Razorpay`
              : `Place Order (₹${grandTotal.toLocaleString('en-IN')})`}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <OsmAddressPickerModal
        visible={mapOpen}
        initialAddress={address}
        onClose={() => setMapOpen(false)}
        onConfirm={(addr) => {
          setAddress(addr);
          updateSavedAddress(addr);
          setMapOpen(false);
        }}
      />

      <RazorpayCheckoutModal
        visible={rzpOpen}
        amountInr={grandTotal}
        customerName={user?.name || 'Customer'}
        customerEmail={user?.email || 'customer@califnco.com'}
        customerPhone={user?.phone || '9848000000'}
        description={`${cart.length} Califnco item(s) — ${
          isApprovedDealer ? 'Wholesale Bulk Order' : 'Retail Order'
        }`}
        onCancel={() => setRzpOpen(false)}
        onSuccess={(paymentId) => {
          setRzpOpen(false);
          finalizeOrder(paymentId);
        }}
      />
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
  content: { padding: 14, gap: 12, paddingBottom: 36 },
  itemCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  thumb: { width: 72, height: 72, borderRadius: 12, backgroundColor: '#F1F5F9' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: { padding: 14, borderRadius: 16, borderWidth: 1 },
  cardTitle: { fontSize: 14, fontWeight: '800' },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1.5,
    marginBottom: 8,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 4,
  },
  checkoutText: { color: '#FFF', fontWeight: '900', fontSize: 15 },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    gap: 10,
  },
  emptyTitle: { fontSize: 20, fontWeight: '900' },
  shopBtn: {
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 8,
  },
});
