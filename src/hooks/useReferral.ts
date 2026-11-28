import { useCallback, useEffect, useState } from 'react';

const REFERRAL_STORAGE_KEY = 'prime_store_referral_code';

function sanitizeRefCode(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  return cleaned.length > 0 ? cleaned.toUpperCase() : null;
}

/**
 * Automatically captures `?ref=CODE` from the URL on page load and saves it
 * to localStorage so affiliate attribution is attached to prepaid orders.
 */
export function useReferral() {
  const [referralCode, setReferralCode] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = sanitizeRefCode(params.get('ref'));
      if (fromUrl) {
        localStorage.setItem(REFERRAL_STORAGE_KEY, fromUrl);
        return fromUrl;
      }
      return sanitizeRefCode(localStorage.getItem(REFERRAL_STORAGE_KEY));
    } catch {
      return null;
    }
  });

  const [justCaptured, setJustCaptured] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return Boolean(sanitizeRefCode(params.get('ref')));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = sanitizeRefCode(params.get('ref'));
      if (fromUrl) {
        localStorage.setItem(REFERRAL_STORAGE_KEY, fromUrl);
        setReferralCode(fromUrl);
        setJustCaptured(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    if (!justCaptured) return;
    const timer = window.setTimeout(() => setJustCaptured(false), 4200);
    return () => window.clearTimeout(timer);
  }, [justCaptured]);

  const clearReferral = useCallback(() => {
    try {
      localStorage.removeItem(REFERRAL_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setReferralCode(null);
    setJustCaptured(false);
  }, []);

  return {
    referralCode,
    justCaptured,
    clearReferral,
  };
}
