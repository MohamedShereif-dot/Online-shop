import React, { useContext, useState } from 'react';
import { useFormik } from 'formik';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { API_ENDPOINTS, APP_CONFIG } from '../../constants/api';
import apiClient from '../../constants/httpClient';
import { getUserIdFromToken } from '../../constants/jwt';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';

export default function Payment() {
  const navigate = useNavigate();
  const { userToken } = useContext(AuthContext);
  const {
    cartId,
    products,
    totalPrice,
    numOfProducts,
    isCartLoading,
    getCart,
    resetCartState,
  } = useContext(CartContext);

  const [processingMethod, setProcessingMethod] = useState(null);
  const [checkoutRedirectUrl, setCheckoutRedirectUrl] = useState(null);

  const cartItems = Array.isArray(products) ? products : [];

  const productMap = {};
  cartItems.forEach((item) => {
    const productId = item.product?._id || item.product?.id;
    if (productId) {
      productMap[productId] = item.product;
    }
  });

  const enrichOrderData = (orderData) => {
    if (orderData && Array.isArray(orderData.cartItems)) {
      orderData.cartItems = orderData.cartItems.map((item) => {
        const productId = item.product?._id || item.product?.id || item.product;
        if (typeof item.product === 'string' && productMap[productId]) {
          item.product = productMap[productId];
        }
        return item;
      });
    }
    return orderData;
  };

  const persistOrder = (enrichedOrder) => {
    const userId = getUserIdFromToken(userToken);
    const storageKey = APP_CONFIG.ORDERS_STORAGE_KEY(userId);
    try {
      const existingRaw = localStorage.getItem(storageKey);
      if (existingRaw) {
        const parsed = JSON.parse(existingRaw);
        const prevList = (Array.isArray(parsed) ? parsed : [parsed]).filter(
          (item) => item && item._id !== enrichedOrder?._id
        );
        localStorage.setItem(
          storageKey,
          JSON.stringify([enrichedOrder, ...prevList])
        );
        return;
      }
    } catch {
      // Fallback to overwriting if stored data is malformed
    }
    localStorage.setItem(storageKey, JSON.stringify([enrichedOrder]));
  };

  async function cashOrder(values) {
    if (!cartId) {
      toast.error('Cart session missing. Refreshing your cart...');
      await getCart();
      return;
    }
    setProcessingMethod('cash');
    try {
      const res = await apiClient.post(API_ENDPOINTS.ORDERS(cartId), {
        shippingAddress: values,
      });
      if (res.data.status === 'success') {
        const enrichedOrder = enrichOrderData(res.data.data);
        persistOrder(enrichedOrder);
        resetCartState();
        toast.success('Order placed successfully!');
        navigate('/orders');
      } else {
        toast.error('Could not complete your order');
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to place order. Please try again.'
      );
    } finally {
      setProcessingMethod(null);
    }
  }

  async function onlineOrder(values) {
    if (!cartId) {
      toast.error('Cart session missing. Refreshing your cart...');
      await getCart();
      return;
    }
    setProcessingMethod('online');
    try {
      const res = await apiClient.post(API_ENDPOINTS.CHECKOUT_SESSION(cartId), {
        shippingAddress: values,
      });
      if (res.data.session?.url) {
        setCheckoutRedirectUrl(res.data.session.url);
        window.location.assign(res.data.session.url);
      } else {
        toast.error('Unable to start online checkout session');
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to start online checkout. Please try again.'
      );
    } finally {
      setProcessingMethod(null);
    }
  }

  const formik = useFormik({
    initialValues: {
      details: '',
      phone: '',
      city: '',
    },
    onSubmit: () => {},
    validationSchema: Yup.object().shape({
      details: Yup.string().required('Street address and delivery details are required'),
      phone: Yup.string()
        .matches(
          /^[+]?[0-9\s-]{8,16}$/,
          'Please enter a valid phone number (8–16 digits)'
        )
        .required('Phone number is required'),
      city: Yup.string().required('City is required'),
    }),
  });

  const handlePaymentMethod = async (method) => {
    const errors = await formik.validateForm();
    if (Object.keys(errors).length > 0) {
      formik.setTouched({
        details: true,
        phone: true,
        city: true,
      });
      return;
    }

    if (method === 'cash') {
      await cashOrder(formik.values);
    } else if (method === 'online') {
      await onlineOrder(formik.values);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-2">
          <Link to="/cart" className="hover:text-[#0aad0a] transition-colors">
            Cart
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">Checkout</span>
        </nav>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Checkout &amp; Shipping
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Enter your delivery details and choose your preferred payment method
        </p>
      </div>

      {isCartLoading && cartItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-3 animate-pulse">
          <div className="h-6 w-48 bg-slate-200 rounded mx-auto"></div>
          <div className="h-4 w-64 bg-slate-200 rounded mx-auto"></div>
        </div>
      ) : cartItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <i className="fa-solid fa-bag-shopping text-xl"></i>
          </div>
          <h2 className="text-lg font-bold text-slate-900">Your cart is empty</h2>
          <p className="text-sm text-slate-500">
            Add items to your cart before proceeding to checkout.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold"
          >
            Browse Products
          </Link>
        </div>
      ) : !cartId ? (
        <div className="bg-white rounded-3xl border border-amber-200 p-10 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <i className="fa-solid fa-rotate text-xl"></i>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Cart session needs a quick sync
          </h2>
          <p className="text-sm text-slate-500">
            Click below to refresh your active cart before placing your order.
          </p>
          <button
            type="button"
            onClick={() => getCart()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold"
          >
            Sync Cart
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
              <i className="fa-solid fa-location-dot text-[#0aad0a]"></i>
              <span>Shipping Address</span>
            </h2>

            {checkoutRedirectUrl ? (
              <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-slate-700 space-y-2">
                <p className="font-medium">
                  Redirecting you to the secure payment page...
                </p>
                <a
                  href={checkoutRedirectUrl}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#088f08] hover:underline"
                >
                  <span>Click here if not redirected automatically</span>
                  <i className="fa-solid fa-arrow-up-right-from-square text-xs"></i>
                </a>
              </div>
            ) : null}

            <form onSubmit={formik.handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="details"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Delivery Address Details
                </label>
                <input
                  type="text"
                  name="details"
                  id="details"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.details}
                  placeholder="Street, building, apartment..."
                  className="w-full px-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
                />
                {formik.touched.details && formik.errors.details ? (
                  <p className="text-rose-600 text-xs font-medium mt-1.5">
                    {formik.errors.details}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-semibold text-slate-700 mb-1.5"
                  >
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    id="phone"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.phone}
                    placeholder="e.g. 01012345678"
                    className="w-full px-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
                  />
                  {formik.touched.phone && formik.errors.phone ? (
                    <p className="text-rose-600 text-xs font-medium mt-1.5">
                      {formik.errors.phone}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="city"
                    className="block text-sm font-semibold text-slate-700 mb-1.5"
                  >
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    id="city"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.city}
                    placeholder="e.g. Cairo, Giza, Alexandria"
                    className="w-full px-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
                  />
                  {formik.touched.city && formik.errors.city ? (
                    <p className="text-rose-600 text-xs font-medium mt-1.5">
                      {formik.errors.city}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <p className="text-sm font-semibold text-slate-700">
                  Choose Payment Method
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handlePaymentMethod('cash')}
                    disabled={processingMethod !== null}
                    className="inline-flex items-center justify-center gap-2.5 py-3 px-5 rounded-xl border border-slate-200 bg-white hover:border-[#0aad0a] hover:bg-emerald-50/60 text-slate-800 font-semibold text-sm disabled:opacity-60 transition-all"
                  >
                    {processingMethod === 'cash' ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin text-[#0aad0a]"></i>
                        <span>Placing Order...</span>
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-money-bill-wave text-[#0aad0a]"></i>
                        <span>Cash on Delivery</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePaymentMethod('online')}
                    disabled={processingMethod !== null}
                    className="inline-flex items-center justify-center gap-2.5 py-3 px-5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white font-semibold text-sm shadow-xs disabled:opacity-60 transition-all"
                  >
                    {processingMethod === 'online' ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin"></i>
                        <span>Redirecting...</span>
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-credit-card"></i>
                        <span>Pay Online (Card)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>

          <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {numOfProducts || cartItems.length} items
              </span>
            </div>

            {cartItems.length > 0 ? (
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div
                    key={item._id || item.product?._id}
                    className="py-3 flex items-center gap-3"
                  >
                    <ImageWithFallback
                      src={item.product?.imageCover}
                      alt={item.product?.title}
                      fallbackLabel="Product"
                      className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-100 object-contain p-1 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {item.product?.title}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Qty: {item.count} &times; {item.price} EGP
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900 tabular-nums">
                      {item.price * item.count} EGP
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="space-y-2.5 text-sm border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {totalPrice} EGP
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Delivery</span>
                <span className="font-semibold text-[#0aad0a]">Free</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-base font-bold text-slate-900">Total</span>
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {totalPrice} EGP
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
