import { useState } from "react";
import { Phone, Mail, MapPin, Send, MessageCircle } from "lucide-react";
import { useInView } from "../hooks/useInView";
import { useSite } from "../context/SiteContext";
import { submitInquiry } from "../api/client";

export default function Contact() {
  const { contact } = useSite();
  const [ref, isInView] = useInView();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      await submitInquiry({ ...form, type: "contact" });
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", message: "" });
      setTimeout(() => setSubmitted(false), 4000);
    } catch (err) {
      setError(err.message || "Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="section-padding bg-gray-50/50" ref={ref}>
      <div className="container-custom">
        <div className={`text-center mb-14 transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="section-subtitle">Get in Touch</p>
          <h2 className="section-title">Contact Us</h2>
          <p className="text-gray-500 mt-4 max-w-xl mx-auto">
            Ready to find your dream property? Reach out to our expert team today.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          <div className={`transition-all duration-700 ${isInView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}>
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-sm border border-gray-100 shadow-sm space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold transition-colors"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold transition-colors"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold transition-colors"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold transition-colors resize-none"
                  placeholder="Tell us about your property requirements..."
                />
              </div>
              <button type="submit" disabled={sending} className="btn-navy w-full flex items-center gap-2 disabled:opacity-50">
                <Send className="w-4 h-4" />
                {sending ? "Sending..." : "Send Message"}
              </button>
              {error && (
                <p className="text-red-600 text-sm text-center">{error}</p>
              )}
              {submitted && (
                <p className="text-green-600 text-sm text-center animate-fade-in">
                  Thank you! We'll get back to you shortly.
                </p>
              )}
            </form>
          </div>

          <div className={`space-y-8 transition-all duration-700 delay-200 ${isInView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-sm bg-navy flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h4 className="font-semibold text-navy mb-1">Phone</h4>
                  <a href={`tel:+91${contact.phonePrimary}`} className="text-gray-500 hover:text-gold transition-colors">
                    {contact.phonePrimaryDisplay}
                  </a>
                  <br />
                  <a href={`tel:+91${contact.phoneSecondary}`} className="text-gray-500 hover:text-gold transition-colors">
                    {contact.phoneSecondaryDisplay}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-sm bg-navy flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h4 className="font-semibold text-navy mb-1">Email</h4>
                  <a href={`mailto:${contact.email}`} className="text-gray-500 hover:text-gold transition-colors">
                    {contact.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-sm bg-navy flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h4 className="font-semibold text-navy mb-1">Office</h4>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {contact.address.line1},
                    <br />
                    {contact.address.line2},
                    <br />
                    {contact.address.city}, {contact.address.country}
                  </p>
                </div>
              </div>
            </div>

            <a
              href={`https://wa.me/${contact.whatsappNumber}?text=Hi%20Laxmi%20Estate,%20I%20am%20interested%20in%20your%20properties.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-[#25D366] text-white px-6 py-3.5 rounded-sm font-semibold text-sm hover:bg-[#20bd5a] transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Chat on WhatsApp
            </a>

            <div className="rounded-sm overflow-hidden border border-gray-200 h-64 lg:h-80">
              <iframe
                title="Laxmi Estate Office Location"
                src={contact.mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
