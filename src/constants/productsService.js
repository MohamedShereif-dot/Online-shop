import { API_ENDPOINTS } from './api';
import apiClient from './httpClient';

export async function getProducts() {
  const firstPage = await apiClient.get(API_ENDPOINTS.PRODUCTS, {
    params: { limit: 100, page: 1 },
  });

  const numberOfPages = firstPage?.data?.metadata?.numberOfPages || 1;
  if (numberOfPages <= 1) {
    return firstPage;
  }

  const pageRequests = [];
  for (let page = 2; page <= numberOfPages; page += 1) {
    pageRequests.push(
      apiClient.get(API_ENDPOINTS.PRODUCTS, {
        params: { limit: 100, page },
      })
    );
  }

  const remainingPages = await Promise.all(pageRequests);
  const combinedData = [
    ...(firstPage.data?.data || []),
    ...remainingPages.flatMap((res) => res?.data?.data || []),
  ];

  return {
    ...firstPage,
    data: {
      ...firstPage.data,
      data: combinedData,
    },
  };
}
