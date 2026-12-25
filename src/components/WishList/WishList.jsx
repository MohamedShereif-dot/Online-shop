import React, { useContext, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { CartContext } from '../../context/CartContext';
import { WishListContext } from '../../context/WishListContext';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';

export default function WishList() {
  const { wishList, removeFromWishlist } = useContext(WishListContext);
  const { addToCart, products: cartProducts } = useContext(CartContext);

  const [addingId, setAddingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const items = Array.isArray(wishList) ? wishList : [];

  const cartProductIds = useMemo(() => {
    const ids = new Set();
    if (Array.isArray(cartProducts)) {
      cartProducts.forEach((entry) => {
        const id =
          typeof entry.product === 'string'
            ? entry.product
            : entry.product?._id || entry.product?.id;
        if (id) ids.add(id);
      });
    }
    return ids;
  }, [cartProducts]);

  async function handleRemoveFromWishlist(wishlistItemId) {
    if (removingId) return;
    setRemovingId(wishlistItemId);
    try {
      await removeFromWishlist(wishlistItemId);
    } finally {
      setRemovingId(null);
    }
  }

  async function addToCartAlert(id) {
    if (addingId) return;
    setAddingId(id);
    try {
      const success = await addToCart(id);
      if (success) {
        toast.success('Product added to cart');
      } else {
        toast.error('An unexpected error occurred');
      }
    } finally {
      setAddingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              My Wishlist
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 tabular-nums">
              {items.length} saved
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Save your favorite items and move them to your cart anytime
          </p>
        </div>

        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0aad0a] hover:text-[#088f08] self-start sm:self-auto"
        >
          <span>Browse More Products</span>
          <i className="fa-solid fa-arrow-right text-xs"></i>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 sm:p-14 text-center space-y-5 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <i className="fa-regular fa-heart text-2xl"></i>
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-xl font-bold text-slate-900">Your wishlist is empty</h2>
            <p className="text-sm text-slate-500">
              Tap the heart icon on any product while browsing to save it here for later.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold shadow-xs transition-colors"
          >
            <span>Discover Products</span>
            <i className="fa-solid fa-arrow-right text-xs"></i>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item) => {
            const itemId = item._id || item.id;
            const isAdding = addingId === itemId;
            const isRemoving = removingId === itemId;
            const isInCart = cartProductIds.has(itemId);
            const detailPath = `/products/${itemId}`;

            return (
              <article
                key={itemId}
                className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg hover:border-emerald-200 transition-all duration-300 flex flex-col overflow-hidden"
              >
                <div className="relative aspect-square bg-slate-50 p-4 overflow-hidden">
                  <Link to={detailPath} className="block w-full h-full">
                    <ImageWithFallback
                      src={item.imageCover}
                      alt={item.title}
                      fallbackLabel="Product"
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {isInCart ? (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-100 text-[#088f08]">
                      In Cart
                    </span>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => handleRemoveFromWishlist(itemId)}
                    disabled={isRemoving}
                    aria-label="Remove from wishlist"
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-slate-200/80 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 shadow-xs flex items-center justify-center transition-all"
                  >
                    <i
                      className={`fa-solid ${
                        isRemoving ? 'fa-spinner fa-spin' : 'fa-trash-can'
                      } text-xs`}
                    ></i>
                  </button>
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <Link to={detailPath} className="flex-1">
                    {item.category?.name ? (
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0aad0a]">
                        {item.category.name}
                      </span>
                    ) : null}
                    <h2 className="text-sm sm:text-base font-semibold text-slate-900 group-hover:text-[#0aad0a] line-clamp-2 mt-1 transition-colors">
                      {item.title}
                    </h2>
                  </Link>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-base sm:text-lg font-bold text-slate-900 tabular-nums">
                      {item.price} EGP
                    </span>
                    {item.ratingsAverage ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 tabular-nums">
                        <i className="fa-solid fa-star text-amber-400"></i>
                        {item.ratingsAverage}
                      </span>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCartAlert(itemId)}
                    disabled={isAdding}
                    className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-[#0aad0a] hover:bg-[#088f08] text-white disabled:opacity-60 transition-colors"
                  >
                    {isAdding ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin text-xs"></i>
                        <span>Adding...</span>
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-cart-plus text-xs"></i>
                        <span>{isInCart ? 'Add Another' : 'Add to Cart'}</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
