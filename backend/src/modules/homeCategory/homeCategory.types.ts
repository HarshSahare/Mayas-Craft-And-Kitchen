export type HomepageParentType = "KITCHEN" | "CRAFT";

export type HomepageCategoryDataType = {
  categoryId: string;
  displayOrder: number;
};

export type HomepageCategoryRow = {
  displayOrder: number;
  category: {
    id: string;
    name: string;
    products: {
      id: string;
      title: string;
      price: number;
      newPrice: number;
      openGraphImageKey: string | null;
      likeCount: number;
      soldCount: number;
      ratingCount: number;
      ratingAvg: number;
    }[];
  };
};
