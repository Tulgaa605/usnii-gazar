"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="section">
      <div className="wrap">
        <h1>Алдаа гарлаа</h1>
        <p>Хуудсыг ачаалж чадсангүй. Дахин оролдоно уу.</p>
        <button className="btn primary" onClick={reset}>Дахин оролдох</button>
      </div>
    </section>
  );
}
