import type { FoodSearchResult, FoodServingOption } from "@/lib/types/models";
import type { UsdaFoodSearchResponse } from "@/lib/services/food/types";

type UsdaFood = NonNullable<UsdaFoodSearchResponse["foods"]>[number];

function nutrientValue(nutrients: UsdaFood["foodNutrients"], name: string) {
  return nutrients?.find((item) => item.nutrientName?.toLowerCase() === name.toLowerCase())?.value ?? 0;
}

function scaleServing(
  id: string,
  label: string,
  unit: string,
  amount: number,
  factor: number,
  base: { calories: number; proteinGrams: number; carbsGrams: number; fatGrams: number },
  grams?: number,
  isDefault?: boolean,
): FoodServingOption {
  return {
    id,
    label,
    unit,
    amount,
    grams,
    calories: Math.round(base.calories * factor),
    proteinGrams: Number((base.proteinGrams * factor).toFixed(1)),
    carbsGrams: Number((base.carbsGrams * factor).toFixed(1)),
    fatGrams: Number((base.fatGrams * factor).toFixed(1)),
    isDefault,
  };
}

export function mapUsdaFoodResults(response: UsdaFoodSearchResponse): FoodSearchResult[] {
  return (response.foods ?? []).slice(0, 12).map((food) => {
    const calories = nutrientValue(food.foodNutrients, "Energy");
    const proteinGrams = nutrientValue(food.foodNutrients, "Protein");
    const carbsGrams = nutrientValue(food.foodNutrients, "Carbohydrate, by difference");
    const fatGrams = nutrientValue(food.foodNutrients, "Total lipid (fat)");
    const servingSize = food.servingSize && food.servingSize > 0 ? food.servingSize : 100;
    const servingUnit = food.householdServingFullText || (food.servingSizeUnit ? `${servingSize} ${food.servingSizeUnit}` : "100 g");
    const factor = servingSize / 100;

    const base = {
      calories,
      proteinGrams,
      carbsGrams,
      fatGrams,
    };

    const servings: FoodServingOption[] = [
      scaleServing(`default-${food.fdcId}`, servingUnit, "serving", 1, factor, base, servingSize, true),
      scaleServing(`grams-100-${food.fdcId}`, "100 g", "g", 100, 1, base, 100),
      scaleServing(`ounces-1-${food.fdcId}`, "1 oz", "oz", 1, 28.35 / 100, base, 28.35),
      scaleServing(`tablespoon-1-${food.fdcId}`, "1 tbsp", "tbsp", 1, 15 / 100, base, 15),
      scaleServing(`extra-150-${food.fdcId}`, "1.5 servings", "serving", 1.5, factor * 1.5, base, servingSize * 1.5),
    ];

    return {
      source: "usda",
      sourceFoodId: String(food.fdcId),
      name: food.description,
      brandName: food.brandOwner,
      servingDescription: servingUnit,
      calories: servings[0].calories,
      proteinGrams: servings[0].proteinGrams,
      carbsGrams: servings[0].carbsGrams,
      fatGrams: servings[0].fatGrams,
      servings,
    };
  });
}
