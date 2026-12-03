import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { appEnv } from '@/config/env';
import { usePortalContent } from '@/hooks/usePortalContent';

interface ShareEventButtonProps {
  variant?: 'default' | 'compact';
  className?: string;
}

function resolveShareUrl(): { url: string; isLocalPreview: boolean } {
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

  const handleShare = async () => {
    const { url, isLocalPreview } = resolveShareUrl();

    if (isLocalPreview || !url) {
      setFeedback('unavailable');
      window.setTimeout(() => setFeedback('idle'), 2800);
      return;
    }

    const shareData = {
      title: `${event.name} | ${event.institution}`,
      text: `${event.name} — ${event.category} (${event.proposedDatesLabel}). ${event.primaryTagline}`,
      url,
    };

    try {
      if (typeof navigator.share === 'function') {
        await navigator.share(shareData);
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setFeedback('copied');
        window.setTimeout(() => setFeedback('idle'), 2400);
      }
    } catch {
      // User canceled share dialog or clipboard unavailable.
    }
  };

  const label =
    feedback === 'copied'
      ? 'Link Copied'
      : feedback === 'unavailable'
        ? 'Public URL Pending'
        : 'Share Event';

  return (
    <button
      type="button"
      onClick={() => void handleShare()}
      aria-label={label}
      title={
        feedback === 'unavailable'
          ? 'Public share link will activate once VITE_PUBLIC_SITE_URL or production domain is configured'
          : label
      }
      className={`inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/20 bg-[#04173A]/80 font-[family-name:var(--font-mono)] text-xs font-medium text-[#DCEEFF] transition-colors hover:border-[#00C8F5]/60 hover:text-[#F7FAFF] ${
        variant === 'compact' ? 'px-3 py-1.5' : 'px-4 py-2.5'
      } ${className}`}
    >
      {feedback === 'copied' ? (
        <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
      ) : (
        <Share2 className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
      )}
      <span>{label}</span>
    </button>
  );
}
