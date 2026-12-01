import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/models.dart';
import '../services/notification_service.dart';

class AppProvider extends ChangeNotifier {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _db = FirebaseFirestore.instance;

  UserProfile? user;
  bool loadingAuth = true;
  bool darkMode = false;

  List<Product> products = [];
  List<CartEntry> cart = [];
  Set<String> wishlist = {'clf-pur-002', 'clf-dis-001'};
  List<OrderModel> orders = [];
  List<ServiceBookingModel> services = [];
  List<AppNotificationModel> notifications = [];

  final List<StreamSubscription> _subs = [];

  bool get isApprovedDealer => user?.isApprovedDealer ?? false;
  int get cartCount => cart.fold(0, (sum, e) => sum + e.quantity);
  int get unreadNotifications => notifications.where((n) => !n.read).length;

  int getEffectivePrice(Product p) =>
      isApprovedDealer ? p.wholesalePrice : p.retailPrice;

  AppProvider() {
    _init();
  }

  Future<void> _init() async {
    final prefs = await SharedPreferences.getInstance();
    darkMode = prefs.getBool('califnco_dark_mode') ?? false;
    await _loadBundledProducts();

    _auth.authStateChanges().listen((fbUser) async {
      _cancelUserStreams();
      if (fbUser == null) {
        user = null;
        orders = [];
        services = [];
        notifications = [];
        loadingAuth = false;
        notifyListeners();
        return;
      }
      await _bindUserStreams(fbUser.uid, fbUser.email ?? '');
      loadingAuth = false;
      notifyListeners();
    });
  }

  Future<void> _loadBundledProducts() async {
    try {
      final raw = await rootBundle.loadString('assets/products.json');
      final List list = jsonDecode(raw);
      products = list
          .map((e) => Product.fromMap(Map<String, dynamic>.from(e)))
          .toList();
      notifyListeners();
    } catch (_) {}
  }

  void _cancelUserStreams() {
    for (final s in _subs) {
      s.cancel();
    }
    _subs.clear();
  }

  Future<void> _bindUserStreams(String uid, String email) async {
    final userRef = _db.collection('users').doc(uid);
    final docSnap = await userRef.get();
    if (!docSnap.exists) {
      final profile = UserProfile(
        uid: uid,
        email: email,
        name: email.split('@').first,
        phone: '+91 98480 00000',
        role: 'customer',
        referralCode: _makeRefCode(email),
        walletBalance: 500,
        createdAt: DateTime.now().toIso8601String(),
      );
      await userRef.set(profile.toMap());
      user = profile;
    } else {
      user = UserProfile.fromMap(docSnap.data()!, uid);
    }

    _subs.add(userRef.snapshots().listen((snap) {
      if (snap.exists && snap.data() != null) {
        user = UserProfile.fromMap(snap.data()!, uid);
        notifyListeners();
      }
    }));

    _subs.add(_db.collection('products').snapshots().listen((snap) {
      if (snap.docs.isNotEmpty) {
        products = snap.docs
            .map((d) => Product.fromMap(d.data(), d.id))
            .toList();
        notifyListeners();
      }
    }));

    _subs.add(_db
        .collection('orders')
        .where('userId', isEqualTo: uid)
        .snapshots()
        .listen((snap) {
      orders = snap.docs
          .map((d) => OrderModel.fromMap(d.data(), d.id))
          .toList()
        ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
      notifyListeners();
    }));

    _subs.add(_db
        .collection('service_bookings')
        .where('userId', isEqualTo: uid)
        .snapshots()
        .listen((snap) {
      services = snap.docs
          .map((d) => ServiceBookingModel.fromMap(d.data(), d.id))
          .toList()
        ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
      notifyListeners();
    }));

    _subs.add(_db
        .collection('notifications')
        .where('userId', isEqualTo: uid)
        .snapshots()
        .listen((snap) {
      notifications = snap.docs
          .map((d) => AppNotificationModel.fromMap(d.data(), d.id))
          .toList()
        ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
      notifyListeners();
    }));
  }

  String _makeRefCode(String seed) {
    final clean = seed.replaceAll(RegExp(r'[^a-zA-Z]'), '').toUpperCase();
    final prefix = clean.length >= 4 ? clean.substring(0, 4) : 'AQUA';
    return 'CLF-$prefix${10 + Random().nextInt(89)}';
  }

  Future<void> toggleDarkMode() async {
    darkMode = !darkMode;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('califnco_dark_mode', darkMode);
  }

  Future<void> login(String email, String password) async {
    await _auth.signInWithEmailAndPassword(
      email: email.trim(),
      password: password,
    );
  }

  Future<void> signup({
    required String name,
    required String email,
    required String password,
    required String phone,
    required String role,
    String? businessName,
    String? gstin,
    String? city,
    String? referredBy,
  }) async {
    final cred = await _auth.createUserWithEmailAndPassword(
      email: email.trim(),
      password: password,
    );
    final uid = cred.user!.uid;
    final profile = UserProfile(
      uid: uid,
      email: email.trim(),
      name: name.trim(),
      phone: phone.trim(),
      role: role,
      dealerStatus: role == 'dealer' ? 'pending' : null,
      businessName: role == 'dealer' ? (businessName?.trim().isNotEmpty == true ? businessName!.trim() : '$name Traders') : null,
      gstin: role == 'dealer' ? (gstin?.trim().isNotEmpty == true ? gstin!.trim() : '36AABCC1234F1Z5') : null,
      city: role == 'dealer' ? (city?.trim().isNotEmpty == true ? city!.trim() : 'Hyderabad') : null,
      referralCode: _makeRefCode(name),
      walletBalance: (referredBy?.trim().isNotEmpty == true) ? 500 : 250,
      createdAt: DateTime.now().toIso8601String(),
    );
    await _db.collection('users').doc(uid).set(profile.toMap());
    await _db.collection('notifications').add({
      'userId': uid,
      'title': role == 'dealer' ? 'Dealer Application Submitted' : 'Welcome to Califnco!',
      'body': role == 'dealer'
          ? 'Our Admin team will review your GSTIN and approve wholesale pricing shortly.'
          : 'Welcome wallet credit added! Explore 56+ pure water products.',
      'type': role == 'dealer' ? 'dealer' : 'promo',
      'read': false,
      'createdAt': DateTime.now().toIso8601String(),
    });
  }

  Future<void> quickLoginDemo(String email, String password) async {
    cart.clear();
    await _auth.signInWithEmailAndPassword(email: email, password: password);
  }

  Future<void> logout() async {
    cart.clear();
    await _auth.signOut();
  }

  void addToCart(Product p, [int? qty]) {
    final minQty = isApprovedDealer ? p.moq : 1;
    final addQty = qty ?? minQty;
    final idx = cart.indexWhere((e) => e.product.id == p.id);
    if (idx >= 0) {
      cart[idx] = CartEntry(product: p, quantity: cart[idx].quantity + addQty);
    } else {
      cart.add(CartEntry(product: p, quantity: max(addQty, minQty)));
    }
    notifyListeners();
  }

  void updateCartQty(String productId, int qty) {
    final idx = cart.indexWhere((e) => e.product.id == productId);
    if (idx < 0) return;
    final minQty = isApprovedDealer ? cart[idx].product.moq : 1;
    if (qty < minQty) {
      cart.removeAt(idx);
    } else {
      cart[idx] = CartEntry(product: cart[idx].product, quantity: qty);
    }
    notifyListeners();
  }

  void removeFromCart(String productId) {
    cart.removeWhere((e) => e.product.id == productId);
    notifyListeners();
  }

  void toggleWishlist(String productId) {
    if (wishlist.contains(productId)) {
      wishlist.remove(productId);
    } else {
      wishlist.add(productId);
    }
    notifyListeners();
  }

  Future<String> placeOrder({
    required DeliveryAddress address,
    required String paymentMethod,
    String? razorpayPaymentId,
    required bool useWalletDiscount,
  }) async {
    final u = user!;
    final items = cart.map((entry) {
      final price = getEffectivePrice(entry.product);
      return OrderItemModel(
        productId: entry.product.id,
        sku: entry.product.sku,
        name: entry.product.name,
        imageFile: entry.product.imageFile,
        unitPrice: price,
        quantity: entry.quantity,
        subtotal: price * entry.quantity,
      );
    }).toList();

    final subtotal = items.fold(0, (s, i) => s + i.subtotal);
    final discount = useWalletDiscount
        ? min(u.walletBalance, (subtotal * 0.15).round())
        : 0;
    final taxable = max(0, subtotal - discount);
    final gstAmount = (taxable * 0.18).round();
    final deliveryCharge = subtotal >= 2000 ? 0 : 149;
    final totalAmount = taxable + gstAmount + deliveryCharge;
    final now = DateTime.now().toIso8601String();
    final orderNumber = 'CLF-2026-${1000 + Random().nextInt(8999)}';

    await _db.collection('orders').add({
      'orderNumber': orderNumber,
      'userId': u.uid,
      'userName': u.name,
      'userEmail': u.email,
      'userPhone': u.phone,
      'userRole': u.role == 'dealer' ? 'dealer' : 'customer',
      if (u.businessName != null) 'businessName': u.businessName,
      'isBulkOrder': isApprovedDealer,
      'items': items.map((i) => i.toMap()).toList(),
      'subtotal': subtotal,
      'discount': discount,
      'gstAmount': gstAmount,
      'deliveryCharge': deliveryCharge,
      'totalAmount': totalAmount,
      'paymentMethod': paymentMethod,
      'paymentStatus': paymentMethod == 'Razorpay' ? 'Paid' : 'Pending',
      if (razorpayPaymentId != null) 'razorpayPaymentId': razorpayPaymentId,
      'status': 'Pending',
      'address': address.toMap(),
      'createdAt': now,
      'updatedAt': now,
    });

    await _db.collection('users').doc(u.uid).update({
      'address': address.toMap(),
      if (discount > 0) 'walletBalance': max(0, u.walletBalance - discount),
    });

    final title = 'Order $orderNumber Confirmed!';
    final body =
        'Amount ₹$totalAmount via $paymentMethod${razorpayPaymentId != null ? " ($razorpayPaymentId)" : ""}. Delivery to ${address.city}.';

    await _db.collection('notifications').add({
      'userId': u.uid,
      'title': title,
      'body': body,
      'type': 'order',
      'read': false,
      'createdAt': now,
    });

    NotificationService.sendEmailAlert(
      toEmail: u.email,
      toName: u.name,
      subject: title,
      message: body,
    );

    cart.clear();
    notifyListeners();
    return orderNumber;
  }

  Future<String> bookService({
    required String serviceType,
    required String productModel,
    required String preferredDate,
    required String preferredSlot,
    required String issueNotes,
    required DeliveryAddress address,
  }) async {
    final u = user!;
    final charges = {
      'New Installation': 0,
      'Filter Replacement': 1999,
      'RO Repair & Troubleshooting': 499,
      'Annual Maintenance Contract (AMC)': 3499,
      'TDS & Water Quality Check': 199,
    };
    final now = DateTime.now().toIso8601String();
    final ticketNumber = 'SRV-2026-${100 + Random().nextInt(899)}';

    await _db.collection('service_bookings').add({
      'ticketNumber': ticketNumber,
      'userId': u.uid,
      'userName': u.name,
      'userEmail': u.email,
      'userPhone': u.phone,
      'serviceType': serviceType,
      'productModel': productModel,
      'preferredDate': preferredDate,
      'preferredSlot': preferredSlot,
      'issueNotes': issueNotes,
      'address': address.toMap(),
      'status': 'Open',
      'estimatedCharge': charges[serviceType] ?? 0,
      'createdAt': now,
      'updatedAt': now,
    });

    final title = 'Service Ticket $ticketNumber Created';
    final body = '$serviceType scheduled on $preferredDate ($preferredSlot).';

    await _db.collection('notifications').add({
      'userId': u.uid,
      'title': title,
      'body': body,
      'type': 'service',
      'read': false,
      'createdAt': now,
    });

    NotificationService.sendEmailAlert(
      toEmail: u.email,
      toName: u.name,
      subject: title,
      message: body,
    );

    return ticketNumber;
  }

  Future<void> markAllRead() async {
    for (final n in notifications.where((x) => !x.read)) {
      await _db.collection('notifications').doc(n.id).update({'read': true});
    }
  }
}
