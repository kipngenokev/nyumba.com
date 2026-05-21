// Shared constants & pure helpers used by BOTH the frontend (components/pages)
// and the backend (src/server). No server-only or browser-only code here.

export const HOUSE_TYPES = [
  { value: "BEDSITTER", label: "Bedsitter" },
  { value: "STUDIO", label: "Studio" },
  { value: "ONE_BR", label: "1 Bedroom" },
  { value: "TWO_BR", label: "2 Bedroom" },
  { value: "THREE_BR", label: "3 Bedroom" },
  { value: "MAISONETTE", label: "Maisonette" },
] as const;

export type HouseTypeValue = (typeof HOUSE_TYPES)[number]["value"];

export function typeLabel(value: string): string {
  return HOUSE_TYPES.find((t) => t.value === value)?.label ?? value;
}

export const AMENITIES = [
  "WiFi",
  "Parking",
  "Water 24/7",
  "Borehole",
  "Backup Power",
  "CCTV",
  "Security Guard",
  "Balcony",
  "Furnished",
  "Gym",
  "Swimming Pool",
  "Lift",
  "Garden",
  "Pet Friendly",
  "DSTV Ready",
  "Hot Shower",
] as const;

export function formatKES(amount: number): string {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(amount);
}
