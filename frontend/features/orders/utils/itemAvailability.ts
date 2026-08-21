import { OrderItem } from "../types/order.types";

export interface ItemAvailability {
  label: string;
  style: string;
}

// Mirrors the skip reasons in the backend's buyAgain logic, so what a
// customer sees here matches what they'd get from clicking Buy Again.
export const getItemAvailability = (item: OrderItem): ItemAvailability | null => {
  if (!item.variant || !item.variant.isActive) {
    return {
      label: "No Longer Available",
      style: "bg-red-100 text-red-700",
    };
  }

  if (item.variant.stock === 0) {
    return {
      label: "Out of Stock",
      style: "bg-red-100 text-red-700",
    };
  }

  if (item.variant.stock < item.quantity) {
    return {
      label: `Only ${item.variant.stock} Left`,
      style: "bg-orange-100 text-orange-700",
    };
  }

  return null;
};
