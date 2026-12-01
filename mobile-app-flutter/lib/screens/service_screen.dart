import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/models.dart';
import '../providers/app_provider.dart';
import '../widgets/osm_address_picker.dart';

class ServiceScreen extends StatefulWidget {
  const ServiceScreen({super.key});

  @override
  State<ServiceScreen> createState() => _ServiceScreenState();
}

class _ServiceScreenState extends State<ServiceScreen> {
  static const _types = [
    ('New Installation', 'FREE'),
    ('Filter Replacement', '₹1,999'),
    ('RO Repair & Troubleshooting', '₹499'),
    ('Annual Maintenance Contract (AMC)', '₹3,499/yr'),
    ('TDS & Water Quality Check', '₹199'),
  ];
  static const _slots = ['10:00 AM - 01:00 PM', '02:00 PM - 05:00 PM', '05:00 PM - 08:00 PM'];

  String _selectedType = 'New Installation';
  String _selectedSlot = '10:00 AM - 01:00 PM';
  final _modelCtrl = TextEditingController(text: 'Califnco AquaPure Pro 12L RO+UV+UF+TDS');
  final _dateCtrl = TextEditingController(text: '2026-12-03');
  final _notesCtrl = TextEditingController();
  DeliveryAddress? _customAddress;
  bool _submitting = false;

  DeliveryAddress _getAddress(AppProvider app) =>
      _customAddress ??
      app.user?.address ??
      const DeliveryAddress(
        fullAddress: 'Flat 402, Jubilee Enclave, Madhapur',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500081',
        lat: 17.4483,
        lng: 78.3915,
      );

  Future<void> _book(AppProvider app) async {
    setState(() => _submitting = true);
    try {
      final ticket = await app.bookService(
        serviceType: _selectedType,
        productModel: _modelCtrl.text.trim(),
        preferredDate: _dateCtrl.text.trim(),
        preferredSlot: _selectedSlot,
        issueNotes: _notesCtrl.text.trim(),
        address: _getAddress(app),
      );
      _notesCtrl.clear();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Service Ticket $ticket created & synced to Admin Service Desk!')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Booking failed: $e')));
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final addr = _getAddress(app);
    return Scaffold(
      appBar: AppBar(title: const Text('RO Service & AMC Care', style: TextStyle(fontWeight: FontWeight.w900))),
      body: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          const Text('1. Select Service Type', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
          const SizedBox(height: 8),
          ..._types.map(
            (t) => Card(
              elevation: 0,
              margin: const EdgeInsets.only(bottom: 8),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(14),
                side: BorderSide(
                  color: _selectedType == t.$1 ? Theme.of(context).colorScheme.primary : Theme.of(context).dividerColor,
                  width: _selectedType == t.$1 ? 1.8 : 1,
                ),
              ),
              child: RadioListTile<String>(
                value: t.$1,
                groupValue: _selectedType,
                onChanged: (v) => setState(() => _selectedType = v!),
                title: Text(t.$1, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                secondary: Text(
                  t.$2,
                  style: TextStyle(fontWeight: FontWeight.w800, fontSize: 12, color: t.$2 == 'FREE' ? Colors.green : Theme.of(context).colorScheme.primary),
                ),
              ),
            ),
          ),
          const SizedBox(height: 10),
          const Text('2. Purifier & Visit Slot', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
          const SizedBox(height: 8),
          TextField(
            controller: _modelCtrl,
            decoration: const InputDecoration(labelText: 'Purifier Model', border: OutlineInputBorder()),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: _dateCtrl,
            decoration: const InputDecoration(labelText: 'Preferred Date (YYYY-MM-DD)', border: OutlineInputBorder()),
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 6,
            children: _slots
                .map((s) => ChoiceChip(
                      label: Text(s, style: const TextStyle(fontSize: 11)),
                      selected: _selectedSlot == s,
                      onSelected: (_) => setState(() => _selectedSlot = s),
                    ))
                .toList(),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: _notesCtrl,
            maxLines: 3,
            decoration: const InputDecoration(labelText: 'Issue Notes (optional)', border: OutlineInputBorder()),
          ),
          const SizedBox(height: 10),
          Card(
            elevation: 0,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(14),
              side: BorderSide(color: Theme.of(context).dividerColor),
            ),
            child: ListTile(
              leading: Icon(Icons.location_on, color: Theme.of(context).colorScheme.primary),
              title: Text(addr.fullAddress, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
              subtitle: Text('${addr.city} - ${addr.pincode} · Tap to pick on OpenStreetMap', style: const TextStyle(fontSize: 11)),
              onTap: () async {
                final picked = await Navigator.push<DeliveryAddress>(
                  context,
                  MaterialPageRoute(builder: (_) => OsmAddressPickerScreen(initialAddress: addr)),
                );
                if (picked != null) setState(() => _customAddress = picked);
              },
            ),
          ),
          const SizedBox(height: 12),
          FilledButton.icon(
            style: FilledButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 15)),
            onPressed: _submitting ? null : () => _book(app),
            icon: const Icon(Icons.build_circle),
            label: _submitting
                ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                : const Text('Book Certified RO Technician', style: TextStyle(fontWeight: FontWeight.w900)),
          ),
          if (app.services.isNotEmpty) ...[
            const SizedBox(height: 20),
            Text('My Service Tickets (${app.services.length})', style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 15)),
            const SizedBox(height: 8),
            ...app.services.map(
              (t) => Card(
                elevation: 0,
                margin: const EdgeInsets.only(bottom: 10),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                  side: BorderSide(color: Theme.of(context).dividerColor),
                ),
                child: ListTile(
                  title: Text('${t.ticketNumber} · ${t.serviceType}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                  subtitle: Text(
                    '${t.preferredDate} (${t.preferredSlot})${t.technicianName != null ? "\nTechnician: ${t.technicianName} (${t.technicianPhone ?? ""})" : ""}',
                    style: const TextStyle(fontSize: 12),
                  ),
                  trailing: Chip(
                    label: Text(t.status, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w800)),
                    visualDensity: VisualDensity.compact,
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
