import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import {
  extractCategoriesFromProducts,
  filterAndSortProducts,
} from '../../constants/productFilters';
import { getProducts } from '../../constants/productsService';
import ProductCard from '../ProductCard/ProductCard';

export default function DisplayProducts({
  filterType = null,
  filterSlug = null,
  heading = 'Featured Products',
  subheading = 'Browse our latest collection of customer favorites',
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get('category') || 'all'
  );
  const [sortBy, setSortBy] = useState(
    () => searchParams.get('sort') || 'featured'
  );

  useEffect(() => {
    if (filterType && filterSlug) {
      setSearchTerm('');
      setSelectedCategory('all');
      setSortBy('featured');
    } else {
      setSearchTerm(searchParams.get('q') || '');
      setSelectedCategory(searchParams.get('category') || 'all');
      setSortBy(searchParams.get('sort') || 'featured');
    }
  }, [filterType, filterSlug, searchParams]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['Products'],
    queryFn: getProducts,
  });

  const allProducts = useMemo(() => data?.data?.data || [], [data]);

  const categories = useMemo(
    () => extractCategoriesFromProducts(allProducts),
    [allProducts]
  );

  const activeFilterLabel = useMemo(() => {
    if (!filterType || !filterSlug) return null;
    const match = allProducts.find((product) =>
      filterType === 'category'
        ? product.category?.slug === filterSlug
        : product.brand?.slug === filterSlug
    );
    if (filterType === 'category') {
      return match?.category?.name || filterSlug.replace(/-/g, ' ');
    }
    return match?.brand?.name || filterSlug.replace(/-/g, ' ');
  }, [allProducts, filterType, filterSlug]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(allProducts, {
        filterType,
        filterSlug,
        selectedCategory,
        searchTerm,
        sortBy,
      }),
    [allProducts, filterType, filterSlug, selectedCategory, searchTerm, sortBy]
  );

  const updateUrlFilters = (nextValues) => {
    if (filterType && filterSlug) return;
    const nextParams = new URLSearchParams();
    if (nextValues.q?.trim()) nextParams.set('q', nextValues.q.trim());
    if (nextValues.category && nextValues.category !== 'all') {
      nextParams.set('category', nextValues.category);
    }
    if (nextValues.sort && nextValues.sort !== 'featured') {
      nextParams.set('sort', nextValues.sort);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    updateUrlFilters({ q: value, category: selectedCategory, sort: sortBy });
  };

  const handleCategoryChange = (slug) => {
    setSelectedCategory(slug);
    updateUrlFilters({ q: searchTerm, category: slug, sort: sortBy });
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    updateUrlFilters({ q: searchTerm, category: selectedCategory, sort: value });
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSortBy('featured');
    if (!filterType) {
      setSearchParams({}, { replace: true });
    }
  };

  if (isLoading) {
    return (
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-7 w-48 bg-slate-200 rounded-lg animate-pulse"></div>
            <div className="h-4 w-72 bg-slate-200 rounded-md animate-pulse"></div>
          </div>
          <div className="h-11 w-full sm:w-80 bg-slate-200 rounded-xl animate-pulse"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4 animate-pulse"
            >
              <div className="aspect-square bg-slate-200 rounded-xl"></div>
              <div className="space-y-2">
                <div className="h-3 w-1/3 bg-slate-200 rounded"></div>
                <div className="h-4 w-5/6 bg-slate-200 rounded"></div>
                <div className="h-5 w-1/2 bg-slate-200 rounded mt-3"></div>
                <div className="h-10 w-full bg-slate-200 rounded-xl mt-2"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center max-w-lg mx-auto my-8 space-y-4 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <i className="fa-solid fa-circle-exclamation text-xl"></i>
        </div>
        <h3 className="text-lg font-bold text-slate-900">Unable to load products</h3>
        <p className="text-sm text-slate-500">
          Something went wrong while fetching the catalog. Please try again.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold transition-colors"
        >
          <i className="fa-solid fa-rotate-right text-xs"></i>
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          {filterType && filterSlug ? (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
              <Link to="/" className="hover:text-[#0aad0a] transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link
                to={filterType === 'category' ? '/categories' : '/brands'}
                className="hover:text-[#0aad0a] transition-colors capitalize"
              >
                {filterType === 'category' ? 'Categories' : 'Brands'}
              </Link>
              <span>/</span>
              <span className="text-slate-800 capitalize">{activeFilterLabel}</span>
            </div>
          ) : null}

          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight capitalize">
              {activeFilterLabel || heading}
            </h2>
            <span
              aria-live="polite"
              className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 tabular-nums"
            >
              {filteredProducts.length} items
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">{subheading}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <label htmlFor="product-search" className="sr-only">
              Search products and brands
            </label>
            <i className="fa-solid fa-magnifying-glass text-slate-400 text-sm absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            <input
              id="product-search"
              type="text"
              placeholder="Search products, brands..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
            />
            {searchTerm ? (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <i className="fa-solid fa-xmark text-sm"></i>
              </button>
            ) : null}
          </div>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
            className="px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {filterType && filterSlug ? (
        <div className="flex items-center justify-between gap-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl px-4 py-2.5 text-sm">
          <span className="text-slate-700">
            Filtered by {filterType}:{' '}
            <strong className="text-slate-900 capitalize">{activeFilterLabel}</strong>
          </span>
          <Link
            to="/products"
            className="font-semibold text-[#088f08] hover:underline shrink-0"
          >
            Show All Products
          </Link>
        </div>
      ) : categories.length > 0 ? (
        <div
          role="group"
          aria-label="Filter by category"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            aria-pressed={selectedCategory === 'all'}
            onClick={() => handleCategoryChange('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === 'all'
                ? 'bg-[#0aad0a] text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300 hover:text-[#088f08]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              aria-pressed={selectedCategory === cat.slug}
              onClick={() => handleCategoryChange(cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.slug
                  ? 'bg-[#0aad0a] text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300 hover:text-[#088f08]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      ) : null}

      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <i className="fa-solid fa-box-open text-xl"></i>
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900">No products found</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              {filterType
                ? 'No products matched this collection in the current catalog.'
                : 'Try adjusting your search term or category filter.'}
            </p>
          </div>
          {filterType ? (
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold transition-colors"
            >
              Browse All Products
            </Link>
          ) : (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
