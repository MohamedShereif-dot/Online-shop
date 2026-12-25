import React, { useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { CartContext } from '../../context/CartContext';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';

export default function Cart() {
  const {
    getCart,
    products,
    numOfProducts,
    totalPrice,
    deleteCartItem,
    updateCartItemQuantity,
    clearCartItems,
    isCartLoading,
  } = useContext(CartContext);

  const [pendingItemId, setPendingItemId] = useState(null);
  const [isClearing, setIsClearing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    getCart();
  }, [getCart]);

  const cartItems = Array.isArray(products) ? products : [];

  async function deleteItem(id) {
    if (pendingItemId) return;
    setPendingItemId(id);
    try {
      const flag = await deleteCartItem(id);
      if (flag) {
        toast.success('Product removed from cart');
      } else {
        toast.error('An unexpected error occurred');
      }
    } finally {
      setPendingItemId(null);
    }
  }

  async function updateCart(id, count, maxQuantity) {
    if (count < 1 || pendingItemId) return;
    if (typeof maxQuantity === 'number' && count > maxQuantity) {
      toast.error(`Only ${maxQuantity} available in stock`);
      return;
    }
    setPendingItemId(id);
    try {
      const flag = await updateCartItemQuantity(id, count);
      if (flag) {
        toast.success('Quantity updated');
      } else {
        toast.error('An unexpected error occurred');
      }
    } finally {
      setPendingItemId(null);
    }
  }

  async function clearCart() {
    if (isClearing) return;
    setIsClearing(true);
    try {
      const flag = await clearCartItems();
      if (flag) {
        setConfirmClear(false);
        toast.success('Cart cleared');
      } else {
        toast.error('An unexpected error occurred');
      }
    } finally {
      setIsClearing(false);
    }
  }

  if (isCartLoading && cartItems.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-56 bg-slate-200 rounded-lg animate-pulse"></div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 flex gap-4 animate-pulse"
              >
                <div className="w-24 h-24 bg-slate-200 rounded-xl shrink-0"></div>
                <div className="flex-1 space-y-3">
                  <div className="h-5 w-2/3 bg-slate-200 rounded"></div>
                  <div className="h-4 w-24 bg-slate-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-4 h-64 bg-white rounded-2xl border border-slate-200/80 animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Shopping Cart
            </h1>
            <span
              aria-live="polite"
              className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#088f08] tabular-nums"
            >
              {numOfProducts || 0} items
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Review your items and proceed to checkout when ready
          </p>
        </div>

        {cartItems.length > 0 ? (
          confirmClear ? (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={clearCart}
                disabled={isClearing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 transition-colors"
              >
                <i
                  className={`fa-solid ${isClearing ? 'fa-spinner fa-spin' : 'fa-check'}`}
                ></i>
                <span>{isClearing ? 'Clearing...' : 'Confirm Clear'}</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                disabled={isClearing}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition-colors"
            >
              <i className="fa-solid fa-trash-can text-xs"></i>
              <span>Clear Cart</span>
            </button>
          )
        ) : null}
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 sm:p-14 text-center space-y-5 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#0aad0a] flex items-center justify-center mx-auto">
            <i className="fa-solid fa-cart-shopping text-2xl"></i>
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-xl font-bold text-slate-900">Your cart is empty</h2>
            <p className="text-sm text-slate-500">
              Looks like you haven&apos;t added anything to your cart yet. Start exploring our catalog!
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => {
              const prodId =
                typeof item.product === 'string'
                  ? item.product
                  : item.product?._id || item.product?.id;
              const isItemBusy = pendingItemId === prodId;
              const detailPath = prodId ? `/products/${prodId}` : '/products';
              const maxStock =
                typeof item.product?.quantity === 'number'
                  ? item.product.quantity
                  : null;
              const atMaxStock = maxStock !== null && item.count >= maxStock;

              return (
                <div
                  key={item._id || prodId}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-xs"
                >
                  <Link
                    to={detailPath}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-slate-50 border border-slate-100 p-2 shrink-0 flex items-center justify-center overflow-hidden"
                  >
                    <ImageWithFallback
                      src={item.product?.imageCover}
                      alt={item.product?.title || 'Product'}
                      fallbackLabel="Product"
                      className="w-full h-full object-contain hover:scale-105 transition-transform"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    {item.product?.category?.name ? (
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0aad0a]">
                        {item.product.category.name}
                      </span>
                    ) : null}
                    <Link
                      to={detailPath}
                      className="block text-base sm:text-lg font-semibold text-slate-900 hover:text-[#0aad0a] line-clamp-2 transition-colors"
                    >
                      {item.product?.title || 'Product'}
                    </Link>
                    <p className="text-sm font-medium text-slate-500 tabular-nums">
                      {item.price} EGP each
                    </p>
                    <button
                      type="button"
                      onClick={() => deleteItem(prodId)}
                      disabled={isItemBusy}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 pt-1 disabled:opacity-50"
                    >
                      <i className="fa-solid fa-trash-can"></i>
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                      <button
                        type="button"
                        onClick={() => updateCart(prodId, item.count - 1, maxStock)}
                        disabled={isItemBusy || item.count <= 1}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:bg-white hover:shadow-2xs disabled:opacity-40 transition-all"
                      >
                        <i className="fa-solid fa-minus text-xs"></i>
                      </button>

                      <span className="w-10 text-center text-sm font-bold text-slate-900 tabular-nums">
                        {isItemBusy ? (
                          <i className="fa-solid fa-spinner fa-spin text-xs text-[#0aad0a]"></i>
                        ) : (
                          item.count
                        )}
                      </span>

                      <button
                        type="button"
                        onClick={() => updateCart(prodId, item.count + 1, maxStock)}
                        disabled={isItemBusy || atMaxStock}
                        aria-label="Increase quantity"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:bg-white hover:shadow-2xs disabled:opacity-40 transition-all"
                      >
                        <i className="fa-solid fa-plus text-xs"></i>
                      </button>
                    </div>

                    <div className="text-right tabular-nums">
                      <span className="text-base sm:text-lg font-bold text-slate-900">
                        {item.price * item.count} EGP
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside
            aria-live="polite"
            className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5 lg:sticky lg:top-24"
          >
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

            <div className="space-y-3 text-sm border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between text-slate-600">
                <span>Items ({numOfProducts || 0})</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {totalPrice} EGP
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-semibold text-[#0aad0a]">Free</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-slate-900">Total</span>
              <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {totalPrice} EGP
              </span>
            </div>

            <div className="space-y-2.5 pt-1">
              <Link
                to="/payment"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white font-semibold text-sm shadow-xs transition-colors"
              >
                <span>Proceed to Checkout</span>
                <i className="fa-solid fa-arrow-right text-xs"></i>
              </Link>

              <Link
                to="/products"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-sm transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
