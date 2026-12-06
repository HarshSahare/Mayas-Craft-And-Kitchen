import React from "react";
import Title from "./title";
import ProductsSection from "@/app/components/ProductsSection";
import { ModakProducts } from "@/app/lib/modak";

function Page() {
  return (
    <div>
      <Title />
      <div className="my-10">
        <ProductsSection
          loadAtOnce={true}
          base_url="/product/kitchen"
          title=""
          products={ModakProducts}
        />
      </div>
    </div>
  );
}

export default Page;
