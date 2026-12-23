import { create } from 'zustand';
import { api } from '../services/api';
import type { ApiResponse, CartResponse } from '../types';

interface CartState {
  cart: CartResponse;
  loading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (productId: number, quantity?: number, variantId?: number) => Promise<void>;
  updateQty: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  reset: () => void;
}

const emptyCart: CartResponse = {
  items: [],
  subtotal: 0,
  estimatedGst: 0,
  estimatedTotal: 0,
  itemCount: 0,
};

export const useCartStore = create<CartState>((set) => ({
  cart: emptyCart,
  loading: false,
  fetchCart: async () => {
    if (!localStorage.getItem('ingenium_token')) {
      set({ cart: emptyCart });
      return;
    }
    set({ loading: true });
    try {
      const res = await api.get<ApiResponse<CartResponse>>('/cart');
      set({ cart: res.data.data });
    } catch {
      set({ cart: emptyCart });
    } finally {
      set({ loading: false });
    }
  },
  addToCart: async (productId, quantity = 1, variantId) => {
    const res = await api.post<ApiResponse<CartResponse>>('/cart/items', {
      productId,
      quantity,
      variantId,
    });
    set({ cart: res.data.data });
  },
  updateQty: async (itemId, quantity) => {
    const res = await api.patch<ApiResponse<CartResponse>>(`/cart/items/${itemId}`, { quantity });
    set({ cart: res.data.data });
  },
  removeItem: async (itemId) => {
    const res = await api.delete<ApiResponse<CartResponse>>(`/cart/items/${itemId}`);
    set({ cart: res.data.data });
  },
  reset: () => set({ cart: emptyCart }),
}));
