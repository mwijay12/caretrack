import 'dart:io';
import 'package:http/http.dart' as http;
import 'dart:convert';

/// Upload images to Cloudinary.
/// Configure your Cloudinary cloud name and upload preset in Cloudinary dashboard.
class CloudinaryService {
  static const String _cloudName = 'REPLACE_WITH_YOUR_CLOUD_NAME';
  static const String _uploadPreset = 'REPLACE_WITH_YOUR_UPLOAD_PRESET';

  static String get uploadUrl =>
      'https://api.cloudinary.com/v1_1/$_cloudName/image/upload';

  /// Upload an image file and returns the secure URL.
  static Future<String?> uploadImage(File imageFile) async {
    try {
      final request = http.MultipartRequest('POST', Uri.parse(uploadUrl))
        ..fields['upload_preset'] = _uploadPreset
        ..files.add(await http.MultipartFile.fromPath('file', imageFile.path));

      final response = await request.send().timeout(const Duration(seconds: 30));

      if (response.statusCode == 200) {
        final responseBody = await response.stream.bytesToString();
        final data = jsonDecode(responseBody) as Map<String, dynamic>;
        return data['secure_url'] as String?;
      } else {
        final errorBody = await response.stream.bytesToString();
        throw Exception('Cloudinary upload failed: $errorBody');
      }
    } catch (e) {
      throw Exception('Image upload error: $e');
    }
  }
}
