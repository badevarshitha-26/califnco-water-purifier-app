import 'dart:math';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../models/models.dart';
import '../providers/app_provider.dart';
import '../widgets/osm_address_picker.dart';
import '../widgets/razorpay_checkout_sheet.dart';

class CartScreen extends StatefulWidget {
  final VoidCallback onOrderPlaced;
  final VoidCallback onExplore;
  const CartScreen({super.key, required this.onOrderPlaced, required this.onExplore});

  @override
  State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> {
  final _fmt = NumberFormat('#,##,###', 'en_IN');
  String _paymentMethod = 'Razorpay';
  bool _useWallet = false;
  bool _placing = false;
  DeliveryAddress? _customAddress;

  DeliveryAddress _getAddress(AppProvider app) {
    return _customAddress ??
        app.user?.address ??
        const DeliveryAddress(
          label: 'Home',
          fullAddress: 'Flat 402, Jubilee Enclave, Madhapur',
          city: 'Hyderabad',
          state: 'Telangana',
          pincode: '500081',
          lat: 17.4483,
          lng: 78.3915,
        );
  }

  Future<void> _checkout(AppProvider app, int grandTotal) async {
    final addr = _getAddress(app);
    String? rzpId;
    if (_paymentMethod == 'Razorpay') {
      rzpId = await showRazorpayTestCheckout(
        context,
        amountInr: grandTotal,
        description: '${app.cart.length} Califnco item(s) — ${app.isApprovedDealer ? "Wholesale Bulk" : "Retail Order"}',
      );
      if (rzpId == null) return;
    }

    setState(() => _placing = true);
    try {
      final orderNum = await app.placeOrder(
        address: addr,
        paymentMethod: _paymentMethod,
        razorpayPaymentId: rzpId,
        useWalletDiscount: _useWallet,
      );
      if (!mounted) return;
      await showDialog(
        context: context,
        builder: (ctx) => AlertDialog(
          title: const Row(
            children: [
              Icon(Icons.check_circle, color: Colors.green),
              SizedBox(width: 8),
              Text('Order Confirmed!'),
            ],
          ),
          content: Text(
            'Order $orderNum placed successfully!\n${rzpId != null ? "Razorpay Payment ID: $rzpId\n" : ""}Live synced to Firebase & EmailJS alert triggered.',
          ),
          actions: [
            FilledButton(
              onPressed: () {
                Navigator.pop(ctx);
                widget.onOrderPlaced();
              },
              child: const Text('Track Order'),
            ),
          ],
        ),
      );
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Order failed: $e')));
      }
    } finally {
      if (mounted) setState(() => _placing = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final isDealer = app.isApprovedDealer;
    final accent = isDealer ? Colors.deepPurple : Theme.of(context).colorScheme.primary;

    if (app.cart.isEmpty) {
      return Scaffold(
        appBar: AppBar(title: const Text('Cart & Checkout', style: TextStyle(fontWeight: FontWeight.w900))),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(28),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(Icons.shopping_cart_outlined, size: 64, color: Theme.of(context).hintColor),
                const SizedBox(height: 12),
                const Text('Your Cart is Empty', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900)),
                const SizedBox(height: 6),
                Text('Browse 56+ purifiers, dispensers, pumps, filters & spares.', textAlign: TextAlign.center, style: TextStyle(color: Theme.of(context).hintColor)),
                const SizedBox(height: 18),
                FilledButton(onPressed: widget.onExplore, child: const Text('Explore Catalog')),
              ],
            ),
          ),
        ),
      );
    }

    final addr = _getAddress(app);
    final subtotal = app.cart.fold(0, (s, e) => s + app.getEffectivePrice(e.product) * e.quantity);
    final wallet = app.user?.walletBalance ?? 0;
    final discount = _useWallet ? min(wallet, (subtotal * 0.15).round()) : 0;
    final taxable = max(0, subtotal - discount);
    final gst = (taxable * 0.18).round();
    final delivery = subtotal >= 2000 ? 0 : 149;
    final grandTotal = taxable + gst + delivery;

    return Scaffold(
      appBar: AppBar(
        title: Text(isDealer ? 'Wholesale Bulk Cart' : 'Cart & Checkout', style: const TextStyle(fontWeight: FontWeight.w900)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          ...app.cart.map((entry) {
            final unitPrice = app.getEffectivePrice(entry.product);
            return Card(
              elevation: 0,
              margin: const EdgeInsets.only(bottom: 10),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: BorderSide(color: Theme.of(context).dividerColor),
              ),
              child: Padding(
                padding: const EdgeInsets.all(10),
                child: Row(
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(10),
                      child: Image.asset(entry.product.assetPath, width: 68, height: 68, fit: BoxFit.cover),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(entry.product.name, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                          Text('₹${_fmt.format(unitPrice)} / unit', style: TextStyle(color: accent, fontWeight: FontWeight.w700, fontSize: 12)),
                          Row(
                            children: [
                              IconButton(
                                iconSize: 18,
                                onPressed: () => app.updateCartQty(entry.product.id, entry.quantity - (isDealer ? 5 : 1)),
                                icon: const Icon(Icons.remove_circle_outline),
                              ),
                              Text('${entry.quantity}', style: const TextStyle(fontWeight: FontWeight.w900)),
                              IconButton(
                                iconSize: 18,
                                onPressed: () => app.updateCartQty(entry.product.id, entry.quantity + (isDealer ? 5 : 1)),
                                icon: const Icon(Icons.add_circle_outline),
                              ),
                              const Spacer(),
                              IconButton(
                                onPressed: () => app.removeFromCart(entry.product.id),
                                icon: const Icon(Icons.delete_outline, color: Colors.red),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            );
          }),
          Card(
            elevation: 0,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: BorderSide(color: Theme.of(context).dividerColor),
            ),
            child: ListTile(
              leading: Icon(Icons.location_on, color: accent),
              title: const Text('Delivery Location (OpenStreetMap)', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
              subtitle: Text('${addr.fullAddress}\n${addr.city}, ${addr.state} - ${addr.pincode}', style: const TextStyle(fontSize: 12)),
              trailing: TextButton(
                onPressed: () async {
                  final picked = await Navigator.push<DeliveryAddress>(
                    context,
                    MaterialPageRoute(builder: (_) => OsmAddressPickerScreen(initialAddress: addr)),
                  );
                  if (picked != null) setState(() => _customAddress = picked);
                },
                child: const Text('Change'),
              ),
            ),
          ),
          if (wallet > 0)
            Card(
              elevation: 0,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: BorderSide(color: Theme.of(context).dividerColor),
              ),
              child: SwitchListTile(
                title: Text('Apply Referral Wallet (₹${_fmt.format(wallet)})', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                subtitle: const Text('Save up to 15% on subtotal', style: TextStyle(fontSize: 11)),
                value: _useWallet,
                onChanged: (v) => setState(() => _useWallet = v),
              ),
            ),
          Card(
            elevation: 0,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: BorderSide(color: Theme.of(context).dividerColor),
            ),
            child: Column(
              children: [
                RadioListTile<String>(
                  value: 'Razorpay',
                  groupValue: _paymentMethod,
                  onChanged: (v) => setState(() => _paymentMethod = v!),
                  title: const Text('Razorpay Online (Test Mode UPI/Card)', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                  subtitle: const Text('Instant receipt & verified payment ID', style: TextStyle(fontSize: 11)),
                ),
                RadioListTile<String>(
                  value: 'COD',
                  groupValue: _paymentMethod,
                  onChanged: (v) => setState(() => _paymentMethod = v!),
                  title: const Text('Cash / Cheque on Delivery', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                ),
              ],
            ),
          ),
          const SizedBox(height: 8),
          Card(
            elevation: 0,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: BorderSide(color: Theme.of(context).dividerColor),
            ),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                children: [
                  _row('Subtotal', '₹${_fmt.format(subtotal)}'),
                  if (discount > 0) _row('Referral Wallet Discount', '-₹${_fmt.format(discount)}', color: Colors.green),
                  _row('GST (18%)', '₹${_fmt.format(gst)}'),
                  _row('Delivery', delivery == 0 ? 'FREE' : '₹$delivery', color: Colors.green),
                  const Divider(),
                  _row('Grand Total', '₹${_fmt.format(grandTotal)}', bold: true, color: accent),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          FilledButton.icon(
            style: FilledButton.styleFrom(
              backgroundColor: accent,
              padding: const EdgeInsets.symmetric(vertical: 16),
            ),
            onPressed: _placing ? null : () => _checkout(app, grandTotal),
            icon: const Icon(Icons.verified_user),
            label: _placing
                ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                : Text(
                    _paymentMethod == 'Razorpay'
                        ? 'Pay ₹${_fmt.format(grandTotal)} via Razorpay'
                        : 'Place Order (₹${_fmt.format(grandTotal)})',
                    style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 15),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _row(String k, String v, {bool bold = false, Color? color}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(k, style: TextStyle(fontWeight: bold ? FontWeight.w900 : FontWeight.w500, fontSize: bold ? 15 : 13)),
          Text(v, style: TextStyle(fontWeight: bold ? FontWeight.w900 : FontWeight.w700, fontSize: bold ? 17 : 13, color: color)),
        ],
      ),
    );
  }
}
