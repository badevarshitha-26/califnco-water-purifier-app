import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../models/models.dart';
import '../providers/app_provider.dart';
import 'product_detail_screen.dart';

class CatalogScreen extends StatefulWidget {
  final VoidCallback onOpenProfile;
  final VoidCallback onOpenCart;
  const CatalogScreen({
    super.key,
    required this.onOpenProfile,
    required this.onOpenCart,
  });

  @override
  State<CatalogScreen> createState() => _CatalogScreenState();
}

class _CatalogScreenState extends State<CatalogScreen> {
  static const _categories = [
    ('All', Icons.grid_view_rounded),
    ('Purifiers', Icons.water_drop_rounded),
    ('Dispensers', Icons.kitchen_rounded),
    ('Pumps', Icons.settings_input_component_rounded),
    ('Filters', Icons.filter_alt_rounded),
    ('Spares', Icons.handyman_rounded),
  ];

  String _selectedCat = 'All';
  String _search = '';
  String _sortBy = 'featured';
  final _fmt = NumberFormat('#,##,###', 'en_IN');

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final isDealer = app.isApprovedDealer;
    final accent = isDealer ? const Color(0xFF6D28D9) : Theme.of(context).colorScheme.primary;
    final screenW = MediaQuery.of(context).size.width;
    final cols = screenW >= 1000 ? 4 : (screenW >= 680 ? 3 : 2);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    List<Product> list = app.products.where((p) {
      if (_selectedCat != 'All' && p.category != _selectedCat) return false;
      if (_search.trim().isNotEmpty) {
        final q = _search.toLowerCase();
        return p.name.toLowerCase().contains(q) ||
            p.subCategory.toLowerCase().contains(q) ||
            p.sku.toLowerCase().contains(q);
      }
      return true;
    }).toList();

    if (_sortBy == 'price_asc') {
      list.sort((a, b) => app.getEffectivePrice(a).compareTo(app.getEffectivePrice(b)));
    } else if (_sortBy == 'price_desc') {
      list.sort((a, b) => app.getEffectivePrice(b).compareTo(app.getEffectivePrice(a)));
    } else if (_sortBy == 'rating') {
      list.sort((a, b) => b.rating.compareTo(a.rating));
    }

    return Scaffold(
      appBar: AppBar(
        toolbarHeight: 64,
        title: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: isDealer
                      ? const [Color(0xFF5B21B6), Color(0xFF8B5CF6)]
                      : const [Color(0xFF0A7AFF), Color(0xFF06B6D4)],
                ),
                borderRadius: BorderRadius.circular(11),
              ),
              child: const Icon(Icons.water_drop_rounded, color: Colors.white, size: 22),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Text('Califnco Aqua', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w900, letterSpacing: -0.3)),
                      if (isDealer) ...[
                        const SizedBox(width: 6),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                          decoration: BoxDecoration(color: const Color(0xFF6D28D9), borderRadius: BorderRadius.circular(6)),
                          child: const Text('DEALER B2B', style: TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.w900)),
                        ),
                      ],
                    ],
                  ),
                  Row(
                    children: [
                      Icon(Icons.location_on, size: 12, color: accent),
                      const SizedBox(width: 3),
                      Expanded(
                        child: Text(
                          '${app.user?.address?.city ?? app.user?.city ?? "Hyderabad"} · ${app.products.length} Certified Products',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(fontSize: 11, color: Theme.of(context).hintColor),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            onPressed: widget.onOpenProfile,
            icon: Badge(
              isLabelVisible: app.unreadNotifications > 0,
              label: Text('${app.unreadNotifications}'),
              child: const Icon(Icons.notifications_none_rounded),
            ),
          ),
          const SizedBox(width: 4),
        ],
      ),
      body: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
              child: Column(
                children: [
                  if (app.user?.role == 'dealer' && !isDealer)
                    Container(
                      margin: const EdgeInsets.only(bottom: 12),
                      padding: const EdgeInsets.all(13),
                      decoration: BoxDecoration(
                        color: Colors.amber.withValues(alpha: 0.14),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: Colors.amber.shade600),
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.hourglass_top_rounded, color: Colors.amber.shade800),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              'Dealer status: ${(app.user?.dealerStatus ?? "pending").toUpperCase()}. Wholesale pricing & bulk MOQ unlock automatically once Admin approves GSTIN ${app.user?.gstin ?? ""}.',
                              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                            ),
                          ),
                        ],
                      ),
                    ),
                  // Flagship Hero Banner with Product Preview
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(22),
                      gradient: LinearGradient(
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                        colors: isDealer
                            ? const [Color(0xFF4C1D95), Color(0xFF6D28D9), Color(0xFF9333EA)]
                            : const [Color(0xFF023E8A), Color(0xFF0A7AFF), Color(0xFF06B6D4)],
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: accent.withValues(alpha: 0.25),
                          blurRadius: 18,
                          offset: const Offset(0, 8),
                        ),
                      ],
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: Colors.white.withValues(alpha: 0.2),
                                  borderRadius: BorderRadius.circular(999),
                                ),
                                child: Text(
                                  isDealer ? 'AUTHORIZED B2B PARTNER' : 'COPPER + ALKALINE SERIES',
                                  style: const TextStyle(color: Colors.white, fontSize: 9.5, fontWeight: FontWeight.w800, letterSpacing: 0.8),
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                isDealer
                                    ? 'Wholesale Pricing Active\nSave up to 42%'
                                    : 'Pure Alkaline Water\nFor Every Indian Home',
                                style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w900, height: 1.2),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                isDealer
                                    ? '${app.user?.businessName ?? ""} · GSTIN ${app.user?.gstin ?? ""}'
                                    : 'Free Installation · 56+ Genuine SKUs · 1-Yr Warranty',
                                style: const TextStyle(color: Colors.white70, fontSize: 11),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 12),
                        ClipRRect(
                          borderRadius: BorderRadius.circular(16),
                          child: Image.asset(
                            'assets/products/purifier-copper-black.jpg',
                            width: 96,
                            height: 96,
                            fit: BoxFit.cover,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 12),
                  // Trust Badges Strip
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      _trustPill(Icons.verified_rounded, '100% Genuine', accent),
                      _trustPill(Icons.local_shipping_rounded, 'Free Delivery', accent),
                      _trustPill(Icons.handyman_rounded, 'RO Service', accent),
                    ],
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    onChanged: (v) => setState(() => _search = v),
                    decoration: InputDecoration(
                      prefixIcon: const Icon(Icons.search_rounded),
                      hintText: 'Search purifiers, dispensers, pumps, membranes...',
                      suffixIcon: _search.isNotEmpty
                          ? IconButton(
                              onPressed: () => setState(() => _search = ''),
                              icon: const Icon(Icons.close, size: 18),
                            )
                          : null,
                    ),
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    height: 40,
                    child: ListView.separated(
                      scrollDirection: Axis.horizontal,
                      itemCount: _categories.length,
                      separatorBuilder: (_, __) => const SizedBox(width: 8),
                      itemBuilder: (_, i) {
                        final (cat, icon) = _categories[i];
                        final active = _selectedCat == cat;
                        return InkWell(
                          borderRadius: BorderRadius.circular(999),
                          onTap: () => setState(() => _selectedCat = cat),
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 200),
                            padding: const EdgeInsets.symmetric(horizontal: 14),
                            decoration: BoxDecoration(
                              color: active
                                  ? accent
                                  : (isDark ? const Color(0xFF131C2E) : Colors.white),
                              borderRadius: BorderRadius.circular(999),
                              border: Border.all(
                                color: active
                                    ? accent
                                    : (isDark ? const Color(0xFF23324D) : const Color(0xFFE2E8F0)),
                              ),
                            ),
                            child: Row(
                              children: [
                                Icon(icon, size: 15, color: active ? Colors.white : accent),
                                const SizedBox(width: 6),
                                Text(
                                  cat,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w700,
                                    color: active ? Colors.white : null,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '${list.length} Products',
                        style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800, color: Theme.of(context).hintColor),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF131C2E) : Colors.white,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: Theme.of(context).dividerColor.withValues(alpha: 0.4)),
                        ),
                        child: DropdownButton<String>(
                          value: _sortBy,
                          isDense: true,
                          underline: const SizedBox(),
                          style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: accent),
                          items: const [
                            DropdownMenuItem(value: 'featured', child: Text('Sort: Featured')),
                            DropdownMenuItem(value: 'price_asc', child: Text('Price: Low → High')),
                            DropdownMenuItem(value: 'price_desc', child: Text('Price: High → Low')),
                            DropdownMenuItem(value: 'rating', child: Text('Top Rated')),
                          ],
                          onChanged: (v) => setState(() => _sortBy = v ?? 'featured'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 28),
            sliver: SliverGrid(
              gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: cols,
                mainAxisSpacing: 14,
                crossAxisSpacing: 14,
                childAspectRatio: 0.62,
              ),
              delegate: SliverChildBuilderDelegate(
                (ctx, index) {
                  final p = list[index];
                  final price = app.getEffectivePrice(p);
                  final compare = isDealer ? p.retailPrice : p.mrp;
                  final pct = compare > 0 ? (((compare - price) / compare) * 100).round() : 0;
                  final fav = app.wishlist.contains(p.id);

                  return InkWell(
                    borderRadius: BorderRadius.circular(18),
                    onTap: () => Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (_) => ProductDetailScreen(
                          product: p,
                          onGoToCart: widget.onOpenCart,
                        ),
                      ),
                    ),
                    child: Container(
                      decoration: BoxDecoration(
                        color: isDark ? const Color(0xFF131C2E) : Colors.white,
                        borderRadius: BorderRadius.circular(18),
                        border: Border.all(
                          color: isDark ? const Color(0xFF1F2D45) : const Color(0xFFE6EDF5),
                        ),
                        boxShadow: isDark
                            ? null
                            : const [
                                BoxShadow(
                                  color: Color(0x0A0F172A),
                                  blurRadius: 14,
                                  offset: Offset(0, 6),
                                ),
                              ],
                      ),
                      clipBehavior: Clip.antiAlias,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            child: Stack(
                              fit: StackFit.expand,
                              children: [
                                Container(
                                  color: const Color(0xFFF6F8FA),
                                  child: Hero(
                                    tag: '${p.id}_${p.assetPath}',
                                    child: Image.asset(p.assetPath, fit: BoxFit.cover),
                                  ),
                                ),
                                Positioned(
                                  top: 8,
                                  left: 8,
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                                    decoration: BoxDecoration(
                                      color: isDealer ? const Color(0xFF6D28D9) : const Color(0xFF059669),
                                      borderRadius: BorderRadius.circular(7),
                                    ),
                                    child: Text(
                                      isDealer ? 'B2B -$pct%' : '$pct% OFF',
                                      style: const TextStyle(color: Colors.white, fontSize: 9.5, fontWeight: FontWeight.w900),
                                    ),
                                  ),
                                ),
                                Positioned(
                                  top: 6,
                                  right: 6,
                                  child: Material(
                                    color: Colors.white.withValues(alpha: 0.92),
                                    shape: const CircleBorder(),
                                    elevation: 1,
                                    child: InkWell(
                                      customBorder: const CircleBorder(),
                                      onTap: () => app.toggleWishlist(p.id),
                                      child: Padding(
                                        padding: const EdgeInsets.all(6),
                                        child: Icon(
                                          fav ? Icons.favorite_rounded : Icons.favorite_border_rounded,
                                          size: 16,
                                          color: fav ? Colors.red : Colors.blueGrey,
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                                Positioned(
                                  bottom: 8,
                                  left: 8,
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: Colors.black.withValues(alpha: 0.68),
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: Row(
                                      children: [
                                        const Icon(Icons.star_rounded, size: 12, color: Colors.amber),
                                        const SizedBox(width: 2),
                                        Text(
                                          p.rating.toStringAsFixed(1),
                                          style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w800),
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Padding(
                            padding: const EdgeInsets.fromLTRB(11, 10, 11, 10),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  p.subCategory,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: accent),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  p.name,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800, height: 1.25),
                                ),
                                const SizedBox(height: 6),
                                Row(
                                  crossAxisAlignment: CrossAxisAlignment.baseline,
                                  textBaseline: TextBaseline.alphabetic,
                                  children: [
                                    Text(
                                      '₹${_fmt.format(price)}',
                                      style: TextStyle(
                                        fontSize: 15,
                                        fontWeight: FontWeight.w900,
                                        color: isDealer ? const Color(0xFF6D28D9) : null,
                                      ),
                                    ),
                                    const SizedBox(width: 5),
                                    Flexible(
                                      child: Text(
                                        '₹${_fmt.format(compare)}',
                                        overflow: TextOverflow.ellipsis,
                                        style: TextStyle(
                                          fontSize: 10.5,
                                          decoration: TextDecoration.lineThrough,
                                          color: Theme.of(context).hintColor,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                SizedBox(
                                  width: double.infinity,
                                  height: 32,
                                  child: FilledButton.tonal(
                                    style: FilledButton.styleFrom(
                                      padding: EdgeInsets.zero,
                                      backgroundColor: accent.withValues(alpha: 0.12),
                                      foregroundColor: accent,
                                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                    ),
                                    onPressed: () {
                                      app.addToCart(p);
                                      ScaffoldMessenger.of(context).showSnackBar(
                                        SnackBar(
                                          duration: const Duration(seconds: 1),
                                          behavior: SnackBarBehavior.floating,
                                          content: Text('Added ${isDealer ? "${p.moq} × " : ""}${p.name}'),
                                        ),
                                      );
                                    },
                                    child: Text(
                                      isDealer ? 'Add MOQ (${p.moq})' : '+ Add to Cart',
                                      style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w800),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
                childCount: list.length,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _trustPill(IconData icon, String text, Color accent) {
    return Expanded(
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 3),
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
        decoration: BoxDecoration(
          color: Theme.of(context).cardColor,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: Theme.of(context).dividerColor.withValues(alpha: 0.45)),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 14, color: accent),
            const SizedBox(width: 4),
            Flexible(
              child: Text(
                text,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
