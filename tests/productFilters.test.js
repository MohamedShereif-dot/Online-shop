import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractCategoriesFromProducts,
  filterAndSortProducts,
} from '../src/constants/productFilters.js';

const SAMPLE_PRODUCTS = [
  {
    _id: '1',
    title: 'Wireless Headphones',
    price: 1200,
    priceAfterDiscount: 950,
    ratingsAverage: 4.8,
    category: { name: 'Electronics', slug: 'electronics' },
    brand: { name: 'Sony', slug: 'sony' },
  },
  {
    _id: '2',
    title: 'Cotton T-Shirt',
    price: 400,
    ratingsAverage: 4.2,
    category: { name: "Men's Fashion", slug: 'mens-fashion' },
    brand: { name: 'Adidas', slug: 'adidas' },
  },
  {
    _id: '3',
    title: 'Travel Backpack',
    price: 750,
    ratingsAverage: 4.9,
    category: { name: 'Bags', slug: 'bags' },
    brand: { name: 'Sony', slug: 'sony' },
  },
];

describe('productFilters', () => {
  it('extracts unique categories cleanly', () => {
    const categories = extractCategoriesFromProducts(SAMPLE_PRODUCTS);
    assert.deepEqual(categories, [
      { slug: 'electronics', name: 'Electronics' },
      { slug: 'mens-fashion', name: "Men's Fashion" },
      { slug: 'bags', name: 'Bags' },
    ]);
  });

  it('trims search terms and matches title, category, or brand', () => {
    const byBrand = filterAndSortProducts(SAMPLE_PRODUCTS, {
      searchTerm: '  sony  ',
    });
    assert.equal(byBrand.length, 2);

    const byTitle = filterAndSortProducts(SAMPLE_PRODUCTS, {
      searchTerm: 'cotton',
    });
    assert.deepEqual(
      byTitle.map((p) => p._id),
      ['2']
    );
  });

  it('filters by route category or brand slug', () => {
    const cat = filterAndSortProducts(SAMPLE_PRODUCTS, {
      filterType: 'category',
      filterSlug: 'bags',
    });
    assert.deepEqual(
      cat.map((p) => p._id),
      ['3']
    );

    const brand = filterAndSortProducts(SAMPLE_PRODUCTS, {
      filterType: 'brand',
      filterSlug: 'adidas',
    });
    assert.deepEqual(
      brand.map((p) => p._id),
      ['2']
    );
  });

  it('sorts by discounted effective price and rating', () => {
    const asc = filterAndSortProducts(SAMPLE_PRODUCTS, { sortBy: 'price-asc' });
    assert.deepEqual(
      asc.map((p) => p._id),
      ['2', '3', '1']
    );

    const desc = filterAndSortProducts(SAMPLE_PRODUCTS, { sortBy: 'price-desc' });
    assert.deepEqual(
      desc.map((p) => p._id),
      ['1', '3', '2']
    );

    const topRated = filterAndSortProducts(SAMPLE_PRODUCTS, { sortBy: 'rating' });
    assert.deepEqual(
      topRated.map((p) => p._id),
      ['3', '1', '2']
    );
  });
});
