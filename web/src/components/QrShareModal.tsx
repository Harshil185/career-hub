import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Check, Copy, Download, X } from 'lucide-react';
import { toast } from 'sonner';

interface QrShareModalProps {
  username: string;
  url: string;
  onClose: () => void;
}

export function QrShareModal({ username, url, onClose }: QrShareModalProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  function downloadQr() {
    const canvas = wrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `careerhub-${username}-qr.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast.success('QR code PNG downloaded!');
  }

  function copyLink() {
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success('Profile link copied!');
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Share @{username}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mt-1 text-left text-xs text-slate-400">
          Scan to open your live resume and developer links.
        </p>

        <div ref={wrapRef} className="mx-auto mt-5 inline-block rounded-2xl bg-white p-4">
          <QRCodeCanvas value={url} size={196} level="H" />
        </div>

        <p className="mt-3 truncate text-xs text-slate-400">{url}</p>

        <div className="mt-5 flex gap-2">
          <button
            onClick={copyLink}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 py-2.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy Link'}
          </button>
          <button
            onClick={downloadQr}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            <Download size={14} /> Save PNG
          </button>
        </div>
      </div>
    </div>
  );
}