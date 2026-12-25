export function extractCategoriesFromProducts(products = []) {
  const unique = new Map();
  products.forEach((product) => {
    if (product?.category?.slug && product?.category?.name) {
      unique.set(product.category.slug, product.category.name);
    }
  });
  return Array.from(unique.entries()).map(([slug, name]) => ({ slug, name }));
}

export function filterAndSortProducts(
  products = [],
  {
    filterType = null,
    filterSlug = null,
    selectedCategory = 'all',
    searchTerm = '',
    sortBy = 'featured',
  } = {}
) {
  const trimmedSearch = searchTerm.trim().toLowerCase();

  let list = products.filter((product) => {
    if (filterType === 'category' && filterSlug) {
      if (product?.category?.slug !== filterSlug) return false;
    } else if (filterType === 'brand' && filterSlug) {
      if (product?.brand?.slug !== filterSlug) return false;
    } else if (selectedCategory && selectedCategory !== 'all') {
      if (product?.category?.slug !== selectedCategory) return false;
    }

    if (!trimmedSearch) return true;
    return (
      product?.title?.toLowerCase().includes(trimmedSearch) ||
      product?.category?.name?.toLowerCase().includes(trimmedSearch) ||
      product?.brand?.name?.toLowerCase().includes(trimmedSearch)
    );
  });

  if (sortBy === 'price-asc') {
    list = [...list].sort(
      (a, b) =>
        (a.priceAfterDiscount ?? a.price ?? 0) -
        (b.priceAfterDiscount ?? b.price ?? 0)
    );
  } else if (sortBy === 'price-desc') {
    list = [...list].sort(
      (a, b) =>
        (b.priceAfterDiscount ?? b.price ?? 0) -
        (a.priceAfterDiscount ?? a.price ?? 0)
    );
  } else if (sortBy === 'rating') {
    list = [...list].sort(
      (a, b) => (b.ratingsAverage ?? 0) - (a.ratingsAverage ?? 0)
    );
  }

  return list;
}
