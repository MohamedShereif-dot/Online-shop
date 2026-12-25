import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Slider from 'react-slick';
import { API_ENDPOINTS } from '../../constants/api';
import apiClient from '../../constants/httpClient';
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback';

function fetchCategories() {
  return apiClient.get(API_ENDPOINTS.CATEGORIES);
}

function CategoryArrow({ direction, onClick }) {
  const isNext = direction === 'next';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isNext ? 'Next categories' : 'Previous categories'}
      className={`flex items-center justify-center w-8 h-8 rounded-full bg-white/95 hover:bg-white text-slate-700 hover:text-[#0aad0a] shadow-md border border-slate-200/80 absolute top-[42%] -translate-y-1/2 z-10 transition-all ${
        isNext ? 'right-1' : 'left-1'
      }`}
    >
      <i className={`fa-solid ${isNext ? 'fa-chevron-right' : 'fa-chevron-left'} text-xs`}></i>
    </button>
  );
}

export default function CategorySlider() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['getCategories'],
    queryFn: fetchCategories,
  });

  const categories = data?.data?.data || [];

  const settings = {
    dots: true,
    infinite: categories.length > 6,
    speed: 500,
    slidesToShow: 6,
    slidesToScroll: 2,
    autoplay: true,
    autoplaySpeed: 3200,
    pauseOnHover: true,
    pauseOnFocus: true,
    arrows: categories.length > 2,
    nextArrow: <CategoryArrow direction="next" />,
    prevArrow: <CategoryArrow direction="prev" />,
    responsive: [
      { breakpoint: 1280, settings: { slidesToShow: 5, slidesToScroll: 2 } },
      { breakpoint: 1024, settings: { slidesToShow: 4, slidesToScroll: 2 } },
      { breakpoint: 768, settings: { slidesToShow: 3, slidesToScroll: 1 } },
      { breakpoint: 480, settings: { slidesToShow: 2, slidesToScroll: 1 } },
    ],
  };

  return (
    <section aria-label="Shop by category" className="category-slider space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Shop by Category
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Explore popular departments curated for you
          </p>
        </div>
        <Link
          to="/categories"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0aad0a] hover:text-[#088f08] transition-colors shrink-0"
        >
          <span>View All</span>
          <i className="fa-solid fa-arrow-right text-xs"></i>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/80 p-3 space-y-3 animate-pulse"
            >
              <div className="w-full h-32 sm:h-36 bg-slate-200 rounded-xl"></div>
              <div className="h-4 bg-slate-200 rounded-md w-2/3 mx-auto"></div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <i className="fa-solid fa-circle-exclamation text-rose-500"></i>
            <span>Could not load categories right now.</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-[#088f08] hover:bg-emerald-100 text-xs font-semibold transition-colors"
          >
            <i className="fa-solid fa-rotate-right"></i>
            <span>Retry</span>
          </button>
        </div>
      ) : (
        <div className="relative">
          <Slider {...settings} className="w-full">
            {categories.map((category) => (
              <div key={category._id}>
                <Link
                  to={`/categories/${category.slug}`}
                  className="group block bg-white rounded-2xl border border-slate-200/80 p-2.5 shadow-xs hover:shadow-md hover:border-emerald-200 transition-all duration-300"
                >
                  <div className="overflow-hidden rounded-xl bg-slate-100 h-32 sm:h-36">
                    <ImageWithFallback
                      src={category.image}
                      alt={category.name}
                      fallbackLabel="Category"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="mt-2.5 mb-1 text-center text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#0aad0a] truncate px-1 transition-colors">
                    {category.name}
                  </h3>
                </Link>
              </div>
            ))}
          </Slider>
        </div>
      )}
    </section>
  );
}
