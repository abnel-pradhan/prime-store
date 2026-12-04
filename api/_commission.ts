import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Resolves the authoritative store commission rate (6%, 3%, 1%, or 0%)
 * for a referrer based on NewarPrime package, approval status, and 2-month Free Trial expiry.
 */
export async function resolveReferrerCommissionRate(
  supabaseAdmin: SupabaseClient,
  referralId: string
): Promise<number> {
  const { data: refProfile, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', referralId)
    .maybeSingle();

  if (error || !refProfile) return 0;

  const row = refProfile as Record<string, unknown>;
  const pkgLower = String(row.package_name ?? '')
    .trim()
    .toLowerCase();

  const isPro = pkgLower.includes('pro');
  const isStarter = pkgLower.includes('starter') || pkgLower.includes('basic');

  const statusVal = String(
    row.status ??
      row.package_status ??
      row.payment_status ??
      row.approval_status ??
      ''
  )
    .trim()
    .toLowerCase();

  // Free Trial (within 2 months / 60 days) -> 1%, expired -> 0%
  if (!isPro && !isStarter) {
    if (
      row.is_active === false ||
      statusVal === 'rejected' ||
      statusVal === 'inactive' ||
      statusVal === 'suspended'
    ) {
      return 0;
    }

    const explicitExpiryRaw =
      row.trial_expires_at ??
      row.trial_end_date ??
      row.trial_ends_at ??
      row.expires_at;

    let trialExpiryMs = NaN;
    if (explicitExpiryRaw) {
      trialExpiryMs = new Date(String(explicitExpiryRaw)).getTime();
    } else if (row.created_at) {
      const createdMs = new Date(String(row.created_at)).getTime();
      if (Number.isFinite(createdMs)) {
        trialExpiryMs = createdMs + 60 * 24 * 60 * 60 * 1000;
      }
    }

    return Number.isFinite(trialExpiryMs) && Date.now() <= trialExpiryMs ? 1 : 0;
  }

  // Paid tiers (Pro / Starter) must be approved/active
  const explicitApproved =
    row.is_approved === true ||
    row.approved === true ||
    row.is_active === true;
  const explicitUnapproved =
    row.is_approved === false ||
    row.approved === false ||
    row.is_active === false ||
    statusVal === 'pending' ||
    statusVal === 'unapproved' ||
    statusVal === 'rejected' ||
    statusVal === 'inactive';

  const statusApproved =
    explicitApproved ||
    statusVal === 'approved' ||
    statusVal === 'active' ||
    statusVal === 'verified' ||
    statusVal === 'paid' ||
    statusVal === 'completed';

  const hasStatusField =
    row.is_approved !== undefined ||
    row.approved !== undefined ||
    row.is_active !== undefined ||
    row.status !== undefined ||
    row.package_status !== undefined ||
    row.payment_status !== undefined ||
    row.approval_status !== undefined;

  const isApproved = hasStatusField
    ? statusApproved && !explicitUnapproved
    : true;

  if (!isApproved) return 0;
  return isPro ? 6 : 3;
}
