class DeliveryAddress {
  final String label;
  final String fullAddress;
  final String city;
  final String state;
  final String pincode;
  final double lat;
  final double lng;

  const DeliveryAddress({
    this.label = 'Home',
    required this.fullAddress,
    required this.city,
    required this.state,
    required this.pincode,
    required this.lat,
    required this.lng,
  });

  factory DeliveryAddress.fromMap(Map<String, dynamic> map) => DeliveryAddress(
        label: (map['label'] ?? 'Home').toString(),
        fullAddress: (map['fullAddress'] ?? '').toString(),
        city: (map['city'] ?? 'Hyderabad').toString(),
        state: (map['state'] ?? 'Telangana').toString(),
        pincode: (map['pincode'] ?? '500081').toString(),
        lat: (map['lat'] is num) ? (map['lat'] as num).toDouble() : 17.4483,
        lng: (map['lng'] is num) ? (map['lng'] as num).toDouble() : 78.3915,
      );

  Map<String, dynamic> toMap() => {
        'label': label,
        'fullAddress': fullAddress,
        'city': city,
        'state': state,
        'pincode': pincode,
        'lat': lat,
        'lng': lng,
      };
}

class Product {
  final String id;
  final String sku;
  final String name;
  final String category;
  final String subCategory;
  final int mrp;
  final int retailPrice;
  final int wholesalePrice;
  final int moq;
  final int stock;
  final double rating;
  final int reviewCount;
  final String imageFile;
  final String shortDescription;
  final String description;
  final Map<String, String> specs;
  final String warranty;
  final String? tag;

  const Product({
    required this.id,
    required this.sku,
    required this.name,
    required this.category,
    required this.subCategory,
    required this.mrp,
    required this.retailPrice,
    required this.wholesalePrice,
    required this.moq,
    required this.stock,
    required this.rating,
    required this.reviewCount,
    required this.imageFile,
    required this.shortDescription,
    required this.description,
    required this.specs,
    required this.warranty,
    this.tag,
  });

  String get assetPath => 'assets/products/$imageFile';

  factory Product.fromMap(Map<String, dynamic> m, [String? docId]) {
    final rawSpecs = (m['specs'] is Map) ? m['specs'] as Map : {};
    return Product(
      id: docId ?? (m['id'] ?? '').toString(),
      sku: (m['sku'] ?? '').toString(),
      name: (m['name'] ?? '').toString(),
      category: (m['category'] ?? 'Purifiers').toString(),
      subCategory: (m['subCategory'] ?? '').toString(),
      mrp: (m['mrp'] as num?)?.toInt() ?? 0,
      retailPrice: (m['retailPrice'] as num?)?.toInt() ?? 0,
      wholesalePrice: (m['wholesalePrice'] as num?)?.toInt() ?? 0,
      moq: (m['moq'] as num?)?.toInt() ?? 5,
      stock: (m['stock'] as num?)?.toInt() ?? 50,
      rating: (m['rating'] as num?)?.toDouble() ?? 4.7,
      reviewCount: (m['reviewCount'] as num?)?.toInt() ?? 100,
      imageFile: (m['imageFile'] ?? 'purifier-wall-white.jpg').toString(),
      shortDescription: (m['shortDescription'] ?? '').toString(),
      description: (m['description'] ?? '').toString(),
      specs: rawSpecs.map((k, v) => MapEntry(k.toString(), v.toString())),
      warranty: (m['warranty'] ?? '1 Year Warranty').toString(),
      tag: m['tag']?.toString(),
    );
  }
}

class UserProfile {
  final String uid;
  final String email;
  final String name;
  final String phone;
  final String role; // 'customer' | 'dealer' | 'admin'
  final String? dealerStatus; // 'pending' | 'approved' | 'rejected'
  final String? businessName;
  final String? gstin;
  final String? city;
  final DeliveryAddress? address;
  final String referralCode;
  final int walletBalance;
  final String createdAt;

  const UserProfile({
    required this.uid,
    required this.email,
    required this.name,
    required this.phone,
    required this.role,
    this.dealerStatus,
    this.businessName,
    this.gstin,
    this.city,
    this.address,
    required this.referralCode,
    required this.walletBalance,
    required this.createdAt,
  });

  bool get isApprovedDealer => role == 'dealer' && dealerStatus == 'approved';

  factory UserProfile.fromMap(Map<String, dynamic> m, String uid) =>
      UserProfile(
        uid: uid,
        email: (m['email'] ?? '').toString(),
        name: (m['name'] ?? 'Califnco User').toString(),
        phone: (m['phone'] ?? '+91 98480 00000').toString(),
        role: (m['role'] ?? 'customer').toString(),
        dealerStatus: m['dealerStatus']?.toString(),
        businessName: m['businessName']?.toString(),
        gstin: m['gstin']?.toString(),
        city: m['city']?.toString(),
        address: m['address'] is Map
            ? DeliveryAddress.fromMap(Map<String, dynamic>.from(m['address']))
            : null,
        referralCode: (m['referralCode'] ?? 'CLF-AQUA24').toString(),
        walletBalance: (m['walletBalance'] as num?)?.toInt() ?? 500,
        createdAt: (m['createdAt'] ?? DateTime.now().toIso8601String()).toString(),
      );

  Map<String, dynamic> toMap() => {
        'uid': uid,
        'email': email,
        'name': name,
        'phone': phone,
        'role': role,
        if (dealerStatus != null) 'dealerStatus': dealerStatus,
        if (businessName != null) 'businessName': businessName,
        if (gstin != null) 'gstin': gstin,
        if (city != null) 'city': city,
        if (address != null) 'address': address!.toMap(),
        'referralCode': referralCode,
        'walletBalance': walletBalance,
        'createdAt': createdAt,
      };
}

class CartEntry {
  final Product product;
  final int quantity;
  const CartEntry({required this.product, required this.quantity});
}

class OrderItemModel {
  final String productId;
  final String sku;
  final String name;
  final String imageFile;
  final int unitPrice;
  final int quantity;
  final int subtotal;

  const OrderItemModel({
    required this.productId,
    required this.sku,
    required this.name,
    required this.imageFile,
    required this.unitPrice,
    required this.quantity,
    required this.subtotal,
  });

  factory OrderItemModel.fromMap(Map<String, dynamic> m) => OrderItemModel(
        productId: (m['productId'] ?? '').toString(),
        sku: (m['sku'] ?? '').toString(),
        name: (m['name'] ?? '').toString(),
        imageFile: (m['imageFile'] ?? 'purifier-wall-white.jpg').toString(),
        unitPrice: (m['unitPrice'] as num?)?.toInt() ?? 0,
        quantity: (m['quantity'] as num?)?.toInt() ?? 1,
        subtotal: (m['subtotal'] as num?)?.toInt() ?? 0,
      );

  Map<String, dynamic> toMap() => {
        'productId': productId,
        'sku': sku,
        'name': name,
        'imageFile': imageFile,
        'imageUrl': 'https://califnco-admin-panel.vercel.app/products/$imageFile',
        'unitPrice': unitPrice,
        'quantity': quantity,
        'subtotal': subtotal,
      };
}

class OrderModel {
  final String id;
  final String orderNumber;
  final String userId;
  final String userName;
  final String userEmail;
  final String userPhone;
  final String userRole;
  final String? businessName;
  final bool isBulkOrder;
  final List<OrderItemModel> items;
  final int subtotal;
  final int discount;
  final int gstAmount;
  final int deliveryCharge;
  final int totalAmount;
  final String paymentMethod;
  final String paymentStatus;
  final String? razorpayPaymentId;
  final String status;
  final DeliveryAddress address;
  final String createdAt;

  const OrderModel({
    required this.id,
    required this.orderNumber,
    required this.userId,
    required this.userName,
    required this.userEmail,
    required this.userPhone,
    required this.userRole,
    this.businessName,
    required this.isBulkOrder,
    required this.items,
    required this.subtotal,
    required this.discount,
    required this.gstAmount,
    required this.deliveryCharge,
    required this.totalAmount,
    required this.paymentMethod,
    required this.paymentStatus,
    this.razorpayPaymentId,
    required this.status,
    required this.address,
    required this.createdAt,
  });

  factory OrderModel.fromMap(Map<String, dynamic> m, String id) => OrderModel(
        id: id,
        orderNumber: (m['orderNumber'] ?? '').toString(),
        userId: (m['userId'] ?? '').toString(),
        userName: (m['userName'] ?? '').toString(),
        userEmail: (m['userEmail'] ?? '').toString(),
        userPhone: (m['userPhone'] ?? '').toString(),
        userRole: (m['userRole'] ?? 'customer').toString(),
        businessName: m['businessName']?.toString(),
        isBulkOrder: m['isBulkOrder'] == true,
        items: (m['items'] is List)
            ? (m['items'] as List)
                .map((e) => OrderItemModel.fromMap(Map<String, dynamic>.from(e)))
                .toList()
            : [],
        subtotal: (m['subtotal'] as num?)?.toInt() ?? 0,
        discount: (m['discount'] as num?)?.toInt() ?? 0,
        gstAmount: (m['gstAmount'] as num?)?.toInt() ?? 0,
        deliveryCharge: (m['deliveryCharge'] as num?)?.toInt() ?? 0,
        totalAmount: (m['totalAmount'] as num?)?.toInt() ?? 0,
        paymentMethod: (m['paymentMethod'] ?? 'Razorpay').toString(),
        paymentStatus: (m['paymentStatus'] ?? 'Paid').toString(),
        razorpayPaymentId: m['razorpayPaymentId']?.toString(),
        status: (m['status'] ?? 'Pending').toString(),
        address: m['address'] is Map
            ? DeliveryAddress.fromMap(Map<String, dynamic>.from(m['address']))
            : const DeliveryAddress(
                fullAddress: 'Madhapur, Hyderabad',
                city: 'Hyderabad',
                state: 'Telangana',
                pincode: '500081',
                lat: 17.4483,
                lng: 78.3915,
              ),
        createdAt: (m['createdAt'] ?? DateTime.now().toIso8601String()).toString(),
      );
}

class ServiceBookingModel {
  final String id;
  final String ticketNumber;
  final String serviceType;
  final String productModel;
  final String preferredDate;
  final String preferredSlot;
  final String issueNotes;
  final DeliveryAddress address;
  final String status;
  final String? technicianName;
  final String? technicianPhone;
  final int estimatedCharge;
  final String createdAt;

  const ServiceBookingModel({
    required this.id,
    required this.ticketNumber,
    required this.serviceType,
    required this.productModel,
    required this.preferredDate,
    required this.preferredSlot,
    required this.issueNotes,
    required this.address,
    required this.status,
    this.technicianName,
    this.technicianPhone,
    required this.estimatedCharge,
    required this.createdAt,
  });

  factory ServiceBookingModel.fromMap(Map<String, dynamic> m, String id) =>
      ServiceBookingModel(
        id: id,
        ticketNumber: (m['ticketNumber'] ?? '').toString(),
        serviceType: (m['serviceType'] ?? '').toString(),
        productModel: (m['productModel'] ?? '').toString(),
        preferredDate: (m['preferredDate'] ?? '').toString(),
        preferredSlot: (m['preferredSlot'] ?? '').toString(),
        issueNotes: (m['issueNotes'] ?? '').toString(),
        address: m['address'] is Map
            ? DeliveryAddress.fromMap(Map<String, dynamic>.from(m['address']))
            : const DeliveryAddress(
                fullAddress: 'Madhapur, Hyderabad',
                city: 'Hyderabad',
                state: 'Telangana',
                pincode: '500081',
                lat: 17.4483,
                lng: 78.3915,
              ),
        status: (m['status'] ?? 'Open').toString(),
        technicianName: m['technicianName']?.toString(),
        technicianPhone: m['technicianPhone']?.toString(),
        estimatedCharge: (m['estimatedCharge'] as num?)?.toInt() ?? 0,
        createdAt: (m['createdAt'] ?? DateTime.now().toIso8601String()).toString(),
      );
}

class AppNotificationModel {
  final String id;
  final String title;
  final String body;
  final String type;
  final bool read;
  final String createdAt;

  const AppNotificationModel({
    required this.id,
    required this.title,
    required this.body,
    required this.type,
    required this.read,
    required this.createdAt,
  });

  factory AppNotificationModel.fromMap(Map<String, dynamic> m, String id) =>
      AppNotificationModel(
        id: id,
        title: (m['title'] ?? '').toString(),
        body: (m['body'] ?? '').toString(),
        type: (m['type'] ?? 'order').toString(),
        read: m['read'] == true,
        createdAt: (m['createdAt'] ?? DateTime.now().toIso8601String()).toString(),
      );
}
