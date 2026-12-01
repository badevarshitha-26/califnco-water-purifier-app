import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/models.dart';

class OsmService {
  static Future<List<DeliveryAddress>> searchAddress(String query) async {
    if (query.trim().isEmpty) return [];
    try {
      final uri = Uri.parse(
        'https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=in&limit=5&q=${Uri.encodeComponent(query)}',
      );
      final res = await http.get(
        uri,
        headers: {'User-Agent': 'CalifncoWaterPurifierFlutter/1.0'},
      );
      if (res.statusCode != 200) return [];
      final List data = jsonDecode(res.body);
      return data.map((item) {
        final addr = item['address'] ?? {};
        return DeliveryAddress(
          fullAddress: (item['display_name'] ?? query).toString(),
          city: (addr['city'] ?? addr['town'] ?? addr['state_district'] ?? 'Hyderabad').toString(),
          state: (addr['state'] ?? 'Telangana').toString(),
          pincode: (addr['postcode'] ?? '500081').toString(),
          lat: double.tryParse(item['lat'].toString()) ?? 17.4483,
          lng: double.tryParse(item['lon'].toString()) ?? 78.3915,
        );
      }).toList();
    } catch (_) {
      return [];
    }
  }

  static Future<DeliveryAddress> reverseGeocode(double lat, double lng) async {
    try {
      final uri = Uri.parse(
        'https://nominatim.openstreetmap.org/reverse?format=json&lat=$lat&lon=$lng&addressdetails=1',
      );
      final res = await http.get(
        uri,
        headers: {'User-Agent': 'CalifncoWaterPurifierFlutter/1.0'},
      );
      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        final addr = data['address'] ?? {};
        return DeliveryAddress(
          fullAddress: (data['display_name'] ?? '${lat.toStringAsFixed(4)}, ${lng.toStringAsFixed(4)}').toString(),
          city: (addr['city'] ?? addr['town'] ?? addr['suburb'] ?? 'Hyderabad').toString(),
          state: (addr['state'] ?? 'Telangana').toString(),
          pincode: (addr['postcode'] ?? '500081').toString(),
          lat: lat,
          lng: lng,
        );
      }
    } catch (_) {}

    return DeliveryAddress(
      fullAddress: 'Pinned Location (${lat.toStringAsFixed(4)}, ${lng.toStringAsFixed(4)})',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500081',
      lat: lat,
      lng: lng,
    );
  }
}
