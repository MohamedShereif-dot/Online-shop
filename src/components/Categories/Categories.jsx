import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { API_ENDPOINTS } from '../../constants/api';
import apiClient from '../../constants/httpClient';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';

async function getCategories() {
  const response = await apiClient.get(API_ENDPOINTS.CATEGORIES);
  return response.data;
}

export default function Categories() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const categories = data?.data || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Shop by Category
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Explore our product departments to find what you need faster
          </p>
        </div>
        {!isLoading && categories.length > 0 ? (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 self-start sm:self-auto tabular-nums">
            {categories.length} categories
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
            >
              <div className="h-48 bg-slate-200"></div>
              <div className="p-5 space-y-3">
                <div className="h-5 w-2/3 bg-slate-200 rounded"></div>
                <div className="h-4 w-full bg-slate-200 rounded"></div>
                <div className="h-9 w-32 bg-slate-200 rounded-xl mt-2"></div>
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center max-w-lg mx-auto space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <i className="fa-solid fa-circle-exclamation text-xl"></i>
          </div>
          <h2 className="text-lg font-bold text-slate-900">Failed to load categories</h2>
          <p className="text-sm text-slate-500">
            {error?.message || 'Please check your connection and try again.'}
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
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <h2 className="text-lg font-bold text-slate-900">No categories available</h2>
          <p className="text-sm text-slate-500">Please check back again soon.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {categories.map((category) => (
            <Link
              key={category._id}
              to={`/categories/${category.slug}`}
              className="group bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-lg hover:shadow-slate-200/60 hover:border-emerald-200 transition-all duration-300 overflow-hidden flex flex-col"
            >
              <div className="relative h-52 bg-slate-100 overflow-hidden">
                <ImageWithFallback
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  src={category.image}
                  alt={category.name}
                  fallbackLabel="Category"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-[#0aad0a] transition-colors">
                    {category.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 line-clamp-2">
                    {category.description || 'Explore curated products in this category'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0aad0a] pt-1">
                  <span>View Products</span>
                  <i className="fa-solid fa-arrow-right text-xs group-hover:translate-x-1 transition-transform"></i>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
