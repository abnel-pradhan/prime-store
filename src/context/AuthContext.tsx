import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';

export interface PastOrder {
  id: string;
  created_at: string;
  status?: string;
  total_amount?: number;
  total?: number;
  items?: Array<{
    name?: string;
    size?: string;
    quantity?: number;
    price?: number;
  }>;
}

export type PartnerStatus =
  | 'approved'
  | 'pending'
  | 'trial_active'
  | 'trial_expired';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  wishlist: string[];
  pastOrders: PastOrder[];
  affiliateTier: string;
  commissionRate: number;
  partnerStatus: PartnerStatus;
  toggleWishlist: (productId: string) => Promise<void>;
  refreshOrders: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_WISHLIST_KEY = 'prime_store_wishlist';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_WISHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [pastOrders, setPastOrders] = useState<PastOrder[]>([]);
  const [affiliateTier, setAffiliateTier] = useState<string>('Trial Expired');
  const [commissionRate, setCommissionRate] = useState<number>(0);
  const [partnerStatus, setPartnerStatus] =
    useState<PartnerStatus>('trial_expired');

  // Fetch NewarPrime package tier, approval status & 2-month Free Trial expiration
  const fetchProfilePackage = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error || !data) {
        setAffiliateTier('Trial Expired');
        setCommissionRate(0);
        setPartnerStatus('trial_expired');
        return;
      }

      const row = data as Record<string, unknown>;
      const pkgLower = String(row.package_name ?? '')
        .trim()
        .toLowerCase();

      const isPro = pkgLower.includes('pro');
      const isStarter =
        pkgLower.includes('starter') || pkgLower.includes('basic');

      const statusVal = String(
        row.status ??
          row.package_status ??
          row.payment_status ??
          row.approval_status ??
          ''
      )
        .trim()
        .toLowerCase();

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

      // Free Trial tier (or no paid package yet) -> 1% if within 2 months (60 days), else 0%
      if (!isPro && !isStarter) {
        if (
          row.is_active === false ||
          statusVal === 'rejected' ||
          statusVal === 'inactive' ||
          statusVal === 'suspended'
        ) {
          setAffiliateTier('Trial Expired');
          setCommissionRate(0);
          setPartnerStatus('trial_expired');
          return;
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

        const isTrialActive =
          Number.isFinite(trialExpiryMs) && Date.now() <= trialExpiryMs;

        if (isTrialActive) {
          setAffiliateTier('Free Trial Partner');
          setCommissionRate(1);
          setPartnerStatus('trial_active');
        } else {
          setAffiliateTier('Trial Expired');
          setCommissionRate(0);
          setPartnerStatus('trial_expired');
        }
        return;
      }

      if (!isApproved) {
        setAffiliateTier('Verification Pending');
        setCommissionRate(0);
        setPartnerStatus('pending');
        return;
      }

      if (isPro) {
        setAffiliateTier('Pro Partner');
        setCommissionRate(6);
        setPartnerStatus('approved');
      } else {
        setAffiliateTier('Starter Partner');
        setCommissionRate(3);
        setPartnerStatus('approved');
      }
    } catch {
      setAffiliateTier('Trial Expired');
      setCommissionRate(0);
      setPartnerStatus('trial_expired');
    }
  };

  // Fetch wishlist from Supabase for logged-in user
  const fetchWishlist = async (userId: string) => {
    const { data, error } = await supabase
      .from('store_wishlist')
      .select('product_id')
      .eq('user_id', userId);

    if (!error && data) {
      setWishlist(data.map((row) => row.product_id));
    }
  };

  // Fetch past orders from Supabase for logged-in user
  const fetchOrders = async (userId: string) => {
    const { data, error } = await supabase
      .from('store_orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPastOrders(data as PastOrder[]);
    }
  };

  useEffect(() => {
    // Check active session on load
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchWishlist(currentUser.id);
        fetchOrders(currentUser.id);
        fetchProfilePackage(currentUser.id);
      }
      setLoading(false);
    });

    // Listen for login / logout changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchWishlist(currentUser.id);
        fetchOrders(currentUser.id);
        fetchProfilePackage(currentUser.id);
      } else {
        setPastOrders([]);
        setAffiliateTier('Trial Expired');
        setCommissionRate(0);
        setPartnerStatus('trial_expired');
        const saved = localStorage.getItem(LOCAL_WISHLIST_KEY);
        setWishlist(saved ? JSON.parse(saved) : []);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const toggleWishlist = async (productId: string) => {
    const exists = wishlist.includes(productId);
    const updated = exists
      ? wishlist.filter((id) => id !== productId)
      : [...wishlist, productId];

    setWishlist(updated);

    if (user) {
      if (exists) {
        await supabase
          .from('store_wishlist')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId);
      } else {
        await supabase
          .from('store_wishlist')
          .insert({ user_id: user.id, product_id: productId });
      }
    } else {
      localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(updated));
    }
  };

  const refreshOrders = async () => {
    if (user) await fetchOrders(user.id);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        wishlist,
        pastOrders,
        affiliateTier,
        commissionRate,
        partnerStatus,
        toggleWishlist,
        refreshOrders,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}