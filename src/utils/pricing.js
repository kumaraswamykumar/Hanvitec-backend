exports.calculatePrice = (basePrice, count) => {
  if (count >= 5) return basePrice * 0.8
  if (count >= 3) return basePrice * 0.9
  return basePrice
}