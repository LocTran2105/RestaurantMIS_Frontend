/** Các mã chọn được cho hóa đơn: mã còn hạn, cộng mã đang áp dụng (vẫn được giữ dù đã hết hạn). */
export function discountOptions(validDiscounts, current) {
  const valid = validDiscounts ?? [];
  return !current || valid.some((d) => d.discountId === current.discountId) ? valid : [current, ...valid];
}
