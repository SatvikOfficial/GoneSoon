import React, { useRef } from 'react';
import QRCode from 'react-qr-code';
import * as htmlToImage from 'html-to-image';

interface QRCodeDisplayProps {
  url: string;
  shortcode: string;
}

const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({ url, shortcode }) => {
  const qrRef = useRef<HTMLDivElement>(null);

  const downloadQRCode = async (format: 'PNG' | 'SVG') => {
    if (!qrRef.current) return;

    try {
      if (format === 'PNG') {
        const dataUrl = await htmlToImage.toPng(qrRef.current);
        const link = document.createElement('a');
        link.download = `qr-${shortcode}.png`;
        link.href = dataUrl;
        link.click();
      } else {
        const dataUrl = await htmlToImage.toSvg(qrRef.current);
        const link = document.createElement('a');
        link.download = `qr-${shortcode}.svg`;
        link.href = dataUrl;
        link.click();
      }
    } catch (error) {
      console.error('Error downloading QR code:', error);
    }
  };

  return (
    <div className="flex flex-col items-center p-4 bg-black/5 rounded-lg">
      <div
        ref={qrRef}
        className="p-4 bg-white rounded-lg"
        style={{ width: 'fit-content' }}
      >
        <QRCode
          value={url}
          size={200}
          style={{ height: "auto", maxWidth: "100%", width: "100%" }}
          viewBox={`0 0 256 256`}
        />
      </div>
      <div className="flex gap-3 mt-4">
        <button
          onClick={() => downloadQRCode('PNG')}
          className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        >
          Download PNG
        </button>
        <button
          onClick={() => downloadQRCode('SVG')}
          className="px-4 py-2 text-sm font-medium text-green-600 bg-green-100 rounded-md hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        >
          Download SVG
        </button>
      </div>
    </div>
  );
};

export default QRCodeDisplay;
