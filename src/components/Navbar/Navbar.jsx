import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.svg';
import { APP_CONFIG } from '../../constants/api';
import { getUserIdFromToken } from '../../constants/jwt';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import { WishListContext } from '../../context/WishListContext';

function NavLinkItem({ to, isActive, children }) {
  return (
    <Link
      to={to}
      className={`block px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
        isActive
          ? 'text-[#088f08] bg-emerald-50 md:bg-emerald-50/90'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
      }`}
    >
      {children}
    </Link>
  );
}

export default function Navbar() {
  const { numOfProducts, resetCartState } = useContext(CartContext);
  const { wishList } = useContext(WishListContext);
  const { userToken, setUserToken } = useContext(AuthContext);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/orders') {
      return (
        location.pathname === '/orders' ||
        location.pathname === '/allorders'
      );
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  function logOut() {
    const userId = getUserIdFromToken(userToken);
    localStorage.removeItem(APP_CONFIG.TOKEN_KEY);
    localStorage.removeItem(APP_CONFIG.CART_STORAGE_KEY);
    if (userId) {
      localStorage.removeItem(APP_CONFIG.ORDERS_STORAGE_KEY(userId));
    }
    setUserToken(null);
    resetCartState();
    navigate('/');
  }

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 bg-white/95 backdrop-blur-md border-b ${
        isScrolled ? 'border-slate-200 shadow-sm' : 'border-slate-200/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center shrink-0">
            <img src={logo} className="h-7 sm:h-8 w-auto" alt="FreshCart" />
          </Link>

          <ul className="hidden md:flex items-center gap-1">
            <li>
              <NavLinkItem to="/" isActive={isActive('/')}>
                Home
              </NavLinkItem>
            </li>
            <li>
              <NavLinkItem to="/products" isActive={isActive('/products')}>
                Products
              </NavLinkItem>
            </li>
            <li>
              <NavLinkItem to="/categories" isActive={isActive('/categories')}>
                Categories
              </NavLinkItem>
            </li>
            <li>
              <NavLinkItem to="/brands" isActive={isActive('/brands')}>
                Brands
              </NavLinkItem>
            </li>
            {userToken ? (
              <li>
                <NavLinkItem to="/orders" isActive={isActive('/orders')}>
                  Orders
                </NavLinkItem>
              </li>
            ) : null}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3">
            {userToken ? (
              <>
                <Link
                  to="/wishlist"
                  aria-label="Wishlist"
                  className={`relative inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-all duration-200 ${
                    isActive('/wishlist')
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50/50'
                  }`}
                >
                  <i
                    className={`${
                      wishList?.length > 0 ? 'fa-solid text-rose-500' : 'fa-regular'
                    } fa-heart text-base`}
                  ></i>
                  {wishList?.length > 0 ? (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 flex items-center justify-center text-[11px] font-bold text-white bg-rose-500 rounded-full ring-2 ring-white tabular-nums">
                      {wishList.length}
                    </span>
                  ) : null}
                </Link>

                <Link
                  to="/cart"
                  aria-label="Shopping Cart"
                  className={`relative inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-all duration-200 ${
                    isActive('/cart')
                      ? 'bg-emerald-50 border-emerald-200 text-[#088f08]'
                      : 'bg-slate-50 border-slate-200/80 text-slate-700 hover:text-[#0aad0a] hover:border-emerald-200 hover:bg-emerald-50/50'
                  }`}
                >
                  <i className="fa-solid fa-cart-shopping text-base"></i>
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 flex items-center justify-center text-[11px] font-bold text-white bg-[#0aad0a] rounded-full ring-2 ring-white tabular-nums">
                    {numOfProducts || 0}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={logOut}
                  className="hidden md:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all duration-200"
                >
                  <i className="fa-solid fa-right-from-bracket text-xs"></i>
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isActive('/login')
                      ? 'text-[#088f08] bg-emerald-50'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#0aad0a] hover:bg-[#088f08] shadow-xs transition-colors"
                >
                  Create Account
                </Link>
              </div>
            )}

            <button
              onClick={() => setIsMenuOpen((prev) => !prev)}
              type="button"
              className="inline-flex md:hidden items-center justify-center w-10 h-10 rounded-xl text-slate-600 bg-slate-50 border border-slate-200/80 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              aria-controls="mobile-menu"
              aria-expanded={isMenuOpen}
            >
              <span className="sr-only">Toggle navigation menu</span>
              <i className={`fa-solid ${isMenuOpen ? 'fa-xmark' : 'fa-bars'} text-base`}></i>
            </button>
          </div>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!isMenuOpen}
        aria-hidden={!isMenuOpen}
        className="md:hidden border-t border-slate-100 bg-white"
      >
        <div className="px-4 py-3 space-y-1">
          <NavLinkItem to="/" isActive={isActive('/')}>
            Home
          </NavLinkItem>
          <NavLinkItem to="/products" isActive={isActive('/products')}>
            Products
          </NavLinkItem>
          <NavLinkItem to="/categories" isActive={isActive('/categories')}>
            Categories
          </NavLinkItem>
          <NavLinkItem to="/brands" isActive={isActive('/brands')}>
            Brands
          </NavLinkItem>

          {userToken ? (
            <>
              <NavLinkItem to="/wishlist" isActive={isActive('/wishlist')}>
                Wishlist
              </NavLinkItem>
              <NavLinkItem to="/cart" isActive={isActive('/cart')}>
                Shopping Cart
              </NavLinkItem>
              <NavLinkItem to="/orders" isActive={isActive('/orders')}>
                My Orders
              </NavLinkItem>
              <div className="pt-2 mt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={logOut}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <i className="fa-solid fa-right-from-bracket text-xs"></i>
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2 mt-2 border-t border-slate-100">
              <NavLinkItem to="/login" isActive={isActive('/login')}>
                Sign In
              </NavLinkItem>
              <Link
                to="/register"
                className="block text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0aad0a] hover:bg-[#088f08] transition-colors"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
