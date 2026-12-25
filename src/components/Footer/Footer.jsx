import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.svg';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-100">
          <div className="md:col-span-5 space-y-3">
            <Link to="/" className="inline-block">
              <img src={logo} alt="FreshCart" className="h-7" />
            </Link>
            <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
              Your everyday online store for fresh essentials, electronics, fashion, and lifestyle favorites delivered right to your door.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Shop
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-[#0aad0a] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-[#0aad0a] transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-[#0aad0a] transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/brands" className="hover:text-[#0aad0a] transition-colors">
                  Brands
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Account & Orders
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/cart" className="hover:text-[#0aad0a] transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#0aad0a] transition-colors">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-[#0aad0a] transition-colors">
                  My Orders
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} FreshCart. All rights reserved.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <i className="fa-solid fa-shield-halved text-[#0aad0a]"></i>
              Secure Checkout
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <i className="fa-solid fa-truck-fast text-[#0aad0a]"></i>
              Fast Delivery
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <i className="fa-solid fa-money-bill-wave text-[#0aad0a]"></i>
              Cash &amp; Card
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
