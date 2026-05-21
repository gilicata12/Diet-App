import { mapUsdaFoodResults } from "@/lib/services/food/usda-mapper";
import type { FoodSearchResult } from "@/lib/types/models";
import type { UsdaFoodSearchResponse } from "@/lib/services/food/types";

export async function searchUsdaFoods(query: string): Promise<FoodSearchResult[]> {
  const response = await fetch("/api/foods/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Food search failed");
  }

  const data = (await response.json()) as UsdaFoodSearchResponse;
  return mapUsdaFoodResults(data);
}
