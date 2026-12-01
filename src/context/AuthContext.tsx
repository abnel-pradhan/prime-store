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

interface AuthContextType {
  user: User | null;
  loading: boolean;
  wishlist: string[];
  pastOrders: PastOrder[];
  affiliateTier: string;
  commissionRate: number;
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
  const [affiliateTier, setAffiliateTier] = useState<string>('Free / Standard');
  const [commissionRate, setCommissionRate] = useState<number>(0);

  // Fetch NewarPrime package tier for affiliate commission rate
  const fetchProfilePackage = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('package_name')
        .eq('id', userId)
        .maybeSingle();

      if (error || !data) {
        setAffiliateTier('Free / Standard');
        setCommissionRate(0);
        return;
      }

      const pkg = data.package_name as string | null | undefined;
      if (pkg === 'Pro Package') {
        setAffiliateTier('Pro Partner');
        setCommissionRate(6);
      } else if (pkg === 'Starter Package') {
        setAffiliateTier('Starter Partner');
        setCommissionRate(3);
      } else {
        setAffiliateTier('Free / Standard');
        setCommissionRate(0);
      }
    } catch {
      setAffiliateTier('Free / Standard');
      setCommissionRate(0);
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
        setAffiliateTier('Free / Standard');
        setCommissionRate(0);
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