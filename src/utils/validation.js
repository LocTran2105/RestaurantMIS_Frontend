/**
 * Thuộc tính cho các ô nhập có định dạng riêng, để trình duyệt báo lỗi trước khi gửi.
 * Quy tắc phải khớp với InputValidator.java; backend luôn kiểm tra lại.
 */
export const REQUIRED_TEXT = { required: true, pattern: '.*\\S.*', title: 'Không được để trống' };
export const PHONE = { type: 'tel', maxLength: 11, pattern: '0[0-9]{9,10}', title: 'Số điện thoại gồm 10-11 chữ số, bắt đầu bằng số 0' };
export const EMAIL = { type: 'email', maxLength: 100, pattern: '[^@\\s]+@[^@\\s]+\\.[A-Za-z]{2,}', title: 'Email có dạng ten@gmail.com' };
export const MAX_QUANTITY = 99; // OrderService.MAX_QUANTITY
export const MAX_GUESTS = 50; // ReservationService.MAX_GUESTS
