import { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  ExternalLink,
  CheckCircle2,
  Send,
  AlertCircle,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { CLINIC, buildWhatsAppHref } from '../config/clinic';
import { submitEnquiry, formatEnquiryWhatsAppHref } from '../services/bookingApi';

const FAQS = [
  {
    q: 'Do I need a doctor’s prescription for preventive health checkups?',
    a: 'No. Standard preventive checkup packages such as Thyrocare Aarogyam full-body panels, thyroid screens, diabetes screening, and women’s health packages do not require a doctor’s prescription.',
  },
  {
    q: 'What are the timings for home blood sample collection?',
    a: 'Home collection is typically scheduled between 6:30 AM and 11:00 AM for fasting tests, and up to 7:00 PM for non-fasting tests across Midnapore.',
  },
  {
    q: 'How soon will I receive my laboratory reports?',
    a: 'Digital reports are generally released within 6 hours of the sample reaching the processing laboratory.',
  },
  {
    q: 'How do I check test prices or package details?',
    a: 'Live prices for diagnostic tests and packages are shown directly on our Tests & Packages page and inside the Home Collection test selector. For tests listed as On Enquiry or custom doctor prescriptions, call 093326 79605 or message us on WhatsApp.',
  },
  {
    q: 'Which payment methods are accepted?',
    a: 'We accept digital payments including UPI / Google Pay, Debit and Credit cards, as well as cash at the center or during doorstep collection.',
  },
];

export default function ContactPage() {
  const [enquiry, setEnquiry] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);

  async function handleEnquirySubmit(event) {
    event.preventDefault();
    setError('');

    if (!enquiry.name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (enquiry.phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!enquiry.message.trim()) {
      setError('Please enter a short message or test question.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitEnquiry(enquiry);
      setSubmittedResult(result);
    } catch (err) {
      setError(
        err?.message ||
          `Could not reach the server right now. Please call ${CLINIC.phoneDisplay} or message us on WhatsApp.`
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SeoHead
        title="Contact & Location"
        description="Contact J.M. Health Care (Thyrocare JM Healthcare) near Judges Court Road, Kamarpara, Mirzabazar, opposite Muslim Kutir, Midnapore, West Bengal 721101. Call 093326 79605 or email jmhealthcare.mdn@gmail.com."
        path="/contact"
      />

      {/* Page Header */}
      <section className="bg-canvas border-b border-line py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700 mb-2">
              Visit or Reach Out
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
              Contact &amp; Location
            </h1>
            <p className="mt-3 text-base text-ink-muted leading-relaxed">
              Reach our diagnostic desk directly for home sample collection bookings,
              directions to our Midnapore center, or test preparation questions.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="bg-white py-12 border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Call & WhatsApp */}
            <div className="rounded-lg border border-line bg-canvas p-6 space-y-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-navy-900 text-white">
                <Phone className="w-5 h-5" aria-hidden="true" />
              </span>
              <h2 className="text-base font-semibold text-ink">Phone &amp; WhatsApp</h2>
              <p className="text-sm text-ink-muted">
                Direct line for home collection booking and test enquiries:
              </p>
              <a
                href={CLINIC.phoneHref}
                className="block font-display text-2xl font-bold text-navy-900 hover:underline"
              >
                {CLINIC.phoneDisplay}
              </a>
              <a
                href={buildWhatsAppHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-whatsapp hover:underline"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Message on WhatsApp</span>
              </a>
            </div>

            {/* Email */}
            <div className="rounded-lg border border-line bg-canvas p-6 space-y-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-crimson-700 text-white">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </span>
              <h2 className="text-base font-semibold text-ink">Email Address</h2>
              <p className="text-sm text-ink-muted">
                For report follow-ups, prescriptions, or general correspondence:
              </p>
              <a
                href={CLINIC.emailHref}
                className="block text-base font-semibold text-navy-900 hover:underline break-all"
              >
                {CLINIC.email}
              </a>
              <div className="pt-1 flex flex-wrap gap-3 text-xs font-semibold">
                <a
                  href={CLINIC.links.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-ink-muted hover:text-navy-900 underline"
                >
                  Facebook
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href={CLINIC.links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-ink-muted hover:text-navy-900 underline"
                >
                  Instagram
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Hours */}
            <div className="rounded-lg border border-line bg-canvas p-6 space-y-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-navy-900 text-white">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </span>
              <h2 className="text-base font-semibold text-ink">Opening Hours</h2>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-ink-subtle text-xs">Diagnostic Center (Daily)</dt>
                  <dd className="font-semibold text-ink">
                    {CLINIC.hours.morning} &amp; {CLINIC.hours.evening}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-subtle text-xs">Fasting Home Collection</dt>
                  <dd className="font-semibold text-ink">{CLINIC.hours.homeFasting}</dd>
                </div>
                <div>
                  <dt className="text-ink-subtle text-xs">Non-Fasting Home Collection</dt>
                  <dd className="font-semibold text-ink">{CLINIC.hours.homeNonFasting}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Address + Map + Enquiry Form */}
      <section className="bg-canvas py-12 sm:py-16 border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Address & Map */}
            <div className="lg:col-span-6 space-y-5">
              <div className="rounded-lg border border-line bg-white p-6 space-y-3">
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="w-5 h-5 text-crimson-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-display text-xl font-semibold text-ink">
                      Center Address
                    </h2>
                    <p className="mt-2 text-sm sm:text-[15px] font-medium text-ink leading-relaxed">
                      {CLINIC.address.officialLine}
                      <br />
                      {CLINIC.address.cityDistrictPin}
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm text-ink-muted">
                      {CLINIC.address.landmarkLine}
                    </p>
                    <a
                      href={CLINIC.links.googleMaps}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                    >
                      <span>Get Directions on Google Maps</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-lg overflow-hidden border border-line bg-white">
                <iframe
                  title="Map location of Thyrocare JM Healthcare near Judges Court Road, Midnapore"
                  src={CLINIC.mapsEmbedUrl}
                  className="w-full h-72 sm:h-80 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Quick Enquiry Form */}
            <div className="lg:col-span-6">
              <div className="rounded-lg border border-line bg-white p-6 sm:p-7">
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Send a Quick Enquiry
                </h2>
                <p className="mt-2 text-sm text-ink-muted">
                  Have a question about a test, report, or home pickup? Leave a message
                  below and our team will get back to you promptly.
                </p>

                {submittedResult ? (
                  <div className="mt-6 rounded-md bg-navy-50 border border-navy-100 p-5 space-y-4">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="text-sm text-ink">
                        <p className="font-semibold text-navy-900">
                          {submittedResult.mode === 'api_submitted'
                            ? 'Thank you — your message has been sent!'
                            : 'Your enquiry is ready to send'}
                        </p>
                        <p className="mt-1 text-ink-muted">
                          For the fastest response, tap below to send your message on
                          WhatsApp or call our desk directly.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <a
                        href={formatEnquiryWhatsAppHref(enquiry)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-whatsapp text-white text-sm font-semibold hover:bg-whatsapp-hover"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Send on WhatsApp</span>
                      </a>
                      <a
                        href={CLINIC.phoneHref}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                      >
                        <Phone className="w-4 h-4" aria-hidden="true" />
                        <span>Call {CLINIC.phoneDisplay}</span>
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedResult(null);
                        setEnquiry({ name: '', phone: '', email: '', message: '' });
                      }}
                      className="text-xs font-semibold text-navy-900 underline"
                    >
                      Send another enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} noValidate className="mt-6 space-y-4">
                    {error && (
                      <div
                        role="alert"
                        className="rounded-md bg-crimson-50 border border-crimson-100 p-3 flex items-start gap-2 text-xs text-crimson-800"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="eq-name"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Your Name *
                      </label>
                      <input
                        id="eq-name"
                        type="text"
                        required
                        value={enquiry.name}
                        onChange={(e) =>
                          setEnquiry((prev) => ({ ...prev, name: e.target.value }))
                        }
                        placeholder="Full name"
                        className="w-full rounded-md border border-line-strong px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-navy-900"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="eq-phone"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Phone Number *
                        </label>
                        <input
                          id="eq-phone"
                          type="tel"
                          required
                          value={enquiry.phone}
                          onChange={(e) =>
                            setEnquiry((prev) => ({ ...prev, phone: e.target.value }))
                          }
                          placeholder="10-digit mobile number"
                          className="w-full rounded-md border border-line-strong px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-navy-900"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="eq-email"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Email (Optional)
                        </label>
                        <input
                          id="eq-email"
                          type="email"
                          value={enquiry.email}
                          onChange={(e) =>
                            setEnquiry((prev) => ({ ...prev, email: e.target.value }))
                          }
                          placeholder="name@example.com"
                          className="w-full rounded-md border border-line-strong px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-navy-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="eq-message"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Message / Enquiry *
                      </label>
                      <textarea
                        id="eq-message"
                        rows="4"
                        required
                        value={enquiry.message}
                        onChange={(e) =>
                          setEnquiry((prev) => ({ ...prev, message: e.target.value }))
                        }
                        placeholder="Tell us which test or assistance you need..."
                        className="w-full rounded-md border border-line-strong px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-navy-900"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{submitting ? 'Sending...' : 'Send Enquiry'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Native FAQ (Zero JS Animation) */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700 mb-2">
              Common Questions
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-line border-t border-b border-line">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-ink text-sm sm:text-[15px]">
                  <span>{item.q}</span>
                  <span
                    className="text-navy-900 text-lg leading-none shrink-0"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm text-ink-muted leading-relaxed pr-6">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
