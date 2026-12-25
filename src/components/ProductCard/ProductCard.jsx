import React, { useContext, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import { WishListContext } from '../../context/WishListContext';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';

export default function ProductCard({ product }) {
  const { userToken } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const { addToWishlist, isInWishlist, removeFromWishlist } =
    useContext(WishListContext);

  const navigate = useNavigate();
  const location = useLocation();

  const [isAdding, setIsAdding] = useState(false);
  const [isTogglingWish, setIsTogglingWish] = useState(false);

  const inWishlist = isInWishlist(product._id);
  const hasDiscount =
    product.priceAfterDiscount && product.priceAfterDiscount < product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.priceAfterDiscount) / product.price) * 100
      )
    : 0;
  const detailPath = `/products/${product._id}`;

  async function handleAddToCart() {
    if (!userToken) {
      toast.error('Please sign in to add items to your cart');
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }

    if (isAdding) return;
    setIsAdding(true);
    try {
      const success = await addToCart(product._id);
      if (success) {
        toast.success('Product added to cart');
      } else {
        toast.error('Could not add product to cart');
      }
    } finally {
      setIsAdding(false);
    }
  }

  async function handleToggleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();

    if (!userToken) {
      toast.error('Please sign in to save items to your wishlist');
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }

    if (isTogglingWish) return;
    setIsTogglingWish(true);
    try {
      if (inWishlist) {
        await removeFromWishlist(product._id);
      } else {
        await addToWishlist(product._id);
      }
    } finally {
      setIsTogglingWish(false);
    }
  }

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg hover:shadow-slate-200/60 hover:border-emerald-200 transition-all duration-300 flex flex-col overflow-hidden">
      <div className="relative aspect-square bg-slate-50 overflow-hidden p-4">
        <Link to={detailPath} className="block w-full h-full">
          <ImageWithFallback
            src={product.imageCover}
            alt={product.title}
            fallbackLabel="Product"
            loading="lazy"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {hasDiscount ? (
          <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500 text-white shadow-xs">
            -{discountPercent}%
          </span>
        ) : null}

        <button
          type="button"
          onClick={handleToggleWishlist}
          disabled={isTogglingWish}
          aria-pressed={inWishlist}
          aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center border shadow-xs backdrop-blur-xs transition-all duration-200 ${
            inWishlist
              ? 'bg-rose-50 border-rose-200 text-rose-500'
              : 'bg-white/90 border-slate-200/80 text-slate-500 hover:text-rose-500 hover:border-rose-200'
          }`}
        >
          <i
            className={`${
              inWishlist ? 'fa-solid' : 'fa-regular'
            } fa-heart text-sm`}
          ></i>
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <Link to={detailPath} className="flex-1">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0aad0a] truncate">
              {product.category?.name || 'Product'}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 shrink-0 tabular-nums">
              <i className="fa-solid fa-star text-amber-400 text-[11px]"></i>
              {product.ratingsAverage}
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-semibold text-slate-800 group-hover:text-[#0aad0a] line-clamp-2 leading-snug transition-colors">
            {product.title}
          </h3>
        </Link>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2 flex-wrap tabular-nums">
            <span className="text-base sm:text-lg font-bold text-slate-900">
              {hasDiscount ? product.priceAfterDiscount : product.price} EGP
            </span>
            {hasDiscount ? (
              <span className="text-xs text-slate-400 line-through">
                {product.price} EGP
              </span>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isAdding || product.quantity === 0}
          className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold border border-emerald-200 bg-emerald-50/70 text-[#088f08] hover:bg-[#0aad0a] hover:text-white hover:border-[#0aad0a] disabled:opacity-60 transition-all duration-200"
        >
          {isAdding ? (
            <>
              <i className="fa-solid fa-spinner fa-spin text-xs"></i>
              <span>Adding...</span>
            </>
          ) : product.quantity === 0 ? (
            <span>Out of Stock</span>
          ) : (
            <>
              <i className="fa-solid fa-cart-plus text-xs"></i>
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
