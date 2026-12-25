import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { API_ENDPOINTS } from '../../constants/api';
import apiClient from '../../constants/httpClient';
import { getProducts } from '../../constants/productsService';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import { WishListContext } from '../../context/WishListContext';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';
import ProductCard from '../ProductCard/ProductCard';

function fetchProductDetails(id) {
  return apiClient.get(API_ENDPOINTS.PRODUCT_DETAILS(id));
}

export default function ProductDetails() {
  const { userToken } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const { addToWishlist, isInWishlist, removeFromWishlist } =
    useContext(WishListContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedImage, setSelectedImage] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isTogglingWish, setIsTogglingWish] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['productDetails', id],
    queryFn: () => fetchProductDetails(id),
  });

  const { data: productsData, isLoading: productsIsLoading } = useQuery({
    queryKey: ['Products'],
    queryFn: getProducts,
  });

  const product = data?.data?.data;

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const unique = new Set([product.imageCover, ...(product.images || [])].filter(Boolean));
    return Array.from(unique);
  }, [product]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const activeImage = galleryImages.includes(selectedImage)
    ? selectedImage
    : product?.imageCover;

  const relatedProducts = useMemo(() => {
    const list = productsData?.data?.data || [];
    if (!product) return [];
    const others = list.filter((item) => item._id !== product._id);
    const sameCategory = others.filter(
      (item) => item.category?._id === product.category?._id
    );
    return (sameCategory.length >= 4 ? sameCategory : others).slice(0, 4);
  }, [productsData, product]);

  async function handleAddToCart() {
    if (!product) return;
    if (!userToken) {
      toast.error('Please sign in to add items to your cart');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (isAdding || product.quantity === 0) return;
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

  async function handleToggleWishlist() {
    if (!product) return;
    if (!userToken) {
      toast.error('Please sign in to save items to your wishlist');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (isTogglingWish) return;
    setIsTogglingWish(true);
    try {
      if (isInWishlist(product._id)) {
        await removeFromWishlist(product._id);
      } else {
        await addToWishlist(product._id);
      }
    } finally {
      setIsTogglingWish(false);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-10">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
          <div className="lg:col-span-5 aspect-square bg-slate-200 rounded-2xl"></div>
          <div className="lg:col-span-7 space-y-4 py-4">
            <div className="h-4 w-32 bg-slate-200 rounded"></div>
            <div className="h-8 w-3/4 bg-slate-200 rounded"></div>
            <div className="h-20 w-full bg-slate-200 rounded"></div>
            <div className="h-10 w-40 bg-slate-200 rounded"></div>
            <div className="h-12 w-full bg-slate-200 rounded-xl mt-6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center max-w-lg mx-auto space-y-4 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <i className="fa-solid fa-triangle-exclamation text-xl"></i>
        </div>
        <h2 className="text-xl font-bold text-slate-900">Product not found</h2>
        <p className="text-sm text-slate-500">
          We couldn&apos;t load this product right now.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Retry
          </button>
          <Link
            to="/products"
            className="px-5 py-2 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold"
          >
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const inWishlist = isInWishlist(product._id);
  const hasDiscount =
    product.priceAfterDiscount && product.priceAfterDiscount < product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.priceAfterDiscount) / product.price) * 100
      )
    : 0;

  return (
    <div className="space-y-12">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 min-w-0"
      >
        <Link to="/" className="hover:text-[#0aad0a] transition-colors shrink-0">
          Home
        </Link>
        <span className="shrink-0">/</span>
        <Link
          to="/products"
          className="hover:text-[#0aad0a] transition-colors shrink-0"
        >
          Products
        </Link>
        {product.category?.slug ? (
          <>
            <span className="shrink-0">/</span>
            <Link
              to={`/categories/${product.category.slug}`}
              className="hover:text-[#0aad0a] transition-colors shrink-0"
            >
              {product.category.name}
            </Link>
          </>
        ) : null}
        <span className="shrink-0">/</span>
        <span className="text-slate-800 font-medium truncate min-w-0">
          {product.title}
        </span>
      </nav>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="relative aspect-square bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden flex items-center justify-center p-6">
              <ImageWithFallback
                src={activeImage}
                alt={product.title}
                fallbackLabel="Product"
                className="w-full h-full object-contain"
              />
              {hasDiscount ? (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold bg-rose-500 text-white shadow-xs">
                  Save {discountPercent}%
                </span>
              ) : null}
            </div>

            {galleryImages.length > 1 ? (
              <div
                role="group"
                aria-label="Product gallery thumbnails"
                className="flex items-center gap-2.5 overflow-x-auto pb-1"
              >
                {galleryImages.map((imgUrl, idx) => {
                  const isSelected = activeImage === imgUrl;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      aria-label={`View image ${idx + 1} of ${galleryImages.length}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedImage(imgUrl)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 bg-slate-50 p-1.5 shrink-0 overflow-hidden transition-all ${
                        isSelected
                          ? 'border-[#0aad0a] ring-2 ring-emerald-500/20'
                          : 'border-slate-200 hover:border-slate-300 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <ImageWithFallback
                        src={imgUrl}
                        alt={`${product.title} view ${idx + 1}`}
                        fallbackLabel="Product"
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-7 flex flex-col space-y-5">
            <div className="flex items-center gap-2 flex-wrap">
              {product.category?.name ? (
                <Link
                  to={`/categories/${product.category.slug}`}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-[#088f08] hover:bg-emerald-100 transition-colors"
                >
                  {product.category.name}
                </Link>
              ) : null}
              {product.brand?.name ? (
                <Link
                  to={`/brands/${product.brand.slug}`}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  {product.brand.name}
                </Link>
              ) : null}
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  product.quantity > 0
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {product.quantity > 0
                  ? `In Stock (${product.quantity})`
                  : 'Out of Stock'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
              {product.title}
            </h1>

            <div className="flex items-center gap-4 text-sm text-slate-600 flex-wrap">
              <div className="inline-flex items-center gap-1.5 font-semibold text-slate-800 tabular-nums">
                <i className="fa-solid fa-star text-amber-400"></i>
                <span>{product.ratingsAverage}</span>
                {product.ratingsQuantity ? (
                  <span className="text-slate-400 font-normal">
                    ({product.ratingsQuantity} reviews)
                  </span>
                ) : null}
              </div>
              {product.sold ? (
                <span className="text-slate-400">
                  &bull; <span className="text-slate-600 font-medium">{product.sold}</span> sold
                </span>
              ) : null}
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-baseline gap-3 flex-wrap tabular-nums">
              <span className="text-3xl font-extrabold text-slate-900">
                {hasDiscount ? product.priceAfterDiscount : product.price} EGP
              </span>
              {hasDiscount ? (
                <>
                  <span className="text-base text-slate-400 line-through">
                    {product.price} EGP
                  </span>
                  <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
                    Save {product.price - product.priceAfterDiscount} EGP
                  </span>
                </>
              ) : null}
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {product.description}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding || product.quantity === 0}
                className="flex-1 inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white font-semibold text-sm sm:text-base shadow-sm disabled:opacity-60 transition-all duration-200"
              >
                {isAdding ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    <span>Adding to Cart...</span>
                  </>
                ) : product.quantity === 0 ? (
                  <span>Out of Stock</span>
                ) : (
                  <>
                    <i className="fa-solid fa-cart-plus"></i>
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleWishlist}
                disabled={isTogglingWish}
                aria-pressed={inWishlist}
                className={`inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border font-semibold text-sm transition-all duration-200 ${
                  inWishlist
                    ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-rose-200 hover:text-rose-600 hover:bg-rose-50/40'
                }`}
              >
                <i
                  className={`${inWishlist ? 'fa-solid' : 'fa-regular'} fa-heart`}
                ></i>
                <span>{inWishlist ? 'Saved' : 'Wishlist'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex items-center gap-2.5">
                <i className="fa-solid fa-truck-fast text-[#0aad0a] text-sm"></i>
                <span>Fast doorstep delivery</span>
              </div>
              <div className="flex items-center gap-2.5">
                <i className="fa-solid fa-shield-halved text-[#0aad0a] text-sm"></i>
                <span>Secure online &amp; cash pay</span>
              </div>
              <div className="flex items-center gap-2.5">
                <i className="fa-solid fa-rotate-left text-[#0aad0a] text-sm"></i>
                <span>Easy 14-day returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {productsIsLoading ? (
        <section className="space-y-5">
          <div className="h-7 w-48 bg-slate-200 rounded-lg animate-pulse"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 animate-pulse"
              >
                <div className="aspect-square bg-slate-200 rounded-xl"></div>
                <div className="h-4 w-2/3 bg-slate-200 rounded"></div>
                <div className="h-9 w-full bg-slate-200 rounded-xl"></div>
              </div>
            ))}
          </div>
        </section>
      ) : relatedProducts.length > 0 ? (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Related Products
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Similar picks you might also like
              </p>
            </div>
            <Link
              to="/products"
              className="text-sm font-semibold text-[#0aad0a] hover:text-[#088f08]"
            >
              View All <i className="fa-solid fa-arrow-right text-xs ml-1"></i>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
