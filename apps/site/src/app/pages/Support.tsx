import { useEffect, useState } from "react";
import { publicApi } from "../lib/public-api";

export function Support() {
  const [title, setTitle] = useState("الدعم الفني");
  const [subtitle, setSubtitle] = useState("أرسل استفسارك وسيتواصل معك فريق الدعم.");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void publicApi
      .getHomeContent()
      .then((data) => {
        setTitle(data.support.title);
        setSubtitle(data.support.subtitle);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setDone("");
    try {
      await publicApi.createSupportTicket({
        fullName,
        email,
        phone,
        subject,
        message,
      });
      setDone("تم إرسال طلب الدعم بنجاح.");
      setSubject("");
      setMessage("");
    } catch {
      setError("تعذر إرسال الطلب الآن، حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <div className="mx-auto max-w-3xl px-4 pb-16">
        <h1 className="text-4xl font-bold text-gray-900">{title}</h1>
        <p className="mt-2 text-gray-600">{subtitle}</p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <input
            className="w-full rounded-xl border border-gray-300 px-4 py-3"
            placeholder="الاسم الكامل"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <input
            className="w-full rounded-xl border border-gray-300 px-4 py-3"
            placeholder="البريد الإلكتروني"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="w-full rounded-xl border border-gray-300 px-4 py-3"
            placeholder="رقم الهاتف"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <input
            className="w-full rounded-xl border border-gray-300 px-4 py-3"
            placeholder="الموضوع"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
          <textarea
            className="min-h-36 w-full rounded-xl border border-gray-300 px-4 py-3"
            placeholder="اكتب رسالتك"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
          {done ? <p className="text-sm text-green-700">{done}</p> : null}
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-green-500 px-4 py-3 font-bold text-white hover:bg-green-600 disabled:opacity-60"
          >
            {loading ? "جاري الإرسال..." : "إرسال"}
          </button>
        </form>
      </div>
    </div>
  );
}
