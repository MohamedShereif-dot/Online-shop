import React from 'react';
import { Link } from 'react-router-dom';
import errorImg from '../../assets/error.svg';

export default function NotFoundPage() {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-14 text-center max-w-2xl mx-auto space-y-6 shadow-xs">
      <img
        src={errorImg}
        className="max-w-sm w-full mx-auto"
        alt="Page not found"
      />
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Page not found
        </h1>
        <p className="text-sm sm:text-base text-slate-500 max-w-md mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
      </div>
      <div className="flex items-center justify-center gap-3 flex-wrap">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white text-sm font-semibold shadow-xs transition-colors"
        >
          <i className="fa-solid fa-house text-xs"></i>
          <span>Back to Home</span>
        </Link>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-colors"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
