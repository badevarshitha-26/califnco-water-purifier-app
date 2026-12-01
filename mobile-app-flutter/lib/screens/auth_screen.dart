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
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              const SizedBox(height: 12),
              Container(
                width: 68,
                height: 68,
                decoration: BoxDecoration(
                  gradient: const LinearGradient(colors: [Color(0xFF0B82F5), Color(0xFF06B6D4)]),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [BoxShadow(color: const Color(0xFF0B82F5).withOpacity(0.35), blurRadius: 18)],
                ),
                child: const Icon(Icons.water_drop, color: Colors.white, size: 36),
              ),
              const SizedBox(height: 12),
              const Text('Califnco Aqua', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900)),
              Text(
                'Pure Water Purifiers · Wholesale B2B & Service Care',
                style: TextStyle(fontSize: 12, color: Theme.of(context).hintColor),
              ),
              const SizedBox(height: 20),
              Card(
                elevation: 0,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(22),
                  side: BorderSide(color: Theme.of(context).dividerColor),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(18),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      SegmentedButton<bool>(
                        segments: const [
                          ButtonSegment(value: false, label: Text('Sign In')),
                          ButtonSegment(value: true, label: Text('Create Account')),
                        ],
                        selected: {_isSignup},
                        onSelectionChanged: (s) => setState(() => _isSignup = s.first),
                      ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Expanded(
                            child: ChoiceChip(
                              label: const Text('Customer'),
                              avatar: const Icon(Icons.person, size: 16),
                              selected: _role == 'customer',
                              onSelected: (_) => setState(() => _role = 'customer'),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: ChoiceChip(
                              label: const Text('Dealer (B2B)'),
                              avatar: const Icon(Icons.business, size: 16),
                              selected: _role == 'dealer',
                              onSelected: (_) => setState(() => _role = 'dealer'),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      if (_isSignup) ...[
                        TextField(
                          controller: _nameCtrl,
                          decoration: const InputDecoration(labelText: 'Full Name', border: OutlineInputBorder()),
                        ),
                        const SizedBox(height: 10),
                        TextField(
                          controller: _phoneCtrl,
                          keyboardType: TextInputType.phone,
                          decoration: const InputDecoration(labelText: 'Mobile Number (+91)', border: OutlineInputBorder()),
                        ),
                        const SizedBox(height: 10),
                        if (isDealer) ...[
                          TextField(
                            controller: _bizCtrl,
                            decoration: const InputDecoration(labelText: 'Business / Agency Name', border: OutlineInputBorder()),
                          ),
                          const SizedBox(height: 10),
                          TextField(
                            controller: _gstCtrl,
                            decoration: const InputDecoration(labelText: 'GSTIN (e.g. 36AABCA8942K1Z5)', border: OutlineInputBorder()),
                          ),
                          const SizedBox(height: 10),
                          TextField(
                            controller: _cityCtrl,
                            decoration: const InputDecoration(labelText: 'City', border: OutlineInputBorder()),
                          ),
                        ] else
                          TextField(
                            controller: _refCtrl,
                            decoration: const InputDecoration(labelText: 'Referral Code (Optional — Get ₹500)', border: OutlineInputBorder()),
                          ),
                        const SizedBox(height: 10),
                      ],
                      TextField(
                        controller: _emailCtrl,
                        keyboardType: TextInputType.emailAddress,
                        decoration: const InputDecoration(labelText: 'Email Address', border: OutlineInputBorder()),
                      ),
                      const SizedBox(height: 10),
                      TextField(
                        controller: _passCtrl,
                        obscureText: true,
                        decoration: const InputDecoration(labelText: 'Password', border: OutlineInputBorder()),
                      ),
                      const SizedBox(height: 14),
                      FilledButton(
                        onPressed: _busy ? null : _submit,
                        style: FilledButton.styleFrom(
                          padding: const EdgeInsets.symmetric(vertical: 15),
                          backgroundColor: isDealer ? Colors.deepPurple : cs.primary,
                        ),
                        child: _busy
                            ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                            : Text(
                                _isSignup
                                    ? 'Register ${isDealer ? "Dealer Account" : "Customer"}'
                                    : 'Sign In to Live Firebase',
                                style: const TextStyle(fontWeight: FontWeight.w800),
                              ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Card(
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
                      const Text('One-Tap Live Firebase Demo Accounts', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton(
                              onPressed: _busy ? null : () => _quickDemo('customer@califnco.com', 'Customer@123'),
                              child: const Text('Customer', style: TextStyle(fontSize: 12)),
                            ),
                          ),
                          const SizedBox(width: 6),
                          Expanded(
                            child: OutlinedButton(
                              onPressed: _busy ? null : () => _quickDemo('dealer@califnco.com', 'Dealer@123'),
                              child: const Text('Dealer B2B', style: TextStyle(fontSize: 12)),
                            ),
                          ),
                          const SizedBox(width: 6),
                          Expanded(
                            child: OutlinedButton(
                              onPressed: _busy ? null : () => _quickDemo('pendingdealer@califnco.com', 'Dealer@123'),
                              child: const Text('Pending', style: TextStyle(fontSize: 12)),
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
    );
  }
}
