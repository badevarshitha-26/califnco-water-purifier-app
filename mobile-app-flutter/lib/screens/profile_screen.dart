import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import 'package:share_plus/share_plus.dart';
import '../providers/app_provider.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final u = app.user;
    if (u == null) return const SizedBox();
    final fmt = NumberFormat('#,##,###', 'en_IN');
    final isDealer = app.isApprovedDealer;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile & Alerts', style: TextStyle(fontWeight: FontWeight.w900)),
        actions: [
          TextButton(
            onPressed: app.logout,
            child: const Text('Sign Out', style: TextStyle(color: Colors.red, fontWeight: FontWeight.w800)),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          Card(
            elevation: 0,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(18),
              side: BorderSide(color: Theme.of(context).dividerColor),
            ),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 28,
                    backgroundColor: isDealer ? Colors.deepPurple : Theme.of(context).colorScheme.primary,
                    child: Text(
                      u.name.length >= 2 ? u.name.substring(0, 2).toUpperCase() : 'CL',
                      style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 18),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(u.name, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w900)),
                        Text(u.email, style: TextStyle(fontSize: 12, color: Theme.of(context).hintColor)),
                        Text(u.phone, style: TextStyle(fontSize: 12, color: Theme.of(context).hintColor)),
                        if (u.role == 'dealer')
                          Padding(
                            padding: const EdgeInsets.only(top: 4),
                            child: Text(
                              '${u.businessName ?? ""} · GSTIN ${u.gstin ?? ""} (${(u.dealerStatus ?? "pending").toUpperCase()})',
                              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: Colors.deepPurple),
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(18),
              gradient: LinearGradient(
                colors: isDealer
                    ? const [Color(0xFF5B21B6), Color(0xFF7C3AED)]
                    : const [Color(0xFF0B82F5), Color(0xFF06B6D4)],
              ),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('REFER & EARN ₹500', style: TextStyle(color: Colors.white70, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1)),
                      const SizedBox(height: 2),
                      Text(u.referralCode, style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w900)),
                      Text('Wallet Balance: ₹${fmt.format(u.walletBalance)}', style: const TextStyle(color: Colors.white, fontSize: 12)),
                    ],
                  ),
                ),
                FilledButton.icon(
                  style: FilledButton.styleFrom(backgroundColor: Colors.white, foregroundColor: const Color(0xFF0B82F5)),
                  onPressed: () {
                    Share.share(
                      'Get pure copper & alkaline water with Califnco! Use my referral code ${u.referralCode} for ₹500 instant wallet credit on your first RO purifier order.',
                    );
                  },
                  icon: const Icon(Icons.share, size: 16),
                  label: const Text('Share', style: TextStyle(fontWeight: FontWeight.w800)),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          Card(
            elevation: 0,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: BorderSide(color: Theme.of(context).dividerColor),
            ),
            child: SwitchListTile(
              secondary: Icon(app.darkMode ? Icons.dark_mode : Icons.light_mode),
              title: const Text('Dark Mode', style: TextStyle(fontWeight: FontWeight.w800)),
              subtitle: const Text('Switch between light & dark theme', style: TextStyle(fontSize: 11)),
              value: app.darkMode,
              onChanged: (_) => app.toggleDarkMode(),
            ),
          ),
          const SizedBox(height: 12),
          Card(
            elevation: 0,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: BorderSide(color: Theme.of(context).dividerColor),
            ),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Quick Switch Role (Live Firebase Accounts)', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => app.quickLoginDemo('customer@califnco.com', 'Customer@123'),
                          child: const Text('Customer', style: TextStyle(fontSize: 11)),
                        ),
                      ),
                      const SizedBox(width: 6),
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => app.quickLoginDemo('dealer@califnco.com', 'Dealer@123'),
                          child: const Text('Dealer B2B', style: TextStyle(fontSize: 11)),
                        ),
                      ),
                      const SizedBox(width: 6),
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => app.quickLoginDemo('pendingdealer@califnco.com', 'Dealer@123'),
                          child: const Text('Pending', style: TextStyle(fontSize: 11)),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Notifications (${app.notifications.length})', style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 15)),
              TextButton(onPressed: app.markAllRead, child: const Text('Mark all read')),
            ],
          ),
          if (app.notifications.isEmpty)
            Padding(
              padding: const EdgeInsets.all(16),
              child: Text('No notifications yet. Order & Service updates appear live here.', style: TextStyle(color: Theme.of(context).hintColor, fontSize: 12)),
            ),
          ...app.notifications.map(
            (n) => Card(
              elevation: 0,
              margin: const EdgeInsets.only(bottom: 8),
              color: n.read ? null : Theme.of(context).colorScheme.primaryContainer.withOpacity(0.35),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(14),
                side: BorderSide(color: Theme.of(context).dividerColor),
              ),
              child: ListTile(
                title: Text(n.title, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                subtitle: Text(n.body, style: const TextStyle(fontSize: 12)),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
