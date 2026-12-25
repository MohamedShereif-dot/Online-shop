import React, { useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { API_ENDPOINTS, APP_CONFIG } from '../../constants/api';
import apiClient from '../../constants/httpClient';
import { AuthContext } from '../../context/AuthContext';
import { WishListContext } from '../../context/WishListContext';

export default function WishListContextProvider({ children }) {
  const { userToken } = useContext(AuthContext);
  const [wishList, setWishList] = useState([]);

  const getWishList = useCallback(async () => {
    const token = userToken || localStorage.getItem(APP_CONFIG.TOKEN_KEY);
    if (!token) {
      setWishList([]);
      return;
    }

    try {
      const res = await apiClient.get(API_ENDPOINTS.WISHLIST);
      if (res.data.status === 'success') {
        setWishList(res.data.data || []);
      }
    } catch (error) {
      if (error?.response?.status === 401) {
        setWishList([]);
      }
    }
  }, [userToken]);

  useEffect(() => {
    if (userToken) {
      getWishList();
    } else {
      setWishList([]);
    }
  }, [userToken, getWishList]);

  async function addToWishlist(productId) {
    const token = userToken || localStorage.getItem(APP_CONFIG.TOKEN_KEY);
    if (!token) {
      toast.error('Please sign in to add to wishlist');
      return false;
    }

    try {
      const res = await apiClient.post(API_ENDPOINTS.WISHLIST, { productId });

      if (res.data.status === 'success') {
        toast.success('Added to wishlist');
        await getWishList();
        return true;
      }
      return false;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Please login to add to wishlist');
      return false;
    }
  }

  function isInWishlist(productId) {
    return wishList.some((item) => item._id === productId || item.id === productId);
  }

  async function removeFromWishlist(productId) {
    try {
      const res = await apiClient.delete(API_ENDPOINTS.WISHLIST_ITEM(productId));

      if (res.data.status === 'success') {
        setWishList((prev) =>
          prev.filter((item) => item._id !== productId && item.id !== productId)
        );
        toast.success('Removed from wishlist');
        return true;
      }
      return false;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove from wishlist');
      return false;
    }
  }

  return (
    <WishListContext.Provider
      value={{ wishList, isInWishlist, addToWishlist, removeFromWishlist, getWishList }}
    >
      {children}
    </WishListContext.Provider>
  );
}
