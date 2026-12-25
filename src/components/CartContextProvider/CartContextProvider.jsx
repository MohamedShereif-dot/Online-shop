import React, { useCallback, useContext, useEffect, useState } from 'react';
import { API_ENDPOINTS, APP_CONFIG } from '../../constants/api';
import apiClient from '../../constants/httpClient';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';

export default function CartContextProvider({ children }) {
  const { userToken } = useContext(AuthContext);

  const [cartId, setCartId] = useState(null);
  const [products, setProducts] = useState([]);
  const [numOfProducts, setNumOfProducts] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [isCartLoading, setIsCartLoading] = useState(false);

  const getToken = useCallback(
    () => userToken || localStorage.getItem(APP_CONFIG.TOKEN_KEY),
    [userToken]
  );

  const resetCartState = useCallback(() => {
    setCartId(null);
    setProducts([]);
    setNumOfProducts(0);
    setTotalPrice(0);
  }, []);

  const getCart = useCallback(async () => {
    const token = getToken();
    if (!token) {
      resetCartState();
      return null;
    }

    setIsCartLoading(true);
    try {
      const res = await apiClient.get(API_ENDPOINTS.CART);
      if (res?.data?.data) {
        const nextProducts = res.data.data.products || [];
        setProducts(nextProducts);
        setNumOfProducts(res.data.numOfCartItems || 0);
        setTotalPrice(res.data.data.totalCartPrice || 0);
        setCartId(nextProducts.length > 0 ? res.data.data._id || null : null);
      }
      return res.data;
    } catch (error) {
      if (error?.response?.status === 404 || error?.response?.status === 401) {
        resetCartState();
      }
      return null;
    } finally {
      setIsCartLoading(false);
    }
  }, [getToken, resetCartState]);

  useEffect(() => {
    if (userToken) {
      getCart();
    } else {
      resetCartState();
    }
  }, [userToken, getCart, resetCartState]);

  async function addToCart(productId) {
    if (!getToken()) return false;

    try {
      const res = await apiClient.post(API_ENDPOINTS.CART, { productId });
      if (res.data.status === 'success') {
        setNumOfProducts(res.data.numOfCartItems || 0);
        await getCart();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async function deleteCartItem(productId) {
    if (!getToken()) return false;

    try {
      const res = await apiClient.delete(API_ENDPOINTS.CART_ITEM(productId));
      if (res.data.status === 'success') {
        const nextProducts = res.data.data.products || [];
        setProducts(nextProducts);
        setNumOfProducts(res.data.numOfCartItems || 0);
        setTotalPrice(res.data.data.totalCartPrice || 0);
        setCartId(nextProducts.length > 0 ? res.data.data._id || null : null);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async function updateCartItemQuantity(productId, count) {
    if (!getToken()) return false;

    try {
      const res = await apiClient.put(API_ENDPOINTS.CART_ITEM(productId), {
        count,
      });
      if (res.data.status === 'success') {
        const nextProducts = res.data.data.products || [];
        setProducts(nextProducts);
        setNumOfProducts(res.data.numOfCartItems || 0);
        setTotalPrice(res.data.data.totalCartPrice || 0);
        setCartId(nextProducts.length > 0 ? res.data.data._id || null : null);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async function clearCartItems() {
    if (!getToken()) return false;

    try {
      const res = await apiClient.delete(API_ENDPOINTS.CART);
      if (res.data.message === 'success') {
        resetCartState();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  return (
    <CartContext.Provider
      value={{
        addToCart,
        getCart,
        resetCartState,
        products,
        numOfProducts,
        totalPrice,
        cartId,
        isCartLoading,
        deleteCartItem,
        updateCartItemQuantity,
        clearCartItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
