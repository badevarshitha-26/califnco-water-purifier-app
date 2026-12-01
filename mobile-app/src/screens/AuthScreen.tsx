import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

export const AuthScreen: React.FC = () => {
  const { theme, loginWithEmail, signupWithEmail, loginDemoUser, isLiveFirebase } =
    useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [role, setRole] = useState<'customer' | 'dealer'>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [gstin, setGstin] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [referredBy, setReferredBy] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else {
        if (!name.trim() || !phone.trim()) {
          Alert.alert('Missing fields', 'Please fill in your name and phone.');
          setBusy(false);
          return;
        }
        await signupWithEmail({
          name,
          email,
          password,
          phone,
          role,
          businessName,
          gstin,
          city,
          referredBy,
        });
      }
    } catch (err: any) {
      Alert.alert('Authentication Error', err?.message || 'Please check details.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.hero}>
        <View style={[styles.logoBox, { backgroundColor: theme.primary }]}>
          <Ionicons name="water" size={34} color="#FFF" />
        </View>
        <Text style={[styles.brand, { color: theme.text }]}>Califnco Aqua</Text>
        <Text style={[styles.tagline, { color: theme.textMuted }]}>
          Pure Water Purifiers · Wholesale B2B & Service Care
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={[styles.segment, { backgroundColor: theme.surfaceAlt }]}>
          {(['login', 'signup'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setMode(tab)}
              style={[
                styles.segmentBtn,
                mode === tab && { backgroundColor: theme.primary },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  { color: mode === tab ? '#FFF' : theme.textMuted },
                ]}
              >
                {tab === 'login' ? 'Sign In' : 'Create Account'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.textMuted }]}>Account Role</Text>
        <View style={styles.roleRow}>
          <TouchableOpacity
            onPress={() => setRole('customer')}
            style={[
              styles.roleCard,
              {
                borderColor: role === 'customer' ? theme.primary : theme.border,
                backgroundColor:
                  role === 'customer' ? theme.primarySoft : theme.bg,
              },
            ]}
          >
            <Ionicons
              name="person"
              size={18}
              color={role === 'customer' ? theme.primary : theme.textMuted}
            />
            <View>
              <Text style={[styles.roleTitle, { color: theme.text }]}>Customer</Text>
              <Text style={{ fontSize: 10, color: theme.textMuted }}>
                Retail & Service
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setRole('dealer')}
            style={[
              styles.roleCard,
              {
                borderColor: role === 'dealer' ? theme.purple : theme.border,
                backgroundColor:
                  role === 'dealer'
                    ? theme.dark
                      ? '#2E1065'
                      : '#F3E8FF'
                    : theme.bg,
              },
            ]}
          >
            <Ionicons
              name="business"
              size={18}
              color={role === 'dealer' ? theme.purple : theme.textMuted}
            />
            <View>
              <Text style={[styles.roleTitle, { color: theme.text }]}>Dealer</Text>
              <Text style={{ fontSize: 10, color: theme.textMuted }}>
                Wholesale B2B
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {mode === 'signup' && (
          <>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Full Name"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Mobile Number (+91)"
              keyboardType="phone-pad"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />
            {role === 'dealer' ? (
              <>
                <TextInput
                  value={businessName}
                  onChangeText={setBusinessName}
                  placeholder="Business / Agency Name"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                />
                <TextInput
                  value={gstin}
                  onChangeText={setGstin}
                  placeholder="GSTIN (e.g. 36AABCA8942K1Z5)"
                  autoCapitalize="characters"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                />
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="City"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                />
              </>
            ) : (
              <TextInput
                value={referredBy}
                onChangeText={setReferredBy}
                placeholder="Referral Code (Optional — Get ₹500 Bonus!)"
                autoCapitalize="characters"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
              />
            )}
          </>
        )}

        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email Address"
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: theme.bg,
              borderColor: theme.border,
              color: theme.text,
            },
          ]}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: theme.bg,
              borderColor: theme.border,
              color: theme.text,
            },
          ]}
        />

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={busy}
          style={[
            styles.submitBtn,
            { backgroundColor: role === 'dealer' ? theme.purple : theme.primary },
          ]}
        >
          {busy ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitText}>
              {mode === 'login'
                ? `Sign In as ${role === 'dealer' ? 'Dealer' : 'Customer'}`
                : `Register ${role === 'dealer' ? 'Dealer Account' : 'Customer'}`}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.demoBox,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.demoHeading, { color: theme.text }]}>
          Instant One-Tap Preview Accounts
        </Text>
        <Text style={{ fontSize: 11, color: theme.textMuted, marginBottom: 10 }}>
          {isLiveFirebase
            ? 'Firebase Auth Connected · Or test roles instantly below:'
            : 'Test Customer, Approved Dealer (Wholesale) & Pending Dealer flows:'}
        </Text>

        <View style={styles.demoRow}>
          <TouchableOpacity
            onPress={() => loginDemoUser('customer')}
            style={[styles.demoBtn, { backgroundColor: theme.primarySoft }]}
          >
            <Ionicons name="cart-outline" size={16} color={theme.primary} />
            <Text style={[styles.demoBtnText, { color: theme.primary }]}>
              Customer
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => loginDemoUser('dealer_approved')}
            style={[
              styles.demoBtn,
              { backgroundColor: theme.dark ? '#2E1065' : '#F3E8FF' },
            ]}
          >
            <Ionicons name="pricetags-outline" size={16} color={theme.purple} />
            <Text style={[styles.demoBtnText, { color: theme.purple }]}>
              Dealer (B2B)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => loginDemoUser('dealer_pending')}
            style={[
              styles.demoBtn,
              { backgroundColor: theme.dark ? '#451A03' : '#FEF3C7' },
            ]}
          >
            <Ionicons name="time-outline" size={16} color={theme.warning} />
            <Text style={[styles.demoBtnText, { color: theme.warning }]}>
              Pending
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 58, paddingBottom: 40, gap: 16 },
  hero: { alignItems: 'center', marginBottom: 6 },
  logoBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  brand: { fontSize: 26, fontWeight: '900', marginTop: 12, letterSpacing: -0.5 },
  tagline: { fontSize: 12, marginTop: 4 },
  card: {
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    gap: 12,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
  },
  segmentText: { fontSize: 13, fontWeight: '700' },
  label: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  roleRow: { flexDirection: 'row', gap: 10 },
  roleCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  roleTitle: { fontSize: 13, fontWeight: '800' },
  input: {
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  submitBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  demoBox: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
  },
  demoHeading: { fontSize: 14, fontWeight: '800' },
  demoRow: { flexDirection: 'row', gap: 8 },
  demoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
    borderRadius: 12,
  },
  demoBtnText: { fontSize: 12, fontWeight: '800' },
});
