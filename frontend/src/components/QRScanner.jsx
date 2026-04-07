import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, Upload } from 'lucide-react';

export function QRScanner({ onScan, onClose }) {
  const scannerRef = useRef(null);
  const [scanning, setScanning] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!scanning) return;

    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1,
        verbose: false
      }
    );

    const handleScan = (decodedText) => {
      setScanning(false);
      scanner.clear();
      onScan(decodedText);
    };

    const handleError = (error) => {
      // Ignore this error
      if (error && error.includes && !error.includes('No MultiFormat Readers were able')) {
        setError(error);
      }
    };

    scanner.render(handleScan, handleError);
    scannerRef.current = scanner;

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear();
      }
    };
  }, [scanning, onScan]);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Scan QR Code</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded transition"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {error}
          </div>
        )}

        <div id="qr-reader" className="w-full rounded mb-4"></div>

        <p className="text-center text-sm text-gray-600">
          Point your camera at a QR code to scan it
        </p>
      </div>
    </div>
  );
}

export function QRCodeDisplay({ value, name = 'qrcode' }) {
  const QRCode = require('qrcode.react');
  const qrRef = useRef();

  const downloadQR = () => {
    const element = qrRef.current.querySelector('canvas');
    const link = document.createElement('a');
    if (element) {
      link.href = element.toDataURL('image/png');
      link.download = `${name}.png`;
      link.click();
    }
  };

  return (
    <div ref={qrRef} className="flex flex-col items-center gap-4">
      <div className="bg-white p-4 rounded">
        <QRCode value={value} size={256} level="H" includeMargin={true} />
      </div>
      <button
        onClick={downloadQR}
        className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent/80 text-white rounded transition"
      >
        <Upload className="w-4 h-4" />
        Download QR Code
      </button>
    </div>
  );
}
