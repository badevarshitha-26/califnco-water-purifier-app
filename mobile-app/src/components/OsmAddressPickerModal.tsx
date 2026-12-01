import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import type { DeliveryAddress } from '../data/types';
import { reverseGeocodeFree, searchAddressFree } from '../services/location';
import { useApp } from '../context/AppContext';

interface Props {
  visible: boolean;
  initialAddress?: DeliveryAddress;
  onClose: () => void;
  onConfirm: (address: DeliveryAddress) => void;
}

export const OsmAddressPickerModal: React.FC<Props> = ({
  visible,
  initialAddress,
  onClose,
  onConfirm,
}) => {
  const { theme } = useApp();
  const [lat, setLat] = useState(initialAddress?.lat ?? 17.4483);
  const [lng, setLng] = useState(initialAddress?.lng ?? 78.3915);
  const [fullAddress, setFullAddress] = useState(
    initialAddress?.fullAddress ?? 'Madhapur, HITEC City, Hyderabad'
  );
  const [city, setCity] = useState(initialAddress?.city ?? 'Hyderabad');
  const [stateName, setStateName] = useState(initialAddress?.state ?? 'Telangana');
  const [pincode, setPincode] = useState(initialAddress?.pincode ?? '500081');

  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<DeliveryAddress[]>([]);
  const [busy, setBusy] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setBusy(true);
    const list = await searchAddressFree(searchQuery);
    setResults(list);
    setBusy(false);
  };

  const handleUseGps = async () => {
    setBusy(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({});
        const addr = await reverseGeocodeFree(
          pos.coords.latitude,
          pos.coords.longitude
        );
        setLat(addr.lat);
        setLng(addr.lng);
        setFullAddress(addr.fullAddress);
        setCity(addr.city);
        setStateName(addr.state);
        setPincode(addr.pincode);
      }
    } catch {
      // ignore
    } finally {
      setBusy(false);
    }
  };

  const leafletHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; height: 100%; width: 100%; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map').setView([${lat}, ${lng}], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    var marker = L.marker([${lat}, ${lng}], { draggable: true }).addTo(map);
    function notify(ll) {
      window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ lat: ll.lat, lng: ll.lng }));
    }
    map.on('click', function(e) { marker.setLatLng(e.latlng); notify(e.latlng); });
    marker.on('dragend', function() { notify(marker.getLatLng()); });
  </script>
</body>
</html>`;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <View
          style={[
            styles.header,
            { backgroundColor: theme.surface, borderBottomColor: theme.border },
          ]}
        >
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              Select Address (OpenStreetMap)
            </Text>
            <Text style={{ fontSize: 11, color: theme.textMuted }}>
              Tap map pin, search area, or detect GPS — ₹0 Free OSM
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleUseGps}
            style={[styles.gpsBtn, { backgroundColor: theme.primarySoft }]}
          >
            <Ionicons name="locate" size={16} color={theme.primary} />
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>
              GPS
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            placeholder="Search area, landmark, city (e.g. Madhapur Hyderabad)"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                flex: 1,
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
          />
          <TouchableOpacity
            onPress={handleSearch}
            style={[styles.searchBtn, { backgroundColor: theme.primary }]}
          >
            {busy ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Ionicons name="search" size={18} color="#FFF" />
            )}
          </TouchableOpacity>
        </View>

        {results.length > 0 && (
          <FlatList
            data={results}
            keyExtractor={(_, idx) => String(idx)}
            style={[
              styles.resultsList,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => {
                  setLat(item.lat);
                  setLng(item.lng);
                  setFullAddress(item.fullAddress);
                  setCity(item.city);
                  setStateName(item.state);
                  setPincode(item.pincode);
                  setResults([]);
                }}
                style={[styles.resultItem, { borderBottomColor: theme.border }]}
              >
                <Ionicons name="location-outline" size={16} color={theme.primary} />
                <Text
                  style={{ color: theme.text, fontSize: 12, flex: 1 }}
                  numberOfLines={2}
                >
                  {item.fullAddress}
                </Text>
              </TouchableOpacity>
            )}
          />
        )}

        <View style={styles.mapBox}>
          {Platform.OS === 'web' ? (
            <View
              style={[
                styles.webMapFallback,
                { backgroundColor: theme.surfaceAlt },
              ]}
            >
              <Ionicons name="map-outline" size={40} color={theme.primary} />
              <Text style={{ color: theme.text, fontWeight: '700', marginTop: 8 }}>
                OpenStreetMap Pin: {lat.toFixed(4)}, {lng.toFixed(4)}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                Interactive Leaflet tiles render natively on Android WebView
              </Text>
            </View>
          ) : (
            <WebView
              key={`${lat.toFixed(4)}-${lng.toFixed(4)}`}
              originWhitelist={['*']}
              source={{ html: leafletHtml }}
              onMessage={async (event) => {
                try {
                  const data = JSON.parse(event.nativeEvent.data);
                  setLat(data.lat);
                  setLng(data.lng);
                  const rev = await reverseGeocodeFree(data.lat, data.lng);
                  setFullAddress(rev.fullAddress);
                  setCity(rev.city);
                  setStateName(rev.state);
                  setPincode(rev.pincode);
                } catch {
                  // ignore
                }
              }}
            />
          )}
        </View>

        <View
          style={[
            styles.formCard,
            { backgroundColor: theme.surface, borderTopColor: theme.border },
          ]}
        >
          <TextInput
            value={fullAddress}
            onChangeText={setFullAddress}
            placeholder="House / Flat / Street Address"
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
          <View style={styles.row}>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="City"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  flex: 1,
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />
            <TextInput
              value={pincode}
              onChangeText={setPincode}
              placeholder="Pincode"
              keyboardType="number-pad"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  width: 110,
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />
          </View>
          <TouchableOpacity
            onPress={() =>
              onConfirm({
                label: 'Selected',
                fullAddress,
                city,
                state: stateName,
                pincode,
                lat,
                lng,
              })
            }
            style={[styles.confirmBtn, { backgroundColor: theme.primary }]}
          >
            <Ionicons name="checkmark-circle" size={18} color="#FFF" />
            <Text style={styles.confirmText}>Confirm Delivery Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 46,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 16, fontWeight: '800' },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  searchBtn: {
    width: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultsList: {
    maxHeight: 150,
    marginHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderBottomWidth: 1,
  },
  mapBox: { flex: 1 },
  webMapFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  formCard: {
    padding: 14,
    gap: 10,
    borderTopWidth: 1,
  },
  row: { flexDirection: 'row', gap: 10 },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  confirmText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
});
