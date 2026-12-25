import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { API_ENDPOINTS } from '../../constants/api';
import apiClient from '../../constants/httpClient';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';

async function getBrands() {
  const firstPage = await apiClient.get(API_ENDPOINTS.BRANDS, {
    params: { limit: 40, page: 1 },
  });

  const numberOfPages = firstPage?.data?.metadata?.numberOfPages || 1;
  if (numberOfPages <= 1) {
    return firstPage.data;
  }

  const pageRequests = [];
  for (let page = 2; page <= numberOfPages; page += 1) {
    pageRequests.push(
      apiClient.get(API_ENDPOINTS.BRANDS, {
        params: { limit: 40, page },
      })
    );
  }

  const remaining = await Promise.all(pageRequests);
  return {
    ...firstPage.data,
    data: [
      ...(firstPage.data?.data || []),
      ...remaining.flatMap((res) => res?.data?.data || []),
    ],
  };
}

export default function Brands() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['brands'],
    queryFn: getBrands,
  });

  const brands = data?.data || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Featured Brands
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse authentic products from your favorite global and local brands
          </p>
        </div>
        {!isLoading && brands.length > 0 ? (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 self-start sm:self-auto tabular-nums">
            {brands.length} brands
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 animate-pulse"
            >
              <div className="h-36 bg-slate-100 rounded-xl"></div>
              <div className="h-5 w-1/2 mx-auto bg-slate-200 rounded"></div>
              <div className="h-9 w-28 mx-auto bg-slate-200 rounded-xl"></div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center max-w-lg mx-auto space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <i className="fa-solid fa-circle-exclamation text-xl"></i>
          </div>
          <h2 className="text-lg font-bold text-slate-900">Failed to load brands</h2>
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
      ) : brands.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <h2 className="text-lg font-bold text-slate-900">No brands found</h2>
          <p className="text-sm text-slate-500">Please try again later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {brands.map((brand) => (
            <Link
              key={brand._id}
              to={`/brands/${brand.slug}`}
              className="group bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-lg hover:shadow-slate-200/60 hover:border-emerald-200 transition-all duration-300 overflow-hidden flex flex-col p-5"
            >
              <div className="h-36 rounded-xl bg-slate-50/70 border border-slate-100 flex items-center justify-center p-4 overflow-hidden">
                <ImageWithFallback
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                  src={brand.image}
                  alt={brand.name}
                  fallbackLabel="Brand"
                />
              </div>
              <div className="pt-4 text-center space-y-2 mt-auto">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#0aad0a] transition-colors">
                  {brand.name}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0aad0a]">
                  <span>View Products</span>
                  <i className="fa-solid fa-arrow-right text-[11px] group-hover:translate-x-1 transition-transform"></i>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
