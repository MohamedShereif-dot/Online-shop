import React from 'react';
import { Link } from 'react-router-dom';
import Slider from 'react-slick';
import first from '../../assets/first.jpg';
import second from '../../assets/second.jpg';
import sliderImage1 from '../../assets/slider-image-1.jpeg';
import sliderImage2 from '../../assets/slider-image-2.jpeg';
import sliderImage3 from '../../assets/slider-image-3.jpeg';

const HERO_SLIDES = [
  {
    id: 'fresh-arrivals',
    image: sliderImage1,
    badge: 'Fresh Arrivals',
    title: 'Everyday Essentials, Delivered Fast',
    description:
      'Shop curated daily picks, electronics, fashion, and pantry staples with reliable doorstep delivery.',
    ctaLabel: 'Shop Now',
    ctaTo: '/products',
  },
  {
    id: 'sweet-deals',
    image: sliderImage2,
    badge: 'Special Offers',
    title: 'Handpicked Favorites & Top Picks',
    description:
      'Discover top-rated products from trusted brands with instant wishlist saving and seamless checkout.',
    ctaLabel: 'Explore Deals',
    ctaTo: '/products?sort=rating',
  },
  {
    id: 'category-spotlight',
    image: sliderImage3,
    badge: 'Curated Collections',
    title: 'Quality Finds Across Every Category',
    description:
      'Browse dozens of categories and leading brands tailored for your everyday lifestyle.',
    ctaLabel: 'Browse Categories',
    ctaTo: '/categories',
  },
];

function SliderArrow({ direction, onClick }) {
  const isNext = direction === 'next';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isNext ? 'Next slide' : 'Previous slide'}
      className={`flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-[#0aad0a] shadow-md border border-slate-200/70 absolute top-1/2 -translate-y-1/2 z-10 transition-all duration-200 ${
        isNext ? 'right-2.5 sm:right-3' : 'left-2.5 sm:left-3'
      }`}
    >
      <i className={`fa-solid ${isNext ? 'fa-chevron-right' : 'fa-chevron-left'} text-xs`}></i>
    </button>
  );
}

export default function MainSlider() {
  const settings = {
    dots: true,
    infinite: true,
    speed: 600,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4500,
    pauseOnHover: true,
    pauseOnFocus: true,
    accessibility: true,
    nextArrow: <SliderArrow direction="next" />,
    prevArrow: <SliderArrow direction="prev" />,
  };

  return (
    <section
      aria-label="Featured promotions"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5"
    >
      <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs bg-white relative">
        <Slider {...settings}>
          {HERO_SLIDES.map((slide) => (
            <div key={slide.id} className="relative h-[300px] sm:h-[360px] lg:h-[400px]">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover object-right"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-white/15 sm:via-white/75 sm:to-transparent flex items-center">
                <div className="p-6 sm:p-10 max-w-md space-y-3 sm:space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-[#088f08]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0aad0a]"></span>
                    {slide.badge}
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                    {slide.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {slide.description}
                  </p>
                  <div className="pt-1">
                    <Link
                      to={slide.ctaTo}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold shadow-sm transition-all duration-200"
                    >
                      <span>{slide.ctaLabel}</span>
                      <i className="fa-solid fa-arrow-right text-xs"></i>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>

      <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
        <Link
          to="/products?q=bag"
          className="group relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs h-[180px] lg:h-[190px] block"
        >
          <img
            src={first}
            alt="Travel luggage and bags"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/25 to-transparent flex flex-col justify-end p-5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              Featured Gear
            </span>
            <h2 className="text-lg font-bold text-white mt-0.5">
              Travel &amp; Everyday Bags
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 group-hover:text-emerald-300 mt-1.5 transition-colors">
              Shop Bags <i className="fa-solid fa-arrow-right text-[10px]"></i>
            </span>
          </div>
        </Link>

        <Link
          to="/categories/electronics"
          className="group relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs h-[180px] lg:h-[190px] block"
        >
          <img
            src={second}
            alt="Electronics and audio equipment"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/25 to-transparent flex flex-col justify-end p-5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              Electronics
            </span>
            <h2 className="text-lg font-bold text-white mt-0.5">
              Tech &amp; Audio Gear
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 group-hover:text-emerald-300 mt-1.5 transition-colors">
              Shop Electronics <i className="fa-solid fa-arrow-right text-[10px]"></i>
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
