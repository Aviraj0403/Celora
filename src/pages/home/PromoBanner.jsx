import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import useStoreModule from "../../hooks/useStoreModule";
import { getPromoBanners } from "../../services/promoBannerApi";
import fragranceImage from "../../image/celora/scent-1.jpg";

// Banners added in the admin. With the module off nothing is fetched (the API would answer 403) or shown.
function StoreBanners() {
  const { data } = useQuery({ queryKey: ["promoBanners"], queryFn: getPromoBanners, staleTime: 5 * 60 * 1000 });
  const list = data?.promoBanners || data;
  const banners = Array.isArray(list) ? list.filter((banner) => banner?.bannerImage) : [];
  if (!banners.length) return null;
  return (
    <div className="shell pb-12 md:pb-20">
      <div className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto" aria-label="Offers">
        {banners.map((banner) => (
          <img key={banner._id} src={banner.bannerImage} alt={banner.title || "Current offer"} loading="lazy" className="aspect-[2/1] w-full shrink-0 snap-start object-cover md:aspect-[3/1]" />
        ))}
      </div>
    </div>
  );
}

export default function PromoBanner() {
  const { enabled } = useStoreModule("banners");
  return (
    <>
      <section className="bg-accent text-white" aria-labelledby="fragrance-heading">
        <div className="mx-auto grid max-w-[80rem] md:grid-cols-2">
          <img src={fragranceImage} alt="A glass perfume bottle and two small jars on a golden background" loading="lazy" className="aspect-[5/4] w-full object-cover md:aspect-auto md:h-[440px]" />
          <div className="flex flex-col items-start justify-center px-5 py-12 md:px-16">
            <h2 id="fragrance-heading" className="title text-white">Fragrance</h2>
            <p className="mt-4 max-w-sm text-[15px] leading-7 text-white/75">Warm, fresh or floral. Start with the smaller bottle and see how it wears on you.</p>
            <Link to="/fragrance" className="btn mt-8 border-white text-white hover:bg-white hover:text-accent">Shop fragrance</Link>
          </div>
        </div>
      </section>
      {enabled && <div className="pt-12 md:pt-20"><StoreBanners /></div>}
    </>
  );
}
