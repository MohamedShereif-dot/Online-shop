import React, { useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Oval } from 'react-loader-spinner';
import { Link } from 'react-router-dom';
import { API_ENDPOINTS, APP_CONFIG } from '../../constants/api';
import apiClient from '../../constants/httpClient';
import { getUserIdFromToken } from '../../constants/jwt';
import {
  getItemCount,
  getItemImage,
  getItemPrice,
  getItemProductId,
  getItemTitle,
  getOrderTotal,
  mergeOrders,
} from '../../constants/orderUtils';
import { AuthContext } from '../../context/AuthContext';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';

export default function AllOrders() {
  const { userToken } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    const token = userToken || localStorage.getItem(APP_CONFIG.TOKEN_KEY);
    const userId = getUserIdFromToken(token);

    const readCachedOrders = () => {
      if (!userId) return [];
      try {
        const storageKey = APP_CONFIG.ORDERS_STORAGE_KEY(userId);
        const storedData = localStorage.getItem(storageKey);
        if (!storedData) return [];
        const parsedData = JSON.parse(storedData);
        const ordersData = parsedData?.data?.data || parsedData?.data || parsedData;
        return (Array.isArray(ordersData) ? ordersData : [ordersData]).filter(Boolean);
      } catch {
        return [];
      }
    };

    const cached = readCachedOrders();

    if (!userId) {
      setError('Unable to verify your account session.');
      setLoading(false);
      return;
    }

    try {
      const res = await apiClient.get(API_ENDPOINTS.USER_ORDERS(userId));
      const apiOrders = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
          ? res.data.data
          : [];

      setOrders(mergeOrders(cached, apiOrders));
    } catch {
      if (cached.length > 0) {
        setOrders(cached);
      } else {
        setError('Failed to load your orders. Please try again.');
        toast.error('Failed to load your orders');
      }
    } finally {
      setLoading(false);
    }
  }, [userToken]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[50vh] gap-3">
        <Oval
          height={48}
          width={48}
          color="#0aad0a"
          secondaryColor="#bbf7d0"
          strokeWidth={3}
          strokeWidthSecondary={3}
          visible={true}
          ariaLabel="Loading orders"
        />
        <span className="text-sm font-medium text-slate-500">Loading your orders...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-rose-200 p-8 rounded-2xl text-center max-w-md mx-auto space-y-4 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <i className="fa-solid fa-circle-exclamation text-xl"></i>
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900">Unable to load orders</h2>
          <p className="text-sm text-slate-500">{error}</p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold transition-colors"
        >
          <i className="fa-solid fa-rotate-right text-xs"></i>
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              My Orders
            </h1>
            {orders.length > 0 ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#088f08] tabular-nums">
                {orders.length} {orders.length === 1 ? 'order' : 'orders'}
              </span>
            ) : null}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Track your order history and purchased items
          </p>
        </div>

        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0aad0a] hover:text-[#088f08] self-start sm:self-auto"
        >
          <span>Continue Shopping</span>
          <i className="fa-solid fa-arrow-right text-xs"></i>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 sm:p-14 text-center space-y-5 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#0aad0a] flex items-center justify-center mx-auto">
            <i className="fa-solid fa-box-open text-2xl"></i>
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-xl font-bold text-slate-900">No orders placed yet</h2>
            <p className="text-sm text-slate-500">
              When you complete a purchase, your order summary and items will appear right here.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold shadow-xs transition-colors"
          >
            <span>Start Shopping</span>
            <i className="fa-solid fa-arrow-right text-xs"></i>
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order, orderIdx) => (
            <div
              key={order._id || `order-${orderIdx}`}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
            >
              <div className="bg-slate-50/80 border-b border-slate-100 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-[#088f08]">
                    <i className="fa-solid fa-circle-check text-[11px]"></i>
                    {order.isDelivered ? 'Delivered' : order.isPaid ? 'Paid' : 'Confirmed'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-700 capitalize">
                    <i
                      className={`fa-solid ${
                        order.paymentMethodType === 'card'
                          ? 'fa-credit-card'
                          : 'fa-money-bill-wave'
                      } text-slate-400 text-[11px]`}
                    ></i>
                    {order.paymentMethodType || 'cash'}
                  </span>
                  {order._id ? (
                    <span className="text-xs font-mono text-slate-400">
                      #{String(order._id).slice(-6).toUpperCase()}
                    </span>
                  ) : null}
                  {order.createdAt ? (
                    <span className="text-xs text-slate-500">
                      &bull; {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className="text-xs text-slate-500">Order Total:</span>
                  <span className="text-lg font-extrabold text-slate-900">
                    {getOrderTotal(order)} EGP
                  </span>
                </div>
              </div>

              {order.shippingAddress ? (
                <div className="px-5 py-3 border-b border-slate-100 text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1 bg-white">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <i className="fa-solid fa-location-dot text-[#0aad0a]"></i>
                    {order.shippingAddress.city}
                    {order.shippingAddress.details ? ` — ${order.shippingAddress.details}` : ''}
                  </span>
                  {order.shippingAddress.phone ? (
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <i className="fa-solid fa-phone text-[10px]"></i>
                      {order.shippingAddress.phone}
                    </span>
                  ) : null}
                </div>
              ) : null}

              {order.cartItems && order.cartItems.length > 0 ? (
                <div className="p-5 divide-y divide-slate-100">
                  {order.cartItems.map((item, idx) => {
                    const itemPrice = getItemPrice(item);
                    const itemCount = getItemCount(item);
                    const itemSubtotal = itemPrice * itemCount;
                    const itemImg = getItemImage(item);
                    const prodId = getItemProductId(item);
                    const title = getItemTitle(item);

                    return (
                      <div
                        key={item._id || `${title}-${idx}`}
                        className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 p-1.5 shrink-0 flex items-center justify-center">
                            {itemImg ? (
                              <ImageWithFallback
                                src={itemImg}
                                alt={title}
                                fallbackLabel="Product"
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <i className="fa-solid fa-box text-slate-300 text-lg"></i>
                            )}
                          </div>
                          <div className="min-w-0">
                            {prodId ? (
                              <Link
                                to={`/products/${prodId}`}
                                className="text-sm font-semibold text-slate-900 hover:text-[#0aad0a] line-clamp-1 transition-colors"
                              >
                                {title}
                              </Link>
                            ) : (
                              <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                                {title}
                              </h3>
                            )}
                            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                              {itemPrice} EGP &times; {itemCount}
                            </p>
                          </div>
                        </div>

                        <div className="sm:text-right tabular-nums shrink-0 pl-[70px] sm:pl-0">
                          <span className="text-sm font-bold text-slate-900">
                            {itemSubtotal} EGP
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
