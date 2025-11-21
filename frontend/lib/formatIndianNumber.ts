export function formatIndianNumber(num: number): string {
  if (num >= 10000000) {
    // Crores
    return (num / 10000000).toFixed(2) + " Cr";
  }
  if (num >= 100000) {
    // Lakhs
    return (num / 100000).toFixed(2) + " L";
  }
  return num.toLocaleString("en-IN"); // Normal formatting
}
