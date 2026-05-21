export type UsdaFoodSearchResponse = {
  foods?: Array<{
    fdcId: number;
    description: string;
    additionalDescriptions?: string;
    brandOwner?: string;
    servingSize?: number;
    servingSizeUnit?: string;
    householdServingFullText?: string;
    foodNutrients?: Array<{
      nutrientName?: string;
      value?: number;
    }>;
  }>;
};
