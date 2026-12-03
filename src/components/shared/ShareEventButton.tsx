import { useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, Share2, X } from 'lucide-react';
import { appEnv } from '@/config/env';
import { usePortalContent } from '@/hooks/usePortalContent';

interface ShareEventButtonProps {
  variant?: 'default' | 'compact';
  className?: string;
}

function resolvePublicShareUrl(): { url: string; isLocalPreview: boolean } {
  if (appEnv.publicSiteUrl) {
    return { url: appEnv.publicSiteUrl, isLocalPreview: false };
  }

  const origin = window.location.origin;
  const isLocal =
    origin.includes('localhost') ||
    origin.includes('127.0.0.1') ||
    origin.includes('[::1]');

  return {
    url: isLocal ? '' : origin,
    isLocalPreview: isLocal,
  };
}

export function ShareEventButton({
  variant = 'default',
  className = '',
}: ShareEventButtonProps) {
  const { snapshot } = usePortalContent();
  const { event } = snapshot;
  const [feedback, setFeedback] = useState<'idle' | 'copied' | 'unavailable'>('idle');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const handleOpenShare = async () => {
    const { url, isLocalPreview } = resolvePublicShareUrl();

    if (isLocalPreview || !url) {
      setFeedback('unavailable');
      window.setTimeout(() => setFeedback('idle'), 2800);
      return;
    }

    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 240,
        margin: 2,
        color: { dark: '#03122E', light: '#F7FAFF' },
      });
      setQrDataUrl(dataUrl);
      setQrModalOpen(true);
    } catch {
      // Fallback to native share if QR generation fails.
      if (typeof navigator.share === 'function') {
        await navigator.share({
          title: `${event.name} | ${event.institution}`,
          text: `${event.name} — ${event.category}`,
          url,
        });
      }
    }
  };

  const handleCopy = async () => {
    const { url } = resolvePublicShareUrl();
    if (!url || !navigator.clipboard?.writeText) return;
    await navigator.clipboard.writeText(url);
    setFeedback('copied');
    window.setTimeout(() => setFeedback('idle'), 2400);
  };

  const handleNativeShare = async () => {
    const { url } = resolvePublicShareUrl();
    if (!url || typeof navigator.share !== 'function') return;
    await navigator.share({
      title: `${event.name} | ${event.institution}`,
      text: `${event.name} — ${event.category} (${event.proposedDatesLabel})`,
      url,
    });
  };

  const label =
    feedback === 'copied'
      ? 'Link Copied'
      : feedback === 'unavailable'
        ? 'Public URL Pending'
        : 'Share / QR';

  return (
    <>
      <button
        type="button"
        onClick={() => void handleOpenShare()}
        aria-label={label}
        title={
          feedback === 'unavailable'
            ? 'Public share & QR code activate once VITE_PUBLIC_SITE_URL or production domain is configured'
            : label
        }
        className={`inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/20 bg-[#04173A]/80 font-[family-name:var(--font-mono)] text-xs font-medium text-[#DCEEFF] transition-colors hover:border-[#00C8F5]/60 hover:text-[#F7FAFF] ${
          variant === 'compact' ? 'px-3 py-1.5' : 'px-4 py-2.5'
        } ${className}`}
      >
        {feedback === 'copied' ? (
          <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
        ) : (
          <QrCode className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
        )}
        <span>{label}</span>
      </button>

      {qrModalOpen && qrDataUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Share Event QR Code"
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-[#DCEEFF]/20 bg-[#020817] p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                Share {event.name}
              </h2>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                aria-label="Close share modal"
                className="text-[#93B4D8] hover:text-[#F7FAFF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 inline-block rounded-lg bg-[#F7FAFF] p-3">
              <img src={qrDataUrl} alt="QR Code for UNHACKABLE 2027" className="h-48 w-48" />
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#DCEEFF]/20 px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF] hover:border-[#00C8F5]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{feedback === 'copied' ? 'Copied' : 'Copy Link'}</span>
              </button>

              <a
                href={qrDataUrl}
                download="unhackable-2027-qr.png"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#DCEEFF]/20 px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF] hover:border-[#00C8F5]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download QR</span>
              </a>

              {typeof navigator.share === 'function' && (
                <button
                  type="button"
                  onClick={() => void handleNativeShare()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0878F9] px-3 py-2 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#F7FAFF]"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Share</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
