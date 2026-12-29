import { useEffect, useRef, useState } from 'react';
import { resetChat, sendChatMessage } from '../../services/aiService.js';
import { applyCartChanges } from '../../services/customerService.js';
import { formatDate, formatMoney, handleImageError, imageSrc } from '../../utils/format.js';
import { addMessage, clearMessages, isPending, setPending, useChat } from './chatStore.js';
import '../../styles/chat.css';

const SUGGESTIONS = {
  WEB: ['Đặt bàn cho 4 người tối mai', 'Gợi ý bữa ăn 4 người khoảng 600k', 'Nhà hàng có món chay nào?', 'Đang có khuyến mãi gì?'],
  TABLE: ['Gợi ý món cho 2 người', 'Món nào không cay?', 'Món của tôi tới đâu rồi?', 'Chia đều hóa đơn cho 3 người'],
};
const GREETING = {
  WEB: 'Xin chào! Mình có thể gợi ý món, lên thực đơn theo ngân sách hoặc giúp bạn đặt bàn.',
  TABLE: 'Xin chào! Bạn có thể gọi món bằng lời, ví dụ "cho 2 lẩu Thái ít cay", hoặc hỏi mình về món ăn và hóa đơn.',
};

/**
 * @param {'WEB' | 'TABLE'} context
 * @param {string} chatKey      khóa lưu nội dung chat; mỗi hóa đơn một khóa riêng
 * @param {(booking: object) => void} [onBooking] mở form đặt bàn đã điền sẵn
 * @param {() => void} [onCartChanged]
 * @param {number} [bottom]     khoảng cách tới đáy màn hình, để không che thanh cố định
 */
export default function ChatWidget({ context, chatKey, onBooking, onCartChanged, bottom = 24 }) {
  const { messages, pending } = useChat(chatKey);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const logRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [open, messages, pending]);

  /** Áp dụng vào giỏ và trả kết quả từng món để hiển thị, kể cả khi có món thất bại. */
  const changeCart = async (changes) => {
    try {
      const results = await applyCartChanges(changes);
      onCartChanged?.();
      return changes.map((change, index) => ({ ...change, error: results[index].error }));
    } catch (error) {
      return changes.map((change) => ({ ...change, error: error.message }));
    }
  };

  const send = async (question) => {
    const message = question.trim();
    if (!message || isPending(chatKey)) return;
    setText('');
    addMessage(chatKey, { role: 'user', text: message });
    setPending(chatKey, true);
    try {
      const { reply, cartChanges, ...cards } = await sendChatMessage(context, message);
      const cart = cartChanges.length > 0 ? await changeCart(cartChanges) : [];
      addMessage(chatKey, { role: 'assistant', text: reply, ...cards, cart });
    } catch (error) {
      addMessage(chatKey, { role: 'error', text: error.message });
      setText((current) => current || message);
    } finally {
      setPending(chatKey, false);
    }
  };

  const addToCart = async (items) => {
    if (isPending(chatKey)) return;
    setPending(chatKey, true);
    const cart = await changeCart(items.map(({ itemId, name, quantity = 1 }) => ({ itemId, name, quantityChange: quantity, note: null })));
    addMessage(chatKey, { role: 'assistant', cart });
    setPending(chatKey, false);
  };

  const startOver = () => {
    clearMessages(chatKey);
    resetChat(context).catch(() => {}); // Lịch sử phía server tự giới hạn, không xóa được cũng không sao
  };

  if (!open) {
    return (
      <button type="button" className="chat-launcher" style={{ bottom }} aria-label="Mở trợ lý AI" onClick={() => setOpen(true)}>
        <i className="fas fa-comment-dots" />
      </button>
    );
  }

  return (
    <section
      className="chat-panel"
      style={{ '--chat-bottom': `${bottom}px` }}
      aria-label="Trợ lý AI"
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      <header className="chat-header">
        <span className="chat-title"><i className="fas fa-utensils me-2" />Trợ lý Foodie</span>
        <button type="button" aria-label="Cuộc trò chuyện mới" title="Cuộc trò chuyện mới" disabled={pending || messages.length === 0} onClick={startOver}><i className="fas fa-rotate-right" /></button>
        <button type="button" aria-label="Đóng trợ lý" onClick={() => setOpen(false)}><i className="fas fa-xmark" /></button>
      </header>

      <div className="chat-log" ref={logRef} role="log" aria-live="polite">
        <div className="chat-bubble">{GREETING[context]}</div>
        {messages.length === 0 && (
          <div className="chat-suggestions">
            {SUGGESTIONS[context].map((suggestion) => (
              <button type="button" key={suggestion} disabled={pending} onClick={() => send(suggestion)}>{suggestion}</button>
            ))}
          </div>
        )}
        {messages.map((message) => (
          <Message key={message.id} message={message} pending={pending} onBooking={onBooking} onAdd={context === 'TABLE' ? addToCart : null} />
        ))}
        {pending && (
          <div className="chat-typing">
            <span className="chat-avatar"><i className="fas fa-robot" /></span>
            <div className="chat-bubble">
              <span className="chat-typing-text">Trợ lý đang soạn tin</span>
              <span className="chat-dots" aria-hidden="true"><i /><i /><i /></span>
            </div>
          </div>
        )}
      </div>

      <form
        className="chat-form"
        onSubmit={(event) => {
          event.preventDefault();
          send(text);
        }}
      >
        <input ref={inputRef} value={text} onChange={(event) => setText(event.target.value)} maxLength={500} placeholder="Nhập câu hỏi..." aria-label="Câu hỏi" />
        <button type="submit" aria-label="Gửi" disabled={pending || !text.trim()}><i className="fas fa-paper-plane" /></button>
      </form>
      <p className="chat-note">AI có thể nhầm, nếu bị dị ứng hãy báo nhân viên. Nội dung chat được xử lý bởi Google Gemini.</p>
    </section>
  );
}

function Message({ message, pending, onBooking, onAdd }) {
  const { role, text, dishes, mealPlan, booking, cart } = message;
  return (
    <>
      {text && <div className={`chat-bubble ${role === 'user' ? 'chat-user' : ''} ${role === 'error' ? 'chat-error' : ''}`}>{text}</div>}

      {dishes?.length > 0 && (
        <div className="chat-card">
          {dishes.map((dish) => (
            <DishRow key={dish.itemId} dish={dish} detail={formatMoney(dish.price)}>
              {onAdd && <button type="button" className="chat-add" disabled={pending} aria-label={`Thêm ${dish.name} vào giỏ`} onClick={() => onAdd([dish])}><i className="fas fa-plus" /></button>}
            </DishRow>
          ))}
        </div>
      )}

      {mealPlan && (
        <div className="chat-card">
          {mealPlan.items.map((item) => (
            <DishRow key={item.itemId} dish={item} detail={`${item.quantity} x ${formatMoney(item.price)}`}>
              <strong>{formatMoney(item.price * item.quantity)}</strong>
            </DishRow>
          ))}
          <div className="chat-total"><span>Tổng cộng</span><strong>{formatMoney(mealPlan.total)}</strong></div>
          {onAdd && <button type="button" className="chat-action" disabled={pending} onClick={() => onAdd(mealPlan.items)}><i className="fas fa-basket-shopping me-2" />Thêm tất cả vào giỏ</button>}
        </div>
      )}

      {booking && (
        <div className="chat-card">
          <div className="chat-booking">
            <span><i className="fas fa-user" /> {booking.customerName}</span>
            <span><i className="fas fa-phone" /> {booking.phone}</span>
            <span><i className="fas fa-envelope" /> {booking.email}</span>
            <span><i className="fas fa-calendar" /> {formatDate(booking.date)}</span>
            <span><i className="fas fa-clock" /> {booking.time}</span>
            <span><i className="fas fa-user-group" /> {booking.guestCount} khách</span>
            <span><i className="fas fa-pen" /> {booking.note || 'Không có ghi chú'}</span>
          </div>
          <button type="button" className="chat-action" onClick={() => onBooking?.(booking)}>Kiểm tra và đặt bàn</button>
        </div>
      )}

      {cart?.length > 0 && (
        <div className="chat-card">
          {cart.map(({ itemId, name, quantityChange, note, error }) => (
            <div className={`chat-cart-line ${error ? 'text-danger' : ''}`} key={itemId}>
              <i className={`fas ${error ? 'fa-circle-exclamation' : 'fa-check text-success'}`} />
              <span>
                {error ? `${name}: ${error}` : describeChange(name, quantityChange)}
                {!error && note && <small> ({note})</small>}
              </span>
            </div>
          ))}
          {cart.some(({ error }) => !error) && <small className="text-muted">Mở giỏ hàng ở menu và bấm "Gọi món" để gửi bếp.</small>}
        </div>
      )}
    </>
  );
}

function describeChange(name, quantityChange) {
  if (quantityChange === 0) return `Đã sửa ghi chú ${name}`;
  return quantityChange > 0 ? `Đã thêm ${quantityChange} x ${name}` : `Đã bớt ${-quantityChange} x ${name}`;
}

function DishRow({ dish, detail, children }) {
  return (
    <div className="chat-dish">
      <img src={imageSrc(dish.imageUrl)} onError={handleImageError} alt="" />
      <div>
        <div className="chat-dish-name">{dish.name}</div>
        <small>{detail}</small>
      </div>
      {children}
    </div>
  );
}
