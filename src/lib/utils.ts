import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(amount: number, currency = "BDT") {
  const symbol = currency === "BDT" ? "৳" : currency + " ";
  return `${symbol}${amount.toLocaleString("en-US")}`;
}
