"use client";

import { useState } from "react";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        topic: form.get("topic"),
        body: form.get("body"),
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Илгээж чадсангүй.");
      return;
    }
    setSent(true);
  }

  if (sent) return <div className="success">Хүсэлт хүлээн авлаа. Бид ажлын өдрүүдэд хариу өгнө.</div>;

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="form-row">
        <label>Нэр<input name="name" required maxLength={80} /></label>
        <label>И-мэйл<input name="email" type="email" required maxLength={120} /></label>
      </div>
      <label>
        Сэдэв
        <select name="topic" defaultValue="Санал хүсэлт">
          <option>Санал хүсэлт</option>
          <option>Үйлчилгээ</option>
          <option>Сул орон тоо</option>
          <option>Бусад</option>
        </select>
      </label>
      <label>Зурвас<textarea name="body" required rows={6} maxLength={4000} /></label>
      {error && <p className="note">{error}</p>}
      <button className="btn primary" disabled={busy} type="submit">{busy ? "Илгээж байна…" : "Илгээх"}</button>
    </form>
  );
}
