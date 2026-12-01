import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { OsmAddressPickerModal } from '../components/OsmAddressPickerModal';
import type { DeliveryAddress, ServiceType } from '../data/types';

const SERVICE_TYPES: Array<{ type: ServiceType; price: string; icon: any }> = [
  { type: 'New Installation', price: 'FREE', icon: 'construct-outline' },
  { type: 'Filter Replacement', price: '₹1,999', icon: 'layers-outline' },
  { type: 'RO Repair & Troubleshooting', price: '₹499', icon: 'build-outline' },
  {
    type: 'Annual Maintenance Contract (AMC)',
    price: '₹3,499/yr',
    icon: 'shield-checkmark-outline',
  },
  { type: 'TDS & Water Quality Check', price: '₹199', icon: 'water-outline' },
];

const SLOTS = [
  '10:00 AM - 01:00 PM',
  '02:00 PM - 05:00 PM',
  '05:00 PM - 08:00 PM',
];

export const ServiceBookingScreen: React.FC = () => {
  const { user, theme, services, bookService } = useApp();
  const [selectedType, setSelectedType] =
    useState<ServiceType>('New Installation');
  const [productModel, setProductModel] = useState(
    'Califnco AquaPure Pro 12L RO+UV+UF+TDS'
  );
  const [preferredDate, setPreferredDate] = useState('2026-12-03');
  const [preferredSlot, setPreferredSlot] = useState(SLOTS[0]);
  const [issueNotes, setIssueNotes] = useState('');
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

  const handleBook = async () => {
    try {
      const booking = await bookService({
        serviceType: selectedType,
        productModel,
        preferredDate,
        preferredSlot,
        issueNotes,
        address,
      });
      setIssueNotes('');
      Alert.alert(
        'Service Ticket Created!',
        `Ticket ${booking.ticketNumber} is now live on the Califnco Admin Service Desk.\nA certified RO technician will be assigned shortly.`
      );
    } catch (err: any) {
      Alert.alert('Booking Error', err?.message || 'Unable to create booking.');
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
          RO Service & AMC Care
        </Text>
        <Text style={{ fontSize: 12, color: theme.textMuted }}>
          Certified Technicians
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            1. Select Service Type
          </Text>
          {SERVICE_TYPES.map((s) => {
            const active = selectedType === s.type;
            return (
              <TouchableOpacity
                key={s.type}
                onPress={() => setSelectedType(s.type)}
                style={[
                  styles.typeRow,
                  {
                    borderColor: active ? theme.primary : theme.border,
                    backgroundColor: active ? theme.primarySoft : theme.bg,
                  },
                ]}
              >
                <Ionicons
                  name={s.icon}
                  size={18}
                  color={active ? theme.primary : theme.textMuted}
                />
                <Text
                  style={{
                    flex: 1,
                    fontWeight: '700',
                    fontSize: 13,
                    color: theme.text,
                  }}
                >
                  {s.type}
                </Text>
                <Text
                  style={{
                    fontWeight: '800',
                    fontSize: 12,
                    color: s.price === 'FREE' ? theme.success : theme.primary,
                  }}
                >
                  {s.price}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            2. Purifier & Visit Schedule
          </Text>
          <TextInput
            value={productModel}
            onChangeText={setProductModel}
            placeholder="Purifier Model Name"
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
            value={preferredDate}
            onChangeText={setPreferredDate}
            placeholder="Preferred Date (YYYY-MM-DD)"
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

          <View style={styles.slotRow}>
            {SLOTS.map((slot) => (
              <TouchableOpacity
                key={slot}
                onPress={() => setPreferredSlot(slot)}
                style={[
                  styles.slotPill,
                  {
                    backgroundColor:
                      preferredSlot === slot ? theme.primary : theme.surfaceAlt,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: '800',
                    color: preferredSlot === slot ? '#FFF' : theme.text,
                  }}
                >
                  {slot}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            value={issueNotes}
            onChangeText={setIssueNotes}
            placeholder="Describe issue (e.g. low flow, TDS high, filter due)..."
            placeholderTextColor={theme.textMuted}
            multiline
            numberOfLines={3}
            style={[
              styles.input,
              {
                minHeight: 74,
                textAlignVertical: 'top',
                backgroundColor: theme.bg,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
          />

          <TouchableOpacity
            onPress={() => setMapOpen(true)}
            style={[
              styles.mapBtn,
              { backgroundColor: theme.bg, borderColor: theme.border },
            ]}
          >
            <Ionicons name="location" size={18} color={theme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.text }}>
                {address.fullAddress}
              </Text>
              <Text style={{ fontSize: 10, color: theme.textMuted }}>
                {address.city} - {address.pincode} · Tap to update on OSM Map
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleBook}
            style={[styles.submitBtn, { backgroundColor: theme.primary }]}
          >
            <Ionicons name="calendar-outline" size={18} color="#FFF" />
            <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 14 }}>
              Book Certified Technician
            </Text>
          </TouchableOpacity>
        </View>

        {services.length > 0 && (
          <View style={{ gap: 10 }}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              My Service Tickets ({services.length})
            </Text>
            {services.map((t) => (
              <View
                key={t.id}
                style={[
                  styles.card,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View style={styles.rowBetween}>
                  <Text style={{ fontWeight: '900', color: theme.text }}>
                    {t.ticketNumber} · {t.serviceType}
                  </Text>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '800',
                      color:
                        t.status === 'Resolved' ? theme.success : theme.primary,
                    }}
                  >
                    {t.status}
                  </Text>
                </View>
                <Text style={{ fontSize: 12, color: theme.textMuted }}>
                  {t.preferredDate} · {t.preferredSlot}
                </Text>
                {t.technicianName && (
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: theme.success,
                    }}
                  >
                    Assigned: {t.technicianName} ({t.technicianPhone})
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <OsmAddressPickerModal
        visible={mapOpen}
        initialAddress={address}
        onClose={() => setMapOpen(false)}
        onConfirm={(addr) => {
          setAddress(addr);
          setMapOpen(false);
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
  content: { padding: 14, gap: 14, paddingBottom: 40 },
  card: { borderRadius: 18, padding: 15, borderWidth: 1, gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 13,
  },
  slotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  slotPill: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10 },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
