export function getItemTitle(item) {
  return (
    item?.product?.title ||
    item?.product?.name ||
    item?.product?.product?.title ||
    item?.product?.product?.name ||
    item?.title ||
    item?.name ||
    'Unknown Product'
  );
}

export function getItemImage(item) {
  return (
    item?.product?.imageCover ||
    item?.product?.product?.imageCover ||
    item?.imageCover ||
    null
  );
}

export function getItemProductId(item) {
  if (typeof item?.product === 'string') return item.product;
  return (
    item?.product?._id ||
    item?.product?.id ||
    item?.product?.product?._id ||
    null
  );
}

export function getItemPrice(item) {
  return item?.price ?? item?.product?.price ?? item?.product?.product?.price ?? 0;
}

export function getItemCount(item) {
  return item?.count ?? item?.quantity ?? item?.qty ?? 0;
}

export function getOrderTotal(order) {
  if (!order) return 0;
  if (order.totalOrderPrice != null) return order.totalOrderPrice;
  if (order.price != null) return order.price;
  if (order.totalCartPrice != null) return order.totalCartPrice;
  if (order.totalPrice != null) return order.totalPrice;
  return (
    order.cartItems?.reduce(
      (sum, item) => sum + getItemPrice(item) * getItemCount(item),
      0
    ) ?? 0
  );
}

export function mergeOrders(cachedOrders = [], apiOrders = []) {
  const seenIds = new Set(apiOrders.map((o) => o?._id).filter(Boolean));
  return [
    ...cachedOrders.filter((o) => o && (!o._id || !seenIds.has(o._id))),
    ...apiOrders.filter(Boolean),
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}
