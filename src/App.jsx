import React, { Suspense, lazy } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { Oval } from 'react-loader-spinner';

import AuthContextProvider from './components/AuthContextProvider/AuthContextProvider';
import CartContextProvider from './components/CartContextProvider/CartContextProvider';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
import Home from './components/Home/Home';
import Layout from './components/Layout/Layout';
import ProtectedRoutes from './components/ProtectedRoutes/ProtectedRoutes';
import WishListContextProvider from './components/WishListContext/WishListContext';

const AllOrders = lazy(() => import('./components/AllOrders/AllOrders'));
const Brands = lazy(() => import('./components/Brands/Brands'));
const Cart = lazy(() => import('./components/Cart/Cart'));
const Categories = lazy(() => import('./components/Categories/Categories'));
const Login = lazy(() => import('./components/Login/Login'));
const NotFoundPage = lazy(() => import('./components/NotFoundPage/NotFoundPage'));
const Payment = lazy(() => import('./components/Payment/Payment'));
const ProductDetails = lazy(() => import('./components/ProductDetails/ProductDetails'));
const Products = lazy(() => import('./components/Products/Products'));
const Register = lazy(() => import('./components/Register/Register'));
const WishList = lazy(() => import('./components/WishList/WishList'));

const client = new QueryClient();

function PageFallback() {
  return (
    <div className="flex justify-center items-center min-h-[45vh]">
      <Oval
        height={44}
        width={44}
        color="#0aad0a"
        secondaryColor="#bbf7d0"
        strokeWidth={3}
        strokeWidthSecondary={3}
        visible={true}
        ariaLabel="Loading page"
      />
    </div>
  );
}

function withSuspense(element) {
  return <Suspense fallback={<PageFallback />}>{element}</Suspense>;
}

export default function App() {
  const router = createBrowserRouter([
    {
      path: '',
      element: <Layout />,
      children: [
        { path: '', element: <Home /> },
        { path: 'products', element: withSuspense(<Products />) },
        { path: 'products/:id', element: withSuspense(<ProductDetails />) },
        { path: 'ProductDetails/:id', element: withSuspense(<ProductDetails />) },
        { path: 'categories', element: withSuspense(<Categories />) },
        {
          path: 'categories/:slug',
          element: withSuspense(<Products filterType="category" />),
        },
        { path: 'brands', element: withSuspense(<Brands />) },
        {
          path: 'brands/:slug',
          element: withSuspense(<Products filterType="brand" />),
        },
        {
          path: 'wishlist',
          element: withSuspense(
            <ProtectedRoutes>
              <WishList />
            </ProtectedRoutes>
          ),
        },
        {
          path: 'wishList',
          element: <Navigate to="/wishlist" replace />,
        },
        {
          path: 'orders',
          element: withSuspense(
            <ProtectedRoutes>
              <AllOrders />
            </ProtectedRoutes>
          ),
        },
        {
          path: 'allorders',
          element: withSuspense(
            <ProtectedRoutes>
              <AllOrders />
            </ProtectedRoutes>
          ),
        },
        {
          path: 'cart',
          element: withSuspense(
            <ProtectedRoutes>
              <Cart />
            </ProtectedRoutes>
          ),
        },
        {
          path: 'payment',
          element: withSuspense(
            <ProtectedRoutes>
              <Payment />
            </ProtectedRoutes>
          ),
        },
        { path: 'login', element: withSuspense(<Login />) },
        { path: 'register', element: withSuspense(<Register />) },
        { path: '*', element: withSuspense(<NotFoundPage />) },
      ],
    },
  ]);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={client}>
        <AuthContextProvider>
          <CartContextProvider>
            <WishListContextProvider>
              <RouterProvider router={router} />
              <Toaster
                position="top-center"
                toastOptions={{
                  duration: 2800,
                  style: {
                    borderRadius: '12px',
                    background: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '14px',
                    fontWeight: 500,
                    padding: '10px 16px',
                  },
                  success: {
                    iconTheme: {
                      primary: '#0aad0a',
                      secondary: '#ffffff',
                    },
                  },
                }}
              />
            </WishListContextProvider>
          </CartContextProvider>
        </AuthContextProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
