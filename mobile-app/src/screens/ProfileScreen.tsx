import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Share,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

export const ProfileScreen: React.FC = () => {
  const {
    user,
    theme,
    darkMode,
    toggleDarkMode,
    notifications,
    markAllNotificationsRead,
    loginDemoUser,
    logout,
    isApprovedDealer,
  } = useApp();

  if (!user) return null;

  const shareReferral = async () => {
    try {
      await Share.share({
        message: `Get pure copper & alkaline drinking water with Califnco! Use my referral code ${user.referralCode} to get ₹500 instant wallet credit on your first RO purifier order.`,
      });
    } catch {
      // ignore
    }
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
          Profile & Alerts
        </Text>
        <TouchableOpacity onPress={logout}>
          <Text style={{ color: theme.danger, fontWeight: '800', fontSize: 13 }}>
            Sign Out
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.profileCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: isApprovedDealer ? theme.purple : theme.primary },
            ]}
          >
            <Text style={styles.avatarText}>
              {user.name.slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: theme.text }]}>{user.name}</Text>
            <Text style={{ fontSize: 12, color: theme.textMuted }}>{user.email}</Text>
            <Text style={{ fontSize: 12, color: theme.textMuted }}>{user.phone}</Text>
            {user.role === 'dealer' && (
              <View style={styles.dealerMeta}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: theme.purple,
                  }}
                >
                  {user.businessName} · GSTIN {user.gstin} ({user.dealerStatus?.toUpperCase()})
                </Text>
              </View>
            )}
          </View>
        </View>

        <View
          style={[
            styles.referralCard,
            { backgroundColor: isApprovedDealer ? '#5B21B6' : '#0B82F5' },
          ]}
        >
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.refLabel}>REFER & EARN ₹500</Text>
              <Text style={styles.refCode}>{user.referralCode}</Text>
              <Text style={styles.refSub}>
                Wallet Balance: ₹{user.walletBalance.toLocaleString('en-IN')}
              </Text>
            </View>
            <TouchableOpacity onPress={shareReferral} style={styles.shareBtn}>
              <Ionicons name="share-social" size={18} color="#0B82F5" />
              <Text style={{ color: '#0B82F5', fontWeight: '900', fontSize: 12 }}>
                Share
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons
                name={darkMode ? 'moon' : 'sunny'}
                size={20}
                color={theme.primary}
              />
              <View>
                <Text style={{ fontWeight: '800', fontSize: 14, color: theme.text }}>
                  Dark Mode
                </Text>
                <Text style={{ fontSize: 11, color: theme.textMuted }}>
                  Switch between light & OLED dark theme
                </Text>
              </View>
            </View>
            <Switch value={darkMode} onValueChange={toggleDarkMode} />
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Quick Demo Role Switcher
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity
              onPress={() => loginDemoUser('customer')}
              style={[styles.roleBtn, { backgroundColor: theme.primarySoft }]}
            >
              <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 11 }}>
                Customer
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => loginDemoUser('dealer_approved')}
              style={[
                styles.roleBtn,
                { backgroundColor: theme.dark ? '#2E1065' : '#F3E8FF' },
              ]}
            >
              <Text style={{ color: theme.purple, fontWeight: '800', fontSize: 11 }}>
                Approved Dealer
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => loginDemoUser('dealer_pending')}
              style={[
                styles.roleBtn,
                { backgroundColor: theme.dark ? '#451A03' : '#FEF3C7' },
              ]}
            >
              <Text style={{ color: theme.warning, fontWeight: '800', fontSize: 11 }}>
                Pending Dealer
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Notifications ({notifications.length})
            </Text>
            <TouchableOpacity onPress={markAllNotificationsRead}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.primary }}>
                Mark all read
              </Text>
            </TouchableOpacity>
          </View>
          {notifications.map((n) => (
            <View
              key={n.id}
              style={[
                styles.notifItem,
                {
                  borderColor: theme.border,
                  backgroundColor: n.read ? theme.bg : theme.primarySoft,
                },
              ]}
            >
              <Text style={{ fontWeight: '800', fontSize: 13, color: theme.text }}>
                {n.title}
              </Text>
              <Text style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>
                {n.body}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFF', fontWeight: '900', fontSize: 18 },
  name: { fontSize: 17, fontWeight: '900' },
  dealerMeta: { marginTop: 4 },
  referralCard: { borderRadius: 18, padding: 18 },
  refLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  refCode: { color: '#FFF', fontSize: 22, fontWeight: '900', marginTop: 2 },
  refSub: { color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 4 },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  card: { borderRadius: 18, padding: 15, borderWidth: 1, gap: 10 },
  sectionTitle: { fontSize: 14, fontWeight: '800' },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
  },
  notifItem: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
});
