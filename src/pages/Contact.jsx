import { useState, useEffect } from "react";
import Container from "../components/ui/Container";
import { submitContactForm } from "../services/cms";
import { useContactInfo } from "../hooks/useContactInfo";
import { useLang } from "../context/LanguageContext";
import { fetchCountries } from "../services/geo";

const T = {
  ar: {
    badge        : "تواصل معنا",
    heading      : "اتصل بنا",
    subheading   : "لديك سؤال أو ملاحظة أو تحتاج مساعدة في طلبك؟ يسعدنا سماعك.",
    helpTitle    : "نحن هنا لمساعدتك",
    helpBody     : "فريق خدمة العملاء متاح من السبت إلى الخميس، من 9 صباحًا حتى 6 مساءً (بتوقيت الخليج). سنرد عليك خلال 24 ساعة.",
    labelEmail   : "البريد الإلكتروني",
    labelPhone   : "الهاتف",
    labelAddress : "الموقع",
    fieldName    : "الاسم الكامل",
    namePlaceholder: "طارق منصور",
    fieldEmail   : "البريد الإلكتروني",
    emailPlaceholder: "tariq@example.com",
    fieldPhone   : "رقم الهاتف",
    phonePlaceholder: "512345678",
    fieldMessage : "الرسالة",
    messagePlaceholder: "كيف يمكننا مساعدتك؟",
    required     : "مطلوب",
    submit       : "إرسال الرسالة",
    sending      : "جارٍ الإرسال…",
    successTitle : "تم الإرسال!",
    successBody  : "شكرًا لتواصلك معنا، سنرد عليك قريبًا.",
    sendAnother  : "إرسال رسالة أخرى",
    validationErr: "يرجى ملء جميع الحقول المطلوبة.",
    successToast : "تم إرسال الرسالة بنجاح!",
  },
  en: {
    badge        : "Get in Touch",
    heading      : "Contact Us",
    subheading   : "Have a question, feedback, or need help with an order? We'd love to hear from you.",
    helpTitle    : "We're here to help",
    helpBody     : "Our customer care team is available Saturday–Thursday, 9 AM – 6 PM (GST). We'll get back to you within 24 hours.",
    labelEmail   : "Email",
    labelPhone   : "Phone",
    labelAddress : "Location",
    fieldName    : "Full Name",
    namePlaceholder: "Tariq Mansour",
    fieldEmail   : "Email Address",
    emailPlaceholder: "tariq@example.com",
    fieldPhone   : "Phone Number",
    phonePlaceholder: "512345678",
    fieldMessage : "Message",
    messagePlaceholder: "How can we help you?",
    required     : "required",
    submit       : "Send Message",
    sending      : "Sending…",
    successTitle : "Message Sent!",
    successBody  : "Thank you for reaching out. We'll get back to you shortly.",
    sendAnother  : "Send another message",
    validationErr: "Please fill in all required fields.",
    successToast : "Message sent successfully!",
  },
};



export default function Contact() {
  const { lang } = useLang();
  const _t = T[lang] ?? T.ar;
  const tr = (key) => _t[key] ?? key;

  const [form, setForm] = useState({
    name        : "",
    email       : "",
    country_code: "",
    phone       : "",
    message     : "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [toast, setToast] = useState(null);
  const { contacts } = useContactInfo();

  const [countryCodes, setCountryCodes] = useState([]);
  useEffect(() => {
    fetchCountries().then((items) => {
      const codes = items
        .filter((c) => c.key)
        .map((c) => ({ key: c.key, label: `${c.name} (${c.key})` }));
      setCountryCodes(codes);
      if (codes.length > 0) {
        setForm((prev) => ({ ...prev, country_code: codes[0].key }));
      }
    }).catch(() => {});
  }, []);

  function showToast(message, type = "error") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      showToast(tr("validationErr"));
      return;
    }
    setSubmitting(true);
    try {
      await submitContactForm(form);
      setSuccess(true);
      showToast(tr("successToast"), "success");
    } catch (err) {
      showToast(err.message || tr("validationErr"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="main-content" tabIndex={-1}>

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-red-600 text-white px-5 py-3.5 rounded-lg shadow-xl text-sm font-medium animate-[slideUp_0.3s_ease-out]"
          role="alert"
          aria-live="assertive"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 shrink-0">
            <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round"/>
          </svg>
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} aria-label="Dismiss" className="ml-2 opacity-70 hover:opacity-100 transition-opacity">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      )}

      {/* ── Page header ─────────────────────────────────────────── */}
      <div className="bg-[#FAF6F2] py-14 md:py-20 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-brand font-semibold mb-3">{tr('badge')}</p>
        <h1 className="font-serif text-3xl md:text-5xl font-semibold text-gray-900">{tr('heading')}</h1>
        <p className="mt-4 text-sm text-gray-500 max-w-md mx-auto">
          {tr('subheading')}
        </p>
      </div>

      {/* ── Main content ────────────────────────────────────────── */}
      <section className="py-16 md:py-24">
        <Container>
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14">

            {/* ── Info column ── */}
            <div className="space-y-8">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-gray-900 mb-4">{tr('helpTitle')}</h2>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {tr('helpBody')}
                </p>
              </div>

              <div className="space-y-5">
                {contacts.map((item) => {
                  let href = "#";
                  if (item.type === "phone")   href = `tel:${item.value}`;
                  else if (item.type === "email") href = item.value.startsWith("http") ? item.value : `mailto:${item.value}`;
                  else if (item.type === "address") href = `https://maps.google.com/?q=${encodeURIComponent(item.value)}`;

                  const icon = {
                    email: (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5 text-brand">
                        <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                      </svg>
                    ),
                    phone: (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5 text-brand">
                        <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                      </svg>
                    ),
                    address: (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5 text-brand">
                        <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                        <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                      </svg>
                    ),
                  }[item.type] || null;

                  const label = { email: "Email", phone: "Phone", address: "Location" }[item.type] || item.name;

                  return (
                    <div key={item.id} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center shrink-0 mt-0.5">
                        {icon}
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
                        {item.type === "address" ? (
                          <a href={href} target="_blank" rel="noopener noreferrer" className="text-sm text-gray-800 hover:text-brand transition-colors">
                            {item.value}
                          </a>
                        ) : (
                          <a href={href} className="text-sm text-gray-800 hover:text-brand transition-colors">
                            {item.type === "email" ? item.name : item.value}
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Form column ── */}
            <div>
              {success ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8 text-green-600">
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-900">{tr('successTitle')}</h3>
                  <p className="text-sm text-gray-500">{tr('successBody')}</p>
                  <button
                    onClick={() => setSuccess(false)}
                    className="mt-2 text-sm text-brand underline"
                  >
                    {tr('sendAnother')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">

                  {/* Name */}
                  <div>
                    <label htmlFor="name" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                      {tr('fieldName')} <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      placeholder={tr('namePlaceholder')}
                      required
                      className="w-full border border-gray-200 rounded px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-brand transition-colors"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                      {tr('labelEmail')} <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder={tr('emailPlaceholder')}
                      required
                      className="w-full border border-gray-200 rounded px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-brand transition-colors"
                    />
                  </div>

                  {/* Phone with country code */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                      {tr('labelPhone')}
                    </label>
                    <div className="flex gap-2">
                      <select
                        name="country_code"
                        value={form.country_code}
                        onChange={handleChange}
                        className="border border-gray-200 rounded px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-brand transition-colors bg-white"
                      >
                        {countryCodes.map((c) => (
                          <option key={c.key} value={c.key}>{c.label}</option>
                        ))}
                      </select>
                      <input
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder={tr('phonePlaceholder')}
                        className="flex-1 border border-gray-200 rounded px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-brand transition-colors"
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="message" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                      {tr('fieldMessage')} <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      placeholder={tr('messagePlaceholder')}
                      required
                      className="w-full border border-gray-200 rounded px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-brand transition-colors resize-none"
                    />
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-gray-900 hover:bg-brand text-white font-bold text-sm uppercase tracking-widest py-3.5 rounded transition-colors duration-200 disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        {tr('sending')}
                      </>
                    ) : (
                      tr('submit')
                    )}
                  </button>

                </form>
              )}
            </div>

          </div>
        </Container>
      </section>

    </main>
  );
}