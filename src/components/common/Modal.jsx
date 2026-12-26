import { useEffect, useRef } from 'react';

const openModals = [];

/** Modal dùng markup của Bootstrap nhưng do React điều khiển, không cần bootstrap.js. */
export default function Modal({ onClose, dialogClassName = '', contentClassName = '', contentStyle, zIndex, children }) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const token = {};
    const previousFocus = document.activeElement;
    openModals.push(token);
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    // Chỉ modal trên cùng phản ứng với phím Esc
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && openModals.at(-1) === token) onCloseRef.current?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      openModals.splice(openModals.indexOf(token), 1);
      if (openModals.length === 0) document.body.style.overflow = '';
      previousFocus?.focus?.();
    };
  }, []);

  return (
    <>
      <div className="modal-backdrop show" style={zIndex && { zIndex: zIndex - 1 }} />
      <div
        ref={dialogRef}
        className="modal show d-block"
        style={zIndex && { zIndex }}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose?.();
        }}
      >
        <div className={`modal-dialog ${dialogClassName}`}>
          <div className={`modal-content border-0 shadow-lg ${contentClassName}`} style={contentStyle}>
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
