// QR code generation service
const QRCode = require('qrcode');
const path = require('path');

// Generate QR code for drug batch
const generateQRCode = async (drugId, batchNumber, backendUrl = 'http://localhost:5000') => {
  try {
    // Create data string for QR code
    const qrData = {
      drugId,
      batchNumber,
      verifyUrl: `${backendUrl}/api/drugs/verify/${drugId}`,
    };

    const qrString = JSON.stringify(qrData);

    // Generate QR code as data URL
    const qrCodeDataUrl = await QRCode.toDataURL(qrString, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 1,
      width: 300,
    });

    return {
      success: true,
      qrCode: qrCodeDataUrl,
      data: qrData,
    };
  } catch (error) {
    console.error('❌ QR Code Generation Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Generate QR code as file
const generateQRCodeFile = async (drugId, batchNumber, outputPath = null) => {
  try {
    const qrData = {
      drugId,
      batchNumber,
      verifyUrl: `http://localhost:5000/api/drugs/verify/${drugId}`,
    };

    const qrString = JSON.stringify(qrData);

    // Default output path
    if (!outputPath) {
      const uploadsDir = process.env.UPLOAD_DIR || './uploads';
      outputPath = path.join(uploadsDir, `qr-${drugId}-${batchNumber}.png`);
    }

    // Generate QR code as file
    await QRCode.toFile(outputPath, qrString, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 1,
      width: 300,
    });

    return {
      success: true,
      filePath: outputPath,
      fileName: path.basename(outputPath),
      data: qrData,
    };
  } catch (error) {
    console.error('❌ QR Code File Generation Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Parse QR code data (in real application, would use scanning library)
const parseQRCodeData = (qrString) => {
  try {
    const data = JSON.parse(qrString);
    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: 'Invalid QR code data',
    };
  }
};

module.exports = {
  generateQRCode,
  generateQRCodeFile,
  parseQRCodeData,
};
