import { useSyncExternalStore } from 'react';

/**
 * Nội dung chat nằm ngoài component và lưu trong sessionStorage, nhờ vậy vẫn còn khi khách
 * chuyển giữa menu và hóa đơn (kể cả lúc AI đang trả lời) hoặc tải lại trang.
 */
const MAX_MESSAGES = 40;
const EMPTY = { messages: [], pending: false };
const chats = new Map();
const listeners = new Set();
const storageName = (key) => `foodie-chat-${key}`;

function read(key) {
  if (!chats.has(key)) {
    let messages = [];
    try {
      messages = JSON.parse(sessionStorage.getItem(storageName(key))) ?? [];
    } catch {
      // Trình duyệt chặn sessionStorage hoặc dữ liệu hỏng: bắt đầu cuộc trò chuyện mới
    }
    chats.set(key, { ...EMPTY, messages });
  }
  return chats.get(key);
}

function write(key, changes) {
  const chat = { ...read(key), ...changes };
  chats.set(key, chat);
  try {
    sessionStorage.setItem(storageName(key), JSON.stringify(chat.messages));
  } catch {
    // Không lưu được thì vẫn dùng bản trong bộ nhớ
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useChat = (key) => useSyncExternalStore(subscribe, () => read(key));
export const isPending = (key) => read(key).pending;
export const setPending = (key, pending) => write(key, { pending });
export const clearMessages = (key) => write(key, { messages: [] });
export const addMessage = (key, message) =>
  write(key, { messages: [...read(key).messages, { id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, ...message }].slice(-MAX_MESSAGES) });
