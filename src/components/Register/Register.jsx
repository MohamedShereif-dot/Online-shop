import React, { useContext, useState } from 'react';
import { useFormik } from 'formik';
import toast from 'react-hot-toast';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import * as YUP from 'yup';
import logo from '../../assets/logo.svg';
import { API_ENDPOINTS } from '../../constants/api';
import apiClient from '../../constants/httpClient';
import { AuthContext } from '../../context/AuthContext';

export default function Register() {
  const { userToken } = useContext(AuthContext);
  const [errMessage, setErrMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showRePassword, setShowRePassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  async function handleRegister(values) {
    setErrMessage(null);
    setIsLoading(true);
    try {
      const res = await apiClient.post(API_ENDPOINTS.SIGNUP, values);
      if (res.data.message === 'success') {
        toast.success('Account created successfully! Please sign in.');
        navigate('/login', { state: location.state });
      } else {
        setErrMessage(res.data.message || 'Registration failed');
      }
    } catch (error) {
      setErrMessage(
        error.response?.data?.message || 'An unexpected error occurred'
      );
    } finally {
      setIsLoading(false);
    }
  }

  const validationSchema = YUP.object().shape({
    name: YUP.string()
      .min(3, 'Name must be at least 3 characters')
      .max(25, 'Name must be at most 25 characters')
      .required('Full name is required'),
    email: YUP.string().email('Enter a valid email').required('Email is required'),
    password: YUP.string()
      .min(6, 'Password must be at least 6 characters')
      .max(30, 'Password must be at most 30 characters')
      .required('Password is required'),
    rePassword: YUP.string()
      .oneOf([YUP.ref('password')], 'Passwords do not match')
      .required('Please confirm your password'),
    phone: YUP.string()
      .matches(/^01[0125][0-9]{8}$/, 'Please enter a valid Egyptian phone number')
      .required('Phone number is required'),
  });

  const registerForm = useFormik({
    initialValues: {
      name: '',
      email: '',
      password: '',
      rePassword: '',
      phone: '',
    },
    onSubmit: handleRegister,
    validationSchema,
  });

  if (userToken) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <div className="max-w-md w-full mx-auto py-4 sm:py-6">
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <img src={logo} alt="FreshCart" className="h-7 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Create your account
          </h1>
          <p className="text-sm text-slate-500">
            Join FreshCart for fast shopping, wishlists, and order tracking
          </p>
        </div>

        {errMessage ? (
          <div
            className="flex items-center gap-2.5 p-3.5 text-sm text-rose-700 rounded-xl bg-rose-50 border border-rose-200"
            role="alert"
          >
            <i className="fa-solid fa-circle-exclamation shrink-0"></i>
            <span className="font-medium">{errMessage}</span>
          </div>
        ) : null}

        <form className="space-y-4" onSubmit={registerForm.handleSubmit}>
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="e.g. Ahmed Mohamed"
              value={registerForm.values.name}
              onChange={registerForm.handleChange}
              onBlur={registerForm.handleBlur}
              className="w-full px-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
            />
            {registerForm.errors.name && registerForm.touched.name ? (
              <p className="text-rose-600 text-xs font-medium mt-1.5">
                {registerForm.errors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="you@example.com"
              value={registerForm.values.email}
              onChange={registerForm.handleChange}
              onBlur={registerForm.handleBlur}
              className="w-full px-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
            />
            {registerForm.errors.email && registerForm.touched.email ? (
              <p className="text-rose-600 text-xs font-medium mt-1.5">
                {registerForm.errors.email}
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
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                placeholder="e.g. Fresh1234"
                value={registerForm.values.password}
                onChange={registerForm.handleChange}
                onBlur={registerForm.handleBlur}
                className="w-full pl-4 pr-10 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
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
            {registerForm.errors.password && registerForm.touched.password ? (
              <p className="text-rose-600 text-xs font-medium mt-1.5">
                {registerForm.errors.password}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="rePassword"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showRePassword ? 'text' : 'password'}
                id="rePassword"
                name="rePassword"
                placeholder="Re-enter password"
                value={registerForm.values.rePassword}
                onChange={registerForm.handleChange}
                onBlur={registerForm.handleBlur}
                className="w-full pl-4 pr-10 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowRePassword((prev) => !prev)}
                aria-label={showRePassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <i className={`fa-regular ${showRePassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
              </button>
            </div>
            {registerForm.errors.rePassword && registerForm.touched.rePassword ? (
              <p className="text-rose-600 text-xs font-medium mt-1.5">
                {registerForm.errors.rePassword}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              placeholder="01XXXXXXXXX"
              value={registerForm.values.phone}
              onChange={registerForm.handleChange}
              onBlur={registerForm.handleBlur}
              className="w-full px-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#0aad0a] transition-all"
            />
            {registerForm.errors.phone && registerForm.touched.phone ? (
              <p className="text-rose-600 text-xs font-medium mt-1.5">
                {registerForm.errors.phone}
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
                <span>Creating account...</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 pt-2 border-t border-slate-100">
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-[#0aad0a] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
