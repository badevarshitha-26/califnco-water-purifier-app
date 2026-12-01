import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:geolocator/geolocator.dart';
import 'package:latlong2/latlong.dart';
import '../models/models.dart';
import '../services/osm_service.dart';

class OsmAddressPickerScreen extends StatefulWidget {
  final DeliveryAddress initialAddress;
  const OsmAddressPickerScreen({super.key, required this.initialAddress});

  @override
  State<OsmAddressPickerScreen> createState() => _OsmAddressPickerScreenState();
}

class _OsmAddressPickerScreenState extends State<OsmAddressPickerScreen> {
  final MapController _mapCtrl = MapController();
  late LatLng _pin;
  late TextEditingController _addrCtrl;
  late TextEditingController _cityCtrl;
  late TextEditingController _pinCodeCtrl;
  final TextEditingController _searchCtrl = TextEditingController();
  String _stateName = 'Telangana';
  List<DeliveryAddress> _results = [];
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    _pin = LatLng(widget.initialAddress.lat, widget.initialAddress.lng);
    _addrCtrl = TextEditingController(text: widget.initialAddress.fullAddress);
    _cityCtrl = TextEditingController(text: widget.initialAddress.city);
    _pinCodeCtrl = TextEditingController(text: widget.initialAddress.pincode);
    _stateName = widget.initialAddress.state;
  }

  Future<void> _search() async {
    if (_searchCtrl.text.trim().isEmpty) return;
    setState(() => _busy = true);
    final res = await OsmService.searchAddress(_searchCtrl.text);
    setState(() {
      _results = res;
      _busy = false;
    });
  }

  Future<void> _useGps() async {
    setState(() => _busy = true);
    try {
      var perm = await Geolocator.checkPermission();
      if (perm == LocationPermission.denied) {
        perm = await Geolocator.requestPermission();
      }
      if (perm == LocationPermission.always ||
          perm == LocationPermission.whileInUse) {
        final pos = await Geolocator.getCurrentPosition();
        await _selectPoint(LatLng(pos.latitude, pos.longitude));
      }
    } catch (_) {}
    setState(() => _busy = false);
  }

  Future<void> _selectPoint(LatLng pt) async {
    setState(() {
      _pin = pt;
      _busy = true;
    });
    _mapCtrl.move(pt, 15);
    final rev = await OsmService.reverseGeocode(pt.latitude, pt.longitude);
    setState(() {
      _addrCtrl.text = rev.fullAddress;
      _cityCtrl.text = rev.city;
      _pinCodeCtrl.text = rev.pincode;
      _stateName = rev.state;
      _busy = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return Scaffold(
      appBar: AppBar(
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Select Address (OpenStreetMap)', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
            Text('Tap map, search area, or use GPS — ₹0 Free OSM', style: TextStyle(fontSize: 11)),
          ],
        ),
        actions: [
          TextButton.icon(
            onPressed: _useGps,
            icon: const Icon(Icons.my_location, size: 18),
            label: const Text('GPS'),
          ),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(10),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _searchCtrl,
                    onSubmitted: (_) => _search(),
                    decoration: InputDecoration(
                      hintText: 'Search area, city (e.g. Madhapur Hyderabad)',
                      isDense: true,
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                FilledButton(
                  onPressed: _search,
                  child: _busy
                      ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                      : const Icon(Icons.search),
                ),
              ],
            ),
          ),
          if (_results.isNotEmpty)
            SizedBox(
              height: 140,
              child: ListView.separated(
                itemCount: _results.length,
                separatorBuilder: (_, __) => const Divider(height: 1),
                itemBuilder: (_, i) {
                  final r = _results[i];
                  return ListTile(
                    dense: true,
                    leading: Icon(Icons.location_on, color: cs.primary),
                    title: Text(r.fullAddress, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12)),
                    onTap: () {
                      setState(() {
                        _pin = LatLng(r.lat, r.lng);
                        _addrCtrl.text = r.fullAddress;
                        _cityCtrl.text = r.city;
                        _pinCodeCtrl.text = r.pincode;
                        _stateName = r.state;
                        _results = [];
                      });
                      _mapCtrl.move(_pin, 15);
                    },
                  );
                },
              ),
            ),
          Expanded(
            child: FlutterMap(
              mapController: _mapCtrl,
              options: MapOptions(
                initialCenter: _pin,
                initialZoom: 14,
                onTap: (_, pt) => _selectPoint(pt),
              ),
              children: [
                TileLayer(
                  urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                  userAgentPackageName: 'com.califnco.califnco_water_purifier',
                ),
                MarkerLayer(
                  markers: [
                    Marker(
                      point: _pin,
                      width: 44,
                      height: 44,
                      child: const Icon(Icons.location_pin, color: Colors.red, size: 42),
                    ),
                  ],
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: Theme.of(context).cardColor,
              boxShadow: const [BoxShadow(blurRadius: 10, color: Colors.black12)],
            ),
            child: Column(
              children: [
                TextField(
                  controller: _addrCtrl,
                  decoration: InputDecoration(
                    labelText: 'Full Address',
                    isDense: true,
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _cityCtrl,
                        decoration: InputDecoration(
                          labelText: 'City',
                          isDense: true,
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    SizedBox(
                      width: 115,
                      child: TextField(
                        controller: _pinCodeCtrl,
                        keyboardType: TextInputType.number,
                        decoration: InputDecoration(
                          labelText: 'Pincode',
                          isDense: true,
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: () {
                      Navigator.pop(
                        context,
                        DeliveryAddress(
                          fullAddress: _addrCtrl.text.trim(),
                          city: _cityCtrl.text.trim(),
                          state: _stateName,
                          pincode: _pinCodeCtrl.text.trim(),
                          lat: _pin.latitude,
                          lng: _pin.longitude,
                        ),
                      );
                    },
                    icon: const Icon(Icons.check_circle),
                    label: const Text('Confirm OpenStreetMap Location'),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
