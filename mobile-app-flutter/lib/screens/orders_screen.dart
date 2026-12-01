import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../providers/app_provider.dart';

class OrdersScreen extends StatelessWidget {
  final VoidCallback onShopNow;
  const OrdersScreen({super.key, required this.onShopNow});

  static const _steps = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final fmt = NumberFormat('#,##,###', 'en_IN');

    return Scaffold(
      appBar: AppBar(
        title: Text(
          app.isApprovedDealer ? 'Dealer Bulk Orders' : 'My Orders',
          style: const TextStyle(fontWeight: FontWeight.w900),
        ),
      ),
      body: app.orders.isEmpty
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(28),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.receipt_long_outlined, size: 60, color: Theme.of(context).hintColor),
                    const SizedBox(height: 10),
                    const Text('No Orders Yet', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 6),
                    Text('Orders placed sync live to Califnco Admin Panel.', style: TextStyle(color: Theme.of(context).hintColor)),
                    const SizedBox(height: 16),
                    FilledButton(onPressed: onShopNow, child: const Text('Shop Now')),
                  ],
                ),
              ),
            )
          : ListView.separated(
              padding: const EdgeInsets.all(14),
              itemCount: app.orders.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (ctx, i) {
                final o = app.orders[i];
                final activeIdx = _steps.indexOf(o.status).clamp(0, _steps.length - 1);
                return Card(
                  elevation: 0,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(18),
                    side: BorderSide(color: Theme.of(context).dividerColor),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Row(
                              children: [
                                Text(o.orderNumber, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 15)),
                                if (o.isBulkOrder) ...[
                                  const SizedBox(width: 6),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(color: Colors.deepPurple, borderRadius: BorderRadius.circular(5)),
                                    child: const Text('BULK B2B', style: TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.w900)),
                                  ),
                                ],
                              ],
                            ),
                            Chip(
                              label: Text(o.status, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800)),
                              visualDensity: VisualDensity.compact,
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        ...o.items.map(
                          (item) => Padding(
                            padding: const EdgeInsets.only(bottom: 8),
                            child: Row(
                              children: [
                                ClipRRect(
                                  borderRadius: BorderRadius.circular(8),
                                  child: Image.asset('assets/products/${item.imageFile}', width: 42, height: 42, fit: BoxFit.cover),
                                ),
                                const SizedBox(width: 10),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(item.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
                                      Text('₹${fmt.format(item.unitPrice)} × ${item.quantity}', style: TextStyle(fontSize: 11, color: Theme.of(context).hintColor)),
                                    ],
                                  ),
                                ),
                                Text('₹${fmt.format(item.subtotal)}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                              ],
                            ),
                          ),
                        ),
                        if (o.status != 'Cancelled') ...[
                          const SizedBox(height: 6),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: List.generate(_steps.length, (idx) {
                              final done = idx <= activeIdx;
                              return Expanded(
                                child: Column(
                                  children: [
                                    Icon(
                                      done ? Icons.check_circle : Icons.radio_button_unchecked,
                                      size: 16,
                                      color: done ? Colors.green : Theme.of(context).dividerColor,
                                    ),
                                    const SizedBox(height: 3),
                                    Text(
                                      _steps[idx],
                                      style: TextStyle(fontSize: 9, fontWeight: done ? FontWeight.w800 : FontWeight.w400),
                                    ),
                                  ],
                                ),
                              );
                            }),
                          ),
                        ],
                        const Divider(height: 20),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Text(
                                '${o.paymentMethod}${o.razorpayPaymentId != null ? " · ${o.razorpayPaymentId}" : ""}\n${o.address.city} - ${o.address.pincode}',
                                style: TextStyle(fontSize: 11, color: Theme.of(context).hintColor),
                              ),
                            ),
                            Text(
                              '₹${fmt.format(o.totalAmount)}',
                              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: Theme.of(context).colorScheme.primary),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}
