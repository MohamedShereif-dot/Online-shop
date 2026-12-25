# FreshCart — Online Shop

A responsive React e-commerce storefront built with Vite, Tailwind CSS, React Router, TanStack React Query, and Axios.

## Features
- Public storefront landing directly on Home (`/`) with featured promotions, category carousel, and live product discovery.
- Search, category filtering, and price/rating sorting synced with URL query parameters.
- Dedicated Category and Brand browse views with product filtering (`/categories/:slug`, `/brands/:slug`).
- Product detail pages featuring image galleries, stock availability, wishlist saving, and related products.
- User authentication (Register, Sign In, JWT expiration validation, multi-tab session sync, and `401` session handling).
- Persistent shopping cart with stock-capped quantity updates, removal, and confirmation-protected cart clearing.
- Checkout flow supporting both Cash on Delivery and Online Card checkout, plus user-scoped order history (`/orders`, `/allorders`).

## Tech Stack
React 18, Vite, React Router DOM, TanStack React Query, React Context API, Axios, Formik, Yup, Tailwind CSS v4, Font Awesome, React Slick, React Hot Toast, React Loader Spinner.

## Scripts
- `npm run dev` — Start local development server
- `npm run build` — Build production bundle
- `npm run lint` — Run ESLint across source and test files
- `npm test` — Run unit tests using Node's built-in test runner
