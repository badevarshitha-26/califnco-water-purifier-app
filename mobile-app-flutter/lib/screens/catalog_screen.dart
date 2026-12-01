import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../models/models.dart';
import '../providers/app_provider.dart';
import 'product_detail_screen.dart';

class CatalogScreen extends StatefulWidget {
  final VoidCallback onOpenProfile;
  const CatalogScreen({super.key, required this.onOpenProfile});

  @override
  State<CatalogScreen> createState() => _CatalogScreenState();
}

class _CatalogScreenState extends State<CatalogScreen> {
  static const _categories = ['All', 'Purifiers', 'Dispensers', 'Pumps', 'Filters', 'Spares'];
  String _selectedCat = 'All';
  String _search = '';
  String _sortBy = 'featured';
  final _fmt = NumberFormat('#,##,###', 'en_IN');

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final isDealer = app.isApprovedDealer;
    final accent = isDealer ? Colors.deepPurple : Theme.of(context).colorScheme.primary;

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
        title: Row(
          children: [
            Icon(Icons.water_drop, color: accent),
            const SizedBox(width: 8),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Text('Califnco Aqua', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w900)),
                    if (isDealer) ...[
                      const SizedBox(width: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(color: Colors.deepPurple, borderRadius: BorderRadius.circular(6)),
                        child: const Text('DEALER B2B', style: TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.w900)),
                      ),
                    ],
                  ],
                ),
                Text(
                  'Hi ${app.user?.name.split(" ").first ?? ""} · ${app.products.length} Pure Water SKUs',
                  style: TextStyle(fontSize: 11, color: Theme.of(context).hintColor),
                ),
              ],
            ),
          ],
        ),
        actions: [
          Stack(
            children: [
              IconButton(
                onPressed: widget.onOpenProfile,
                icon: const Icon(Icons.notifications_outlined),
              ),
              if (app.unreadNotifications > 0)
                Positioned(
                  right: 8,
                  top: 8,
                  child: CircleAvatar(
                    radius: 8,
                    backgroundColor: Colors.red,
                    child: Text(
                      '${app.unreadNotifications}',
                      style: const TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold),
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
      body: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(14, 10, 14, 8),
              child: Column(
                children: [
                  if (app.user?.role == 'dealer' && !isDealer)
                    Container(
                      margin: const EdgeInsets.only(bottom: 10),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.amber.withOpacity(0.16),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: Colors.amber),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.hourglass_top, color: Colors.amber),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              'Dealer status: ${(app.user?.dealerStatus ?? "pending").toUpperCase()}. Once Califnco Admin approves GSTIN ${app.user?.gstin ?? ""}, wholesale pricing unlocks live!',
                              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                            ),
                          ),
                        ],
                      ),
                    ),
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 300),
                    width: double.infinity,
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(18),
                      gradient: LinearGradient(
                        colors: isDealer
                            ? const [Color(0xFF5B21B6), Color(0xFF7C3AED)]
                            : const [Color(0xFF0B82F5), Color(0xFF06B6D4)],
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          isDealer ? 'AUTHORIZED B2B WHOLESALE PORTAL' : 'CALIFNCO PURE WATER CARE',
                          style: const TextStyle(color: Colors.white70, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          isDealer
                              ? 'Wholesale Rates Active · Save up to 42%'
                              : 'Copper & Alkaline RO Purifiers from ₹9,499',
                          style: const TextStyle(color: Colors.white, fontSize: 17, fontWeight: FontWeight.w900),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          isDealer
                              ? '${app.user?.businessName ?? ""} · GSTIN ${app.user?.gstin ?? ""} · Bulk MOQ Ready'
                              : 'Free Installation · 56+ Genuine Purifiers, Pumps, Filters & Spares',
                          style: const TextStyle(color: Colors.white70, fontSize: 11),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    onChanged: (v) => setState(() => _search = v),
                    decoration: InputDecoration(
                      prefixIcon: const Icon(Icons.search),
                      hintText: 'Search purifiers, dispensers, pumps, membranes...',
                      isDense: true,
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                  ),
                  const SizedBox(height: 10),
                  SizedBox(
                    height: 38,
                    child: ListView.separated(
                      scrollDirection: Axis.horizontal,
                      itemCount: _categories.length,
                      separatorBuilder: (_, __) => const SizedBox(width: 8),
                      itemBuilder: (_, i) {
                        final cat = _categories[i];
                        final active = _selectedCat == cat;
                        return ChoiceChip(
                          label: Text(cat),
                          selected: active,
                          selectedColor: accent,
                          labelStyle: TextStyle(
                            color: active ? Colors.white : null,
                            fontWeight: FontWeight.w700,
                            fontSize: 12,
                          ),
                          onSelected: (_) => setState(() => _selectedCat = cat),
                        );
                      },
                    ),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('Showing ${list.length} items', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Theme.of(context).hintColor)),
                      DropdownButton<String>(
                        value: _sortBy,
                        underline: const SizedBox(),
                        style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: accent),
                        items: const [
                          DropdownMenuItem(value: 'featured', child: Text('Featured')),
                          DropdownMenuItem(value: 'price_asc', child: Text('Price ↑')),
                          DropdownMenuItem(value: 'price_desc', child: Text('Price ↓')),
                          DropdownMenuItem(value: 'rating', child: Text('Top Rated')),
                        ],
                        onChanged: (v) => setState(() => _sortBy = v ?? 'featured'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(14, 0, 14, 24),
            sliver: SliverGrid(
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 12,
                crossAxisSpacing: 12,
                childAspectRatio: 0.63,
              ),
              delegate: SliverChildBuilderDelegate(
                (ctx, index) {
                  final p = list[index];
                  final price = app.getEffectivePrice(p);
                  final compare = isDealer ? p.retailPrice : p.mrp;
                  final pct = compare > 0 ? (((compare - price) / compare) * 100).round() : 0;
                  final fav = app.wishlist.contains(p.id);

                  return InkWell(
                    borderRadius: BorderRadius.circular(16),
                    onTap: () => Navigator.push(
                      context,
                      MaterialPageRoute(builder: (_) => ProductDetailScreen(product: p)),
                    ),
                    child: Card(
                      margin: EdgeInsets.zero,
                      clipBehavior: Clip.antiAlias,
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                        side: BorderSide(color: Theme.of(context).dividerColor),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            child: Stack(
                              fit: StackFit.expand,
                              children: [
                                Hero(
                                  tag: '${p.id}_${p.assetPath}',
                                  child: Image.asset(p.assetPath, fit: BoxFit.cover),
                                ),
                                if (p.tag != null)
                                  Positioned(
                                    top: 8,
                                    left: 8,
                                    child: Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                                      decoration: BoxDecoration(color: accent, borderRadius: BorderRadius.circular(6)),
                                      child: Text(p.tag!, style: const TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.w800)),
                                    ),
                                  ),
                                Positioned(
                                  top: 6,
                                  right: 6,
                                  child: CircleAvatar(
                                    radius: 15,
                                    backgroundColor: Colors.white.withOpacity(0.9),
                                    child: IconButton(
                                      padding: EdgeInsets.zero,
                                      iconSize: 16,
                                      onPressed: () => app.toggleWishlist(p.id),
                                      icon: Icon(fav ? Icons.favorite : Icons.favorite_border, color: fav ? Colors.red : Colors.blueGrey),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Padding(
                            padding: const EdgeInsets.all(10),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(p.subCategory, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 10, color: Theme.of(context).hintColor)),
                                const SizedBox(height: 2),
                                Text(p.name, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800, height: 1.25)),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    const Icon(Icons.star, size: 13, color: Colors.amber),
                                    const SizedBox(width: 3),
                                    Text('${p.rating.toStringAsFixed(1)} (${p.reviewCount})', style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700)),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    Text('₹${_fmt.format(price)}', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: isDealer ? Colors.deepPurple : null)),
                                    const SizedBox(width: 5),
                                    Text('₹${_fmt.format(compare)}', style: TextStyle(fontSize: 10, decoration: TextDecoration.lineThrough, color: Theme.of(context).hintColor)),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    Text(
                                      isDealer ? 'MOQ ${p.moq} · -$pct%' : '$pct% OFF',
                                      style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: Colors.green),
                                    ),
                                    InkWell(
                                      onTap: () {
                                        app.addToCart(p);
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          SnackBar(
                                            duration: const Duration(seconds: 1),
                                            content: Text('Added ${p.name} to cart'),
                                          ),
                                        );
                                      },
                                      child: Container(
                                        padding: const EdgeInsets.all(5),
                                        decoration: BoxDecoration(color: accent, borderRadius: BorderRadius.circular(8)),
                                        child: const Icon(Icons.add, color: Colors.white, size: 16),
                                      ),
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
                },
                childCount: list.length,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
