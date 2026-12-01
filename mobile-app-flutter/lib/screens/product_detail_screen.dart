import 'dart:math';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../models/models.dart';
import '../providers/app_provider.dart';
import '../widgets/image_lightbox.dart';

class ProductDetailScreen extends StatefulWidget {
  final Product product;
  const ProductDetailScreen({super.key, required this.product});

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
    final accent = isDealer ? Colors.deepPurple : Theme.of(context).colorScheme.primary;
    final fav = app.wishlist.contains(p.id);

    return Scaffold(
      appBar: AppBar(
        title: Text(p.sku, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
        actions: [
          IconButton(
            onPressed: () => app.toggleWishlist(p.id),
            icon: Icon(fav ? Icons.favorite : Icons.favorite_border, color: fav ? Colors.red : null),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.only(bottom: 100),
        children: [
          GestureDetector(
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) => ImageLightboxScreen(assetPath: p.assetPath, title: p.name),
              ),
            ),
            child: AspectRatio(
              aspectRatio: 1,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Hero(
                    tag: p.assetPath,
                    child: Image.asset(p.assetPath, fit: BoxFit.cover),
                  ),
                  Positioned(
                    bottom: 14,
                    right: 14,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(
                        color: Colors.black.withOpacity(0.7),
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: const Row(
                        children: [
                          Icon(Icons.zoom_in, color: Colors.white, size: 15),
                          SizedBox(width: 5),
                          Text('Tap to Zoom', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w700)),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('${p.category.toUpperCase()} · ${p.subCategory}', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: accent)),
                    Row(
                      children: [
                        const Icon(Icons.star, size: 15, color: Colors.amber),
                        const SizedBox(width: 4),
                        Text('${p.rating.toStringAsFixed(1)} (${p.reviewCount})', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(p.name, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900)),
                const SizedBox(height: 6),
                Text(p.shortDescription, style: TextStyle(fontSize: 13, color: Theme.of(context).hintColor)),
                const SizedBox(height: 14),
                Card(
                  elevation: 0,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(18),
                    side: BorderSide(color: Theme.of(context).dividerColor),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (isDealer)
                          Container(
                            margin: const EdgeInsets.only(bottom: 8),
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(color: Colors.deepPurple, borderRadius: BorderRadius.circular(6)),
                            child: Text(
                              'WHOLESALE DEALER RATE · MOQ ${p.moq} UNITS',
                              style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w900),
                            ),
                          ),
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.baseline,
                          textBaseline: TextBaseline.alphabetic,
                          children: [
                            Text('₹${_fmt.format(price)}', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: accent)),
                            const SizedBox(width: 10),
                            Text('₹${_fmt.format(compare)}', style: TextStyle(fontSize: 15, decoration: TextDecoration.lineThrough, color: Theme.of(context).hintColor)),
                            const SizedBox(width: 8),
                            Text('Save $pct%', style: const TextStyle(color: Colors.green, fontWeight: FontWeight.w800, fontSize: 13)),
                          ],
                        ),
                        const SizedBox(height: 4),
                        Text('In Stock (${p.stock} units) · ${p.warranty}', style: TextStyle(fontSize: 11, color: Theme.of(context).hintColor)),
                        const SizedBox(height: 14),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(isDealer ? 'Bulk Order Quantity' : 'Quantity', style: const TextStyle(fontWeight: FontWeight.w800)),
                            Row(
                              children: [
                                IconButton.filledTonal(
                                  onPressed: () => setState(() => _qty = max(minQty, _qty - (isDealer ? 5 : 1))),
                                  icon: const Icon(Icons.remove, size: 18),
                                ),
                                Padding(
                                  padding: const EdgeInsets.symmetric(horizontal: 14),
                                  child: Text('$_qty', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900)),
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
                            children: [p.moq, 10, 25, 50].toSet().map((preset) {
                              final qVal = max(p.moq, preset);
                              return ChoiceChip(
                                label: Text('$qVal pcs'),
                                selected: _qty == qVal,
                                selectedColor: Colors.deepPurple,
                                labelStyle: TextStyle(color: _qty == qVal ? Colors.white : null, fontWeight: FontWeight.w700, fontSize: 11),
                                onSelected: (_) => setState(() => _qty = qVal),
                              );
                            }).toList(),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 14),
                const Text('Description', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
                const SizedBox(height: 6),
                Text(p.description, style: TextStyle(fontSize: 13, height: 1.5, color: Theme.of(context).hintColor)),
                const SizedBox(height: 16),
                const Text('Technical Specifications', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
                const SizedBox(height: 8),
                ...p.specs.entries.map(
                  (e) => Container(
                    padding: const EdgeInsets.symmetric(vertical: 9),
                    decoration: BoxDecoration(border: Border(bottom: BorderSide(color: Theme.of(context).dividerColor))),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(e.key, style: TextStyle(fontSize: 12, color: Theme.of(context).hintColor)),
                        Flexible(child: Text(e.value, textAlign: TextAlign.end, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700))),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
          decoration: BoxDecoration(
            color: Theme.of(context).cardColor,
            border: Border(top: BorderSide(color: Theme.of(context).dividerColor)),
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Total ($_qty unit${_qty > 1 ? "s" : ""})', style: TextStyle(fontSize: 11, color: Theme.of(context).hintColor)),
                    Text('₹${_fmt.format(price * _qty)}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
                  ],
                ),
              ),
              FilledButton.icon(
                style: FilledButton.styleFrom(
                  backgroundColor: accent,
                  padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
                ),
                onPressed: () {
                  app.addToCart(p, _qty);
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Added $_qty × ${p.name} to cart!')),
                  );
                  Navigator.pop(context);
                },
                icon: const Icon(Icons.shopping_cart_checkout),
                label: Text(isDealer ? 'Add Bulk Order' : 'Add to Cart'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
