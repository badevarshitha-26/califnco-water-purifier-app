import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  amountInr: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description: string;
  onSuccess: (paymentId: string) => void;
  onCancel: () => void;
}

export const RazorpayCheckoutModal: React.FC<Props> = ({
  visible,
  amountInr,
  customerName,
  customerEmail,
  customerPhone,
  description,
  onSuccess,
  onCancel,
}) => {
  const keyId =
    process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_demo123456';
  const isRealTestKey =
    keyId.startsWith('rzp_test_') && keyId !== 'rzp_test_demo123456';

  const simulateSuccess = () => {
    const fakeId = `pay_test_${Math.random().toString(36).slice(2, 12).toUpperCase()}`;
    onSuccess(fakeId);
  };

  const razorpayHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <style>
    body { font-family: -apple-system, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #0f172a; color: #f8fafc; padding: 20px; text-align: center; }
    .btn { background: #0B82F5; color: white; border: none; padding: 14px 24px; border-radius: 12px; font-weight: 700; font-size: 15px; margin-top: 16px; cursor: pointer; }
  </style>
</head>
<body>
  <h3>Califnco Secure Checkout</h3>
  <p>Amount: ₹${amountInr.toLocaleString('en-IN')} (Razorpay Test Mode)</p>
  <button class="btn" onclick="openRzp()">Pay Now</button>
  <script>
    function openRzp() {
      var options = {
        key: "${keyId}",
        amount: ${Math.round(amountInr * 100)},
        currency: "INR",
        name: "Califnco Water Purifiers",
        description: "${description.replace(/"/g, '')}",
        prefill: {
          name: "${customerName.replace(/"/g, '')}",
          email: "${customerEmail.replace(/"/g, '')}",
          contact: "${customerPhone.replace(/[^0-9]/g, '').slice(-10)}"
        },
        theme: { color: "#0B82F5" },
        handler: function (response) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ status: "success", paymentId: response.razorpay_payment_id }));
        },
        modal: {
          ondismiss: function () {
            window.ReactNativeWebView.postMessage(JSON.stringify({ status: "cancel" }));
          }
        }
      };
      var rzp = new Razorpay(options);
      rzp.open();
    }
    setTimeout(openRzp, 400);
  </script>
</body>
</html>`;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Razorpay Test Checkout</Text>
            <Text style={styles.sub}>Key: {keyId}</Text>
          </View>
          <TouchableOpacity onPress={onCancel} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>

        {isRealTestKey && Platform.OS !== 'web' ? (
          <WebView
            source={{ html: razorpayHtml }}
            onMessage={(e) => {
              try {
                const msg = JSON.parse(e.nativeEvent.data);
                if (msg.status === 'success' && msg.paymentId) {
                  onSuccess(msg.paymentId);
                } else {
                  onCancel();
                }
              } catch {
                onCancel();
              }
            }}
          />
        ) : (
          <View style={styles.sandboxBox}>
            <View style={styles.card}>
              <View style={styles.badge}>
                <Ionicons name="shield-checkmark" size={16} color="#10B981" />
                <Text style={styles.badgeText}>RAZORPAY TEST MODE SANDBOX</Text>
              </View>
              <Text style={styles.merchant}>Califnco Water Purifiers</Text>
              <Text style={styles.desc}>{description}</Text>
              <Text style={styles.amount}>₹{amountInr.toLocaleString('en-IN')}</Text>

              <View style={styles.methodList}>
                <Text style={styles.methodTitle}>Select Test Payment Method</Text>
                {[
                  'UPI — success@razorpay',
                  'Test Visa Card •••• 1111',
                  'NetBanking — HDFC Test Bank',
                ].map((m) => (
                  <TouchableOpacity
                    key={m}
                    onPress={simulateSuccess}
                    style={styles.methodBtn}
                  >
                    <Ionicons name="card-outline" size={18} color="#0B82F5" />
                    <Text style={styles.methodText}>{m}</Text>
                    <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.note}>
                Tip: Add your live `EXPO_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...` in
                `.env` to launch Razorpay’s hosted Checkout SDK directly.
              </Text>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingBottom: 14,
    paddingHorizontal: 18,
    backgroundColor: '#1E293B',
  },
  title: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  sub: { color: '#94A3B8', fontSize: 11, fontFamily: 'monospace' },
  closeBtn: {
    padding: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  sandboxBox: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12,
  },
  badgeText: { color: '#047857', fontSize: 10, fontWeight: '800' },
  merchant: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  desc: { fontSize: 12, color: '#64748B', marginTop: 2 },
  amount: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0B82F5',
    marginVertical: 16,
  },
  methodList: { gap: 10 },
  methodTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 2,
  },
  methodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  methodText: { flex: 1, fontWeight: '700', fontSize: 13, color: '#0F172A' },
  note: {
    marginTop: 16,
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
    textAlign: 'center',
  },
});
