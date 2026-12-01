import 'dart:math';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

Future<String?> showRazorpayTestCheckout(
  BuildContext context, {
  required int amountInr,
  required String description,
}) {
  final fmt = NumberFormat('#,##,###', 'en_IN');
  return showModalBottomSheet<String>(
    context: context,
    isScrollControlled: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
    ),
    builder: (ctx) {
      void complete() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        final rand = Random();
        final id =
            'pay_test_${List.generate(10, (_) => chars[rand.nextInt(chars.length)]).join()}';
        Navigator.pop(ctx, id);
      }

      return Padding(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 28),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                  decoration: BoxDecoration(
                    color: Colors.green.withOpacity(0.14),
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: const Row(
                    children: [
                      Icon(Icons.verified_user, size: 15, color: Colors.green),
                      SizedBox(width: 6),
                      Text(
                        'RAZORPAY TEST MODE',
                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: Colors.green),
                      ),
                    ],
                  ),
                ),
                const Spacer(),
                IconButton(
                  onPressed: () => Navigator.pop(ctx),
                  icon: const Icon(Icons.close),
                ),
              ],
            ),
            const SizedBox(height: 6),
            const Text('Califnco Water Purifiers', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
            Text(description, style: TextStyle(fontSize: 12, color: Theme.of(ctx).hintColor)),
            const SizedBox(height: 12),
            Text(
              '₹${fmt.format(amountInr)}',
              style: TextStyle(
                fontSize: 30,
                fontWeight: FontWeight.w900,
                color: Theme.of(ctx).colorScheme.primary,
              ),
            ),
            const SizedBox(height: 14),
            const Text('Choose Test Payment Method', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            ...[
              ('UPI — success@razorpay', Icons.account_balance_wallet_outlined),
              ('Test Visa Card •••• 1111', Icons.credit_card),
              ('NetBanking — HDFC Test Bank', Icons.account_balance),
            ].map(
              (item) => Card(
                margin: const EdgeInsets.only(bottom: 8),
                child: ListTile(
                  leading: Icon(item.$2, color: Theme.of(ctx).colorScheme.primary),
                  title: Text(item.$1, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: complete,
                ),
              ),
            ),
          ],
        ),
      );
    },
  );
}
