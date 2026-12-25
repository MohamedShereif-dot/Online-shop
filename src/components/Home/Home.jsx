import React from 'react';
import CategorySlider from '../CategorySlider/CategorySlider';
import DisplayProducts from '../DisplayProducts/DisplayProducts';
import MainSlider from '../MainSlider/MainSlider';

export default function Home() {
  return (
    <div className="space-y-12">
      <MainSlider />
      <CategorySlider />
      <DisplayProducts />
    </div>
  );
}
