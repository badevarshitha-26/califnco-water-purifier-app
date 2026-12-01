import 'dart:math';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../models/models.dart';
import '../providers/app_provider.dart';
import '../widgets/image_lightbox.dart';

class ProductDetailScreen extends StatefulWidget {
  final Product product;
  final VoidCallback? onGoToCart;
  const ProductDetailScreen({
    super.key,
    required this.product,
    this.onGoToCart,
  });

  @override
  State<ProductDetailScreen> createState() => _ProductDetailScreenState();
}

class _ProductDetailScreenState extends State<ProductDetailScreen> {
  late int _qty;
  final _fmt = NumberFormat('#,##,###', 'en_IN');

  @override
  void initState() {
    super.initState();
    final isDealer = context.read<AppProvider>().isApprovedDealer;
    _qty = isDealer ? widget.product.moq : 1;
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final p = widget.product;
    final isDealer = app.isApprovedDealer;
    final price = app.getEffectivePrice(p);
    final compare = isDealer ? p.retailPrice : p.mrp;
    final pct = compare > 0 ? (((compare - price) / compare) * 100).round() : 0;
    final minQty = isDealer ? p.moq : 1;
    final accent = isDealer ? const Color(0xFF6D28D9) : Theme.of(context).colorScheme.primary;
    final fav = app.wishlist.contains(p.id);
    final specEntries = p.specs.entries.toList();

    return Scaffold(
      appBar: AppBar(
        title: Text(p.sku, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
        actions: [
          IconButton(
            onPressed: () => app.toggleWishlist(p.id),
            icon: Icon(fav ? Icons.favorite_rounded : Icons.favorite_border_rounded, color: fav ? Colors.red : null),
          ),
        ],
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 680),
          child: ListView(
            padding: const EdgeInsets.only(bottom: 110),
            children: [
              GestureDetector(
                onTap: () => Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => ImageLightboxScreen(assetPath: p.assetPath, title: p.name),
                  ),
                ),
                child: AspectRatio(
                  aspectRatio: 1.15,
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      Container(
                        color: const Color(0xFFF6F8FA),
                        child: Hero(
                          tag: p.assetPath,
                          child: Image.asset(p.assetPath, fit: BoxFit.contain),
                        ),
                      ),
                      Positioned(
                        bottom: 14,
                        right: 14,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
                          decoration: BoxDecoration(
                            color: Colors.black.withValues(alpha: 0.72),
                            borderRadius: BorderRadius.circular(999),
                          ),
                          child: const Row(
                            children: [
                              Icon(Icons.zoom_in_rounded, color: Colors.white, size: 16),
                              SizedBox(width: 5),
                              Text('Pinch / Tap to Zoom', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w700)),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                          decoration: BoxDecoration(
                            color: accent.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            '${p.category.toUpperCase()} · ${p.subCategory}',
                            style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: accent),
                          ),
                        ),
                        Row(
                          children: [
                            const Icon(Icons.star_rounded, size: 17, color: Colors.amber),
                            const SizedBox(width: 3),
                            Text('${p.rating.toStringAsFixed(1)} (${p.reviewCount} reviews)', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(p.name, style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w900, height: 1.2)),
                    const SizedBox(height: 6),
                    Text(p.shortDescription, style: TextStyle(fontSize: 13.5, color: Theme.of(context).hintColor, height: 1.4)),
                    const SizedBox(height: 16),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            if (isDealer)
                              Container(
                                margin: const EdgeInsets.only(bottom: 10),
                                padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                                decoration: BoxDecoration(color: const Color(0xFF6D28D9), borderRadius: BorderRadius.circular(7)),
                                child: Text(
                                  'WHOLESALE DEALER RATE · MOQ ${p.moq} UNITS',
                                  style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w900),
                                ),
                              ),
                            Row(
                              crossAxisAlignment: CrossAxisAlignment.baseline,
                              textBaseline: TextBaseline.alphabetic,
                              children: [
                                Text('₹${_fmt.format(price)}', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900, color: accent)),
                                const SizedBox(width: 10),
                                Text('₹${_fmt.format(compare)}', style: TextStyle(fontSize: 15, decoration: TextDecoration.lineThrough, color: Theme.of(context).hintColor)),
                                const SizedBox(width: 8),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                                  decoration: BoxDecoration(color: Colors.green.withValues(alpha: 0.14), borderRadius: BorderRadius.circular(6)),
                                  child: Text('Save $pct%', style: const TextStyle(color: Colors.green, fontWeight: FontWeight.w800, fontSize: 11.5)),
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Row(
                              children: [
                                const Icon(Icons.verified_user_outlined, size: 14, color: Colors.green),
                                const SizedBox(width: 5),
                                Expanded(
                                  child: Text('In Stock (${p.stock} units) · ${p.warranty}', style: TextStyle(fontSize: 11.5, color: Theme.of(context).hintColor)),
                                ),
                              ],
                            ),
                            const Divider(height: 24),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(isDealer ? 'Bulk Order Quantity' : 'Quantity', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14)),
                                Row(
                                  children: [
                                    IconButton.filledTonal(
                                      onPressed: () => setState(() => _qty = max(minQty, _qty - (isDealer ? 5 : 1))),
                                      icon: const Icon(Icons.remove, size: 18),
                                    ),
                                    Padding(
                                      padding: const EdgeInsets.symmetric(horizontal: 16),
                                      child: Text('$_qty', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w900)),
                                    ),
                                    IconButton.filledTonal(
                                      onPressed: () => setState(() => _qty += (isDealer ? 5 : 1)),
                                      icon: const Icon(Icons.add, size: 18),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            if (isDealer) ...[
                              const SizedBox(height: 10),
                              Wrap(
                                spacing: 8,
                                children: {p.moq, 10, 25, 50}.map((preset) {
                                  final qVal = max(p.moq, preset);
                                  return ChoiceChip(
                                    label: Text('$qVal pcs'),
                                    selected: _qty == qVal,
                                    selectedColor: const Color(0xFF6D28D9),
                                    labelStyle: TextStyle(color: _qty == qVal ? Colors.white : null, fontWeight: FontWeight.w700, fontSize: 11.5),
                                    onSelected: (_) => setState(() => _qty = qVal),
                                  );
                                }).toList(),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    const Text('Product Highlights', style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 6),
                    Text(p.description, style: TextStyle(fontSize: 13.5, height: 1.55, color: Theme.of(context).hintColor)),
                    const SizedBox(height: 18),
                    const Text('Technical Specifications', style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 10),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(14),
                      child: Column(
                        children: List.generate(specEntries.length, (i) {
                          final e = specEntries[i];
                          return Container(
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
                            color: i.isEven
                                ? Theme.of(context).colorScheme.primary.withValues(alpha: 0.05)
                                : Theme.of(context).cardColor,
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(e.key, style: TextStyle(fontSize: 12.5, color: Theme.of(context).hintColor, fontWeight: FontWeight.w600)),
                                const SizedBox(width: 12),
                                Flexible(
                                  child: Text(e.value, textAlign: TextAlign.end, style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800)),
                                ),
                              ],
                            ),
                          );
                        }),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 14),
          decoration: BoxDecoration(
            color: Theme.of(context).cardColor,
            border: Border(top: BorderSide(color: Theme.of(context).dividerColor.withValues(alpha: 0.45))),
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Total ($_qty unit${_qty > 1 ? "s" : ""})', style: TextStyle(fontSize: 11, color: Theme.of(context).hintColor)),
                    Text('₹${_fmt.format(price * _qty)}', style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w900)),
                  ],
                ),
              ),
              OutlinedButton(
                style: OutlinedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
                  foregroundColor: accent,
                  side: BorderSide(color: accent, width: 1.4),
                ),
                onPressed: () {
                  app.addToCart(p, _qty);
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(behavior: SnackBarBehavior.floating, content: Text('Added $_qty × ${p.name} to cart')),
                  );
                },
                child: const Text('Add Cart', style: TextStyle(fontWeight: FontWeight.w800)),
              ),
              const SizedBox(width: 8),
              FilledButton(
                style: FilledButton.styleFrom(
                  backgroundColor: accent,
                  padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
                ),
                onPressed: () {
                  app.addToCart(p, _qty);
                  Navigator.pop(context);
                  widget.onGoToCart?.call();
                },
                child: Text(isDealer ? 'Bulk Buy' : 'Buy Now'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
