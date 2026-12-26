export default function Hero({ title, text, compact = false, children }) {
  return (
    <section className="hero" style={compact ? { minHeight: '40vh' } : undefined}>
      <div className="container">
        <div className="hero-content">
          <h1>{title}</h1>
          <p>{text}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
