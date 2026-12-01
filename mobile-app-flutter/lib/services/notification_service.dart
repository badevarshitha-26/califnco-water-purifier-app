import 'dart:convert';
import 'package:http/http.dart' as http;

class NotificationService {
  static const String _emailJsServiceId = 'service_okmuxtm';
  static const String _emailJsTemplateId = 'template_gosy4hz';
  static const String _emailJsPublicKey = 'mruFkTj0ojiT015oh';

  static Future<void> sendEmailAlert({
    required String toEmail,
    required String toName,
    required String subject,
    required String message,
  }) async {
    try {
      await http.post(
        Uri.parse('https://api.emailjs.com/api/v1.0/email/send'),
        headers: {
          'Content-Type': 'application/json',
          'origin': 'https://califnco-admin-panel.vercel.app',
        },
        body: jsonEncode({
          'service_id': _emailJsServiceId,
          'template_id': _emailJsTemplateId,
          'user_id': _emailJsPublicKey,
          'template_params': {
            'to_email': toEmail,
            'email': toEmail,
            'to_name': toName,
            'name': toName,
            'subject': subject,
            'title': subject,
            'time': DateTime.now().toLocal().toString().substring(0, 16),
            'message': message,
          },
        }),
      );
    } catch (_) {
      // Non-blocking alert
    }
  }
}
