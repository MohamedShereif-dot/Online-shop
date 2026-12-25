import React from 'react';
import { useParams } from 'react-router-dom';
import DisplayProducts from '../DisplayProducts/DisplayProducts';

export default function Products({ filterType = null }) {
  const { slug } = useParams();

  return (
    <div className="space-y-8">
      <DisplayProducts
        filterType={filterType}
        filterSlug={slug || null}
        heading="All Products"
        subheading="Explore our complete catalog with instant search and filtering"
      />
    </div>
  );
}
