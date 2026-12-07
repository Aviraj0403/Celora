import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getMenuCategories } from "../../services/categoryApi";

export default function CategorySlider() {
  const { data: categories = [], isLoading, isError } = useQuery({ queryKey: ["categories"], queryFn: getMenuCategories });
  if (isError || (!isLoading && !categories?.length)) return null;
  const item = "w-[36vw] max-w-[180px] shrink-0 snap-start md:w-auto md:max-w-none";

  return (
    <section id="categories" className="section scroll-mt-24" aria-label="Shop by category">
      <div className="shell">
        <h2 className="title mb-6 md:mb-10">Shop by category</h2>
        <div className="scrollbar-hide -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-5 md:gap-6 md:overflow-visible md:px-0">
          {isLoading
            ? Array.from({ length: 5 }, (_, i) => <div key={i} className={item}><div className="aspect-[4/5] animate-pulse bg-primary-50" /></div>)
            : categories.map((category) => (
                <Link key={category._id} to={`/${category.slug}`} className={`group ${item}`}>
                  <div className="aspect-[4/5] overflow-hidden bg-primary-50">
                    <img src={category.image?.[0]} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
                  </div>
                  <span className="mt-3 block text-sm font-medium group-hover:underline group-hover:underline-offset-4">{category.name}</span>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
}
