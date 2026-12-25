import React, { useContext, useState } from 'react';
import { useFormik } from 'formik';
import toast from 'react-hot-toast';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import * as YUP from 'yup';
import logo from '../../assets/logo.svg';
import { API_ENDPOINTS, APP_CONFIG } from '../../constants/api';
import apiClient from '../../constants/httpClient';
import { AuthContext } from '../../context/AuthContext';

export default function Login() {
  const [errorMessage, setErrorMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { userToken, setUserToken } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const validationSchema = YUP.object().shape({
    email: YUP.string().email('Enter a valid email').required('Email is required'),
    password: YUP.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
  });

  async function handleLogIn(values) {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const res = await apiClient.post(API_ENDPOINTS.SIGNIN, values);
      if (res.data.token) {
        localStorage.setItem(APP_CONFIG.TOKEN_KEY, res.data.token);
        setUserToken(res.data.token);
        toast.success('Welcome back!');
        navigate(redirectTo, { replace: true });
      } else {
        setErrorMessage(res.data.msg || res.data.message || 'Sign in failed');
      }
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.response?.data?.msg ||
          'Invalid email or password'
      );
    } finally {
      setIsLoading(false);
    }
  }

  const logInForm = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    onSubmit: handleLogIn,
    validationSchema,
  });

  if (userToken) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <div className="max-w-md w-full mx-auto py-4 sm:py-8">
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <img src={logo} alt="FreshCart" className="h-7 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-slate-500">
            Sign in to access your cart, wishlist, and orders
          </p>
        </div>

        {errorMessage ? (
          <div
            className="flex items-center gap-2.5 p-3.5 text-sm text-rose-700 rounded-xl bg-rose-50 border border-rose-200"
            role="alert"
          >
            <i className="fa-solid fa-circle-exclamation shrink-0"></i>
            <span className="font-medium">{errorMessage}</span>
          </div>
        ) : null}

        <form className="space-y-4" onSubmit={logInForm.handleSubmit}>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Email Address
            </label>
            <div className="relative">
              <i className="fa-regular fa-envelope text-slate-400 text-sm absolute left-3.5 top-1/2 -translate-y-1/2"></i>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
                onChange={logInForm.handleChange}
                onBlur={logInForm.handleBlur}
                value={logInForm.values.email}
              />
            </div>
            {logInForm.errors.email && logInForm.touched.email ? (
              <p className="text-rose-600 text-xs font-medium mt-1.5">
                {logInForm.errors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <i className="fa-solid fa-lock text-slate-400 text-sm absolute left-3.5 top-1/2 -translate-y-1/2"></i>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
                onChange={logInForm.handleChange}
                onBlur={logInForm.handleBlur}
                value={logInForm.values.password}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
              </button>
            </div>
            {logInForm.errors.password && logInForm.touched.password ? (
              <p className="text-rose-600 text-xs font-medium mt-1.5">
                {logInForm.errors.password}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-[#0aad0a] hover:bg-[#088f08] text-white font-semibold text-sm shadow-xs disabled:opacity-60 transition-all flex items-center justify-center gap-2 mt-2"
          >
            {isLoading ? (
              <>
                <i className="fa-solid fa-spinner fa-spin text-xs"></i>
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 pt-2 border-t border-slate-100">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            state={location.state}
            className="font-semibold text-[#0aad0a] hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
