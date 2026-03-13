import type { ServiceCategory } from "./types";

export const CATEGORY_ORDER: ServiceCategory[] = ["cut", "color", "nails"];

export const CATEGORY_LABEL: Record<ServiceCategory, string> = {
  cut: "Cut",
  color: "Color",
  nails: "Nails",
};

export const CATEGORY_HINT: Record<ServiceCategory, string> = {
  cut: "Shape, texture, and finish",
  color: "Gloss, roots, and foil work",
  nails: "Hands, feet, and gel",
};
