"use client";
import AddMoreSection from "@/app/components/hamper/addMoreSection";
import BottomCheckout from "@/app/components/hamper/bottomCheckout";
import CustomizationSection from "@/app/components/hamper/customizationSection";
import HelpBanner from "@/app/components/hamper/helpBanner";
import Hero from "@/app/components/hamper/hero";
import IncludedItems from "@/app/components/hamper/includedItems";
import SummarySection from "@/app/components/hamper/summarySection";
import { AddOnItemsData, AddOnItemsDataType, IncludedItemDataType, IncludedItemsData } from "@/app/lib/hamperData";
import { useState } from "react";


function HamperPage() {
  const [included, setIncluded] =
    useState<IncludedItemDataType[]>(IncludedItemsData);

  const increaseIncludedItems = (id: number) => {
    setIncluded((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  const decreaseIncludedItems = (id: number) => {
    setIncluded((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.max(0, item.quantity - 1),
            }
          : item,
      ),
    );
  };

  const [addons, setAddons] = useState<AddOnItemsDataType[]>(AddOnItemsData);

  const addAddons = (id: number) => {
    setAddons((prev) =>
      prev.map((item) =>
        item.id == id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  const decreaseAddons = (id: number) => {
    setAddons((prev) =>
      prev.map((item) =>
        item.id == id
          ? { ...item, quantity: Math.max(item.quantity - 1, 0) }
          : item,
      ),
    );
  };

  const total =
    included.reduce((sum, item) => sum + item.price * item.quantity, 0) +
    addons.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const [customMessage, setCustomMessage] = useState("");

  const basePack = included.every((item) => item.quantity >= 1);

  const message = `*New Hamper Order*%0A%0A
    *Included Items*%0A
    ${included
      .filter((item) => item.quantity > 0)
      .map((item) => `• ${item.name} × ${item.quantity}`)
      .join("%0A")}%0A%0A
    *Added Items*%0A
    ${
      addons.filter((item) => item.quantity > 0).length
        ? addons
            .filter((item) => item.quantity > 0)
            .map((item) => `• ${item.name} × ${item.quantity}`)
            .join("%0A")
        : "None"
    }%0A%0A

    *Custom Message*%0A
    ${customMessage || "No Custom message"}%0A%0A

    *Total*%0A
    ₹${basePack ? total - 51 : total}%0A%0A

    Please confirm my order.
    `;

  return (
    <main className="bg-background">
      <Hero image="/images/hamper.png" />
      <IncludedItems
        items={included}
        onIncrease={increaseIncludedItems}
        onDecrease={decreaseIncludedItems}
      />
      <AddMoreSection products={addons} addItems={addAddons} />
      <CustomizationSection
        customMessage={customMessage}
        setCustomMessage={setCustomMessage}
      />
      <HelpBanner info={message} />
      <SummarySection
        addons={addons.filter((item) => item.quantity > 0)}
        included={included}
        onDecreaseAddon={decreaseAddons}
        onDecreaseIncluded={decreaseIncludedItems}
        onIncreaseAddon={addAddons}
        onIncreaseIncluded={increaseIncludedItems}
        discount={basePack ? 51 : undefined}
        total={total}
      />
      <BottomCheckout
        total={basePack ? total - 51 : total}
        originalTotal={total}
        info={message}
      />
    </main>
  );
}

export default HamperPage;
