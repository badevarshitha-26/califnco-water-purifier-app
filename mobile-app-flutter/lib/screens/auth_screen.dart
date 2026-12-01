import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_provider.dart';

class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key});

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  bool _isSignup = false;
  String _role = 'customer';
  bool _busy = false;
  bool _obscure = true;

  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _emailCtrl = TextEditingController(text: 'customer@califnco.com');
  final _passCtrl = TextEditingController(text: 'Customer@123');
  final _bizCtrl = TextEditingController();
  final _gstCtrl = TextEditingController();
  final _cityCtrl = TextEditingController(text: 'Hyderabad');
  final _refCtrl = TextEditingController();

  Future<void> _submit() async {
    setState(() => _busy = true);
    try {
      final app = context.read<AppProvider>();
      if (_isSignup) {
        await app.signup(
          name: _nameCtrl.text,
          email: _emailCtrl.text,
          password: _passCtrl.text,
          phone: _phoneCtrl.text,
          role: _role,
          businessName: _bizCtrl.text,
          gstin: _gstCtrl.text,
          city: _cityCtrl.text,
          referredBy: _refCtrl.text,
        );
      } else {
        await app.login(_emailCtrl.text, _passCtrl.text);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Auth error: ${e.toString().replaceAll("Exception:", "")}')),
        );
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _quickDemo(String email, String pass) async {
    setState(() => _busy = true);
    try {
      await context.read<AppProvider>().quickLoginDemo(email, pass);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('$e')));
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    final isDealer = _role == 'dealer';
    final accent = isDealer ? const Color(0xFF6D28D9) : cs.primary;

    return Scaffold(
      body: SingleChildScrollView(
        child: Column(
          children: [
            Container(
              width: double.infinity,
              padding: const EdgeInsets.fromLTRB(24, 64, 24, 38),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: isDealer
                      ? const [Color(0xFF4C1D95), Color(0xFF7C3AED)]
                      : const [Color(0xFF0353A4), Color(0xFF0A7AFF), Color(0xFF06B6D4)],
                ),
                borderRadius: const BorderRadius.vertical(bottom: Radius.circular(32)),
              ),
              child: Column(
                children: [
                  Container(
                    width: 72,
                    height: 72,
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.18),
                      borderRadius: BorderRadius.circular(22),
                      border: Border.all(color: Colors.white30, width: 1.5),
                    ),
                    child: const Icon(Icons.water_drop_rounded, color: Colors.white, size: 40),
                  ),
                  const SizedBox(height: 14),
                  const Text(
                    'Califnco Aqua',
                    style: TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w900, letterSpacing: -0.5),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Pure Water Purifiers · B2B Wholesale · RO Care',
                    style: TextStyle(color: Colors.white70, fontSize: 12.5, fontWeight: FontWeight.w500),
                  ),
                ],
              ),
            ),
            Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 460),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(18, 20, 18, 32),
                  child: Column(
                    children: [
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(20),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              SegmentedButton<bool>(
                                segments: const [
                                  ButtonSegment(value: false, label: Text('Sign In'), icon: Icon(Icons.login, size: 16)),
                                  ButtonSegment(value: true, label: Text('Register'), icon: Icon(Icons.person_add, size: 16)),
                                ],
                                selected: {_isSignup},
                                onSelectionChanged: (s) => setState(() => _isSignup = s.first),
                              ),
                              const SizedBox(height: 16),
                              Row(
                                children: [
                                  Expanded(
                                    child: _roleTile(
                                      title: 'Customer',
                                      sub: 'Retail & AMC',
                                      icon: Icons.shopping_bag_rounded,
                                      selected: _role == 'customer',
                                      color: cs.primary,
                                      onTap: () => setState(() => _role = 'customer'),
                                    ),
                                  ),
                                  const SizedBox(width: 10),
                                  Expanded(
                                    child: _roleTile(
                                      title: 'Dealer B2B',
                                      sub: 'Up to 42% Off',
                                      icon: Icons.storefront_rounded,
                                      selected: _role == 'dealer',
                                      color: const Color(0xFF6D28D9),
                                      onTap: () => setState(() => _role = 'dealer'),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 16),
                              if (_isSignup) ...[
                                TextField(
                                  controller: _nameCtrl,
                                  decoration: const InputDecoration(labelText: 'Full Name', prefixIcon: Icon(Icons.person_outline)),
                                ),
                                const SizedBox(height: 10),
                                TextField(
                                  controller: _phoneCtrl,
                                  keyboardType: TextInputType.phone,
                                  decoration: const InputDecoration(labelText: 'Mobile Number (+91)', prefixIcon: Icon(Icons.phone_outlined)),
                                ),
                                const SizedBox(height: 10),
                                if (isDealer) ...[
                                  TextField(
                                    controller: _bizCtrl,
                                    decoration: const InputDecoration(labelText: 'Business / Agency Name', prefixIcon: Icon(Icons.business_outlined)),
                                  ),
                                  const SizedBox(height: 10),
                                  TextField(
                                    controller: _gstCtrl,
                                    decoration: const InputDecoration(labelText: 'GSTIN (e.g. 36AABCA8942K1Z5)', prefixIcon: Icon(Icons.receipt_long_outlined)),
                                  ),
                                  const SizedBox(height: 10),
                                  TextField(
                                    controller: _cityCtrl,
                                    decoration: const InputDecoration(labelText: 'City', prefixIcon: Icon(Icons.location_city_outlined)),
                                  ),
                                ] else
                                  TextField(
                                    controller: _refCtrl,
                                    decoration: const InputDecoration(labelText: 'Referral Code (Get ₹500 Bonus)', prefixIcon: Icon(Icons.card_giftcard_outlined)),
                                  ),
                                const SizedBox(height: 10),
                              ],
                              TextField(
                                controller: _emailCtrl,
                                keyboardType: TextInputType.emailAddress,
                                decoration: const InputDecoration(labelText: 'Email Address', prefixIcon: Icon(Icons.email_outlined)),
                              ),
                              const SizedBox(height: 10),
                              TextField(
                                controller: _passCtrl,
                                obscureText: _obscure,
                                decoration: InputDecoration(
                                  labelText: 'Password',
                                  prefixIcon: const Icon(Icons.lock_outline),
                                  suffixIcon: IconButton(
                                    onPressed: () => setState(() => _obscure = !_obscure),
                                    icon: Icon(_obscure ? Icons.visibility_off : Icons.visibility, size: 20),
                                  ),
                                ),
                              ),
                              const SizedBox(height: 18),
                              FilledButton(
                                onPressed: _busy ? null : _submit,
                                style: FilledButton.styleFrom(
                                  padding: const EdgeInsets.symmetric(vertical: 16),
                                  backgroundColor: accent,
                                ),
                                child: _busy
                                    ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                                    : Text(_isSignup ? 'Create ${isDealer ? "Dealer" : "Customer"} Account' : 'Sign In Securely'),
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 14),
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Icon(Icons.bolt_rounded, size: 18, color: cs.primary),
                                  const SizedBox(width: 6),
                                  const Text('One-Tap Live Firebase Accounts', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                                ],
                              ),
                              const SizedBox(height: 10),
                              Row(
                                children: [
                                  Expanded(
                                    child: OutlinedButton(
                                      onPressed: _busy ? null : () => _quickDemo('customer@califnco.com', 'Customer@123'),
                                      child: const Text('Customer', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: OutlinedButton(
                                      onPressed: _busy ? null : () => _quickDemo('dealer@califnco.com', 'Dealer@123'),
                                      child: const Text('Dealer B2B', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: OutlinedButton(
                                      onPressed: _busy ? null : () => _quickDemo('pendingdealer@califnco.com', 'Dealer@123'),
                                      child: const Text('Pending', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _roleTile({
    required String title,
    required String sub,
    required IconData icon,
    required bool selected,
    required Color color,
    required VoidCallback onTap,
  }) {
    return InkWell(
      borderRadius: BorderRadius.circular(14),
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(14),
          color: selected ? color.withValues(alpha: 0.1) : Colors.transparent,
          border: Border.all(
            color: selected ? color : Theme.of(context).dividerColor,
            width: selected ? 1.8 : 1,
          ),
        ),
        child: Row(
          children: [
            Icon(icon, size: 20, color: selected ? color : Theme.of(context).hintColor),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800, color: selected ? color : null)),
                  Text(sub, style: TextStyle(fontSize: 10, color: Theme.of(context).hintColor)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
