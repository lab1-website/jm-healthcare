import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  CalendarCheck,
  ShieldCheck,
  Clock,
  Star,
  Home,
  FileCheck2,
  Stethoscope,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Accessibility,
  MessageCircle,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import CallCtaBand from '../components/CallCtaBand';
import { CLINIC, PATIENT_REVIEWS, buildWhatsAppHref } from '../config/clinic';
import {
  fetchPackages,
  fetchTests,
  buildBookTestHref,
  formatPrice,
} from '../services/bookingApi';

const HOME_STEPS = [
  {
    number: '01',
    icon: CalendarCheck,
    title: 'Book Online or Call Us',
    description:
      'Submit your details through our Home Collection form or simply call 093326 79605. Our staff will confirm your tests, preparation steps, and preferred time slot.',
  },
  {
    number: '02',
    icon: Home,
    title: 'Doorstep Sample Collection',
    description:
      'A polite, trained phlebotomist visits your home in Midnapore with sealed, sterile collection kits between 6:30 AM – 11:00 AM (fasting) or up to 7:00 PM (non-fasting).',
  },
  {
    number: '03',
    icon: FileCheck2,
    title: 'Accurate Reports in ~6 Hours',
    description:
      'Samples are processed at NABL-accredited Thyrocare facilities, and digital laboratory reports are generally released within 6 hours of reaching the lab.',
  },
];

const FACILITY_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'ISO 9001:2015 & NABL-Accredited Network',
    text: 'Authorized Thyrocare diagnostic and pathology center upholding strict quality control and accurate clinical reporting.',
  },
  {
    icon: Clock,
    title: 'Punctual 6-Hour Report Delivery',
    text: 'Digital reports are generally delivered within 6 hours after samples reach the processing laboratory.',
  },
  {
    icon: Stethoscope,
    title: 'No Prescription Needed for Preventive Packages',
    text: 'Book standard wellness, thyroid, diabetes, and women’s health checkups directly without waiting for a prescription.',
  },
  {
    icon: Accessibility,
    title: 'Wheelchair-Accessible Center & Nursing Room',
    text: 'Clean, calm diagnostic center near Judges Court Road with wheelchair-accessible parking, entrance, and private nursing room.',
  },
  {
    icon: CreditCard,
    title: 'Convenient Digital Payments',
    text: 'Pay comfortably via UPI / Google Pay, Debit or Credit cards, or cash at the time of sample collection.',
  },
  {
    icon: Star,
    title: '5.0 / 5 Rated by 109+ Local Patients',
    text: 'Consistently praised across Google and Justdial for courteous behaviour, hygiene, and dependable service.',
  },
];

export default function HomePage() {
  const [liveItems, setLiveItems] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadFeaturedLive() {
      setCatalogLoading(true);
      try {
        const [pkgs, tests] = await Promise.all([
          fetchPackages().catch(() => []),
          fetchTests({ limit: 30 }).catch(() => []),
        ]);
        if (!active) return;

        // Combine live Packages/Profiles first, then remaining tests up to 6 items
        const seen = new Set();
        const combined = [];
        for (const item of [...pkgs, ...tests]) {
          if (!item?.testCode || seen.has(item.testCode)) continue;
          seen.add(item.testCode);
          combined.push(item);
          if (combined.length >= 6) break;
        }
        setLiveItems(combined);
      } finally {
        if (active) setCatalogLoading(false);
      }
    }

    loadFeaturedLive();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <SeoHead
        title="Thyrocare Authorized Diagnostic Center & Home Collection"
        description="J.M. Health Care (Thyrocare JM Healthcare) near Judges Court Road, Midnapore. ISO 9001:2015 certified & NABL-accredited authorized Thyrocare center offering doorstep home blood sample collection and 6-hour report delivery. Call 093326 79605."
        path="/"
        includeSchema
      />

      {/* Hero Section */}
      <section className="bg-canvas border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-md bg-white border border-line text-xs font-semibold text-navy-900">
                <ShieldCheck className="w-4 h-4 text-crimson-700 shrink-0" aria-hidden="true" />
                <span>Authorized Thyrocare Center</span>
                <span className="text-line-strong" aria-hidden="true">•</span>
                <span>ISO 9001:2015</span>
                <span className="text-line-strong" aria-hidden="true">•</span>
                <span>NABL Accredited</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold text-ink leading-[1.16] tracking-tight">
                Trusted Diagnostic Care &amp; Home Sample Collection in Midnapore
              </h1>

              <p className="text-base sm:text-[17px] text-ink-muted leading-relaxed max-w-xl">
                Skip the morning queue. Schedule sterile doorstep blood sample collection
                with <strong className="text-ink font-semibold">J.M. Health Care</strong>{' '}
                (Thyrocare JM Healthcare) — with prompt report delivery generally within
                6 hours of reaching the lab.
              </p>

              {/* Primary Dual Actions: Book Home Collection + Click to Call */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  to="/book-home-collection"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-navy-900 text-white text-[15px] font-semibold hover:bg-navy-800"
                >
                  <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Book Home Collection</span>
                </Link>
                <a
                  href={CLINIC.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-white border border-navy-900 text-navy-900 text-[15px] font-semibold hover:bg-navy-50"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call {CLINIC.phoneDisplay}</span>
                </a>
              </div>

              <p className="text-xs sm:text-sm text-ink-subtle flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-navy-900" aria-hidden="true" />
                  No prescription needed for preventive checkups
                </span>
                <a
                  href={buildWhatsAppHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-whatsapp font-medium hover:underline"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Also on WhatsApp
                </a>
              </p>

              {/* Key trust bar */}
              <div className="pt-5 border-t border-line grid grid-cols-3 gap-4 max-w-lg">
                <div>
                  <p className="font-display text-2xl font-bold text-navy-900 leading-none">
                    5.0 / 5
                  </p>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    {CLINIC.rating.reviewCount}+ Google Reviews
                  </p>
                </div>
                <div className="border-l border-line pl-4">
                  <p className="font-display text-2xl font-bold text-navy-900 leading-none">
                    ~6 Hrs
                  </p>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Typical Report Delivery
                  </p>
                </div>
                <div className="border-l border-line pl-4">
                  <p className="font-display text-2xl font-bold text-navy-900 leading-none">
                    7 Days
                  </p>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Open Mon – Sun Daily
                  </p>
                </div>
              </div>
            </div>

            {/* Right editorial photograph + clean timing card */}
            <div className="lg:col-span-6">
              <div className="rounded-lg overflow-hidden border border-line bg-white">
                <img
                  src="/images/hero-home-collection.jpg"
                  alt="Trained phlebotomist from J.M. Health Care preparing a sterile blood sample collection kit during a home visit in Midnapore"
                  className="w-full h-[300px] sm:h-[380px] lg:h-[420px] object-cover object-center"
                />
                <div className="px-5 py-4 bg-white border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-crimson-700">
                      Home Collection Hours
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-ink">
                      Fasting: {CLINIC.hours.homeFasting} &nbsp;|&nbsp; Non-Fasting:{' '}
                      {CLINIC.hours.homeNonFasting}
                    </p>
                  </div>
                  <a
                    href={CLINIC.phoneHref}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    Call to Schedule
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How Home Collection Works */}
      <section className="bg-white py-16 sm:py-20 border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700 mb-2">
              Simple Process
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
              How Doorstep Sample Collection Works
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed">
              Designed for seniors, busy families, and patients across Midnapore who value
              hygienic testing without travel or waiting lines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOME_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.number}
                  className="rounded-lg border border-line bg-canvas p-6 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-navy-900 text-white">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-2xl font-semibold text-line-strong">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-ink mb-2">{step.title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live LIS Tests & Packages */}
      <section className="bg-canvas py-16 sm:py-20 border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700 mb-2">
                Live Diagnostic Catalog
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
                Tests &amp; Health Packages
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-ink-muted">
                Live diagnostic tests and packages with transparent pricing synced
                directly from our Main LIS Server. Call {CLINIC.phoneDisplay} or book
                online in minutes.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline whitespace-nowrap"
            >
              <span>Browse Full Lab Directory</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {catalogLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-line bg-white p-6 space-y-3"
                >
                  <div className="h-4 w-20 rounded bg-line" />
                  <div className="h-5 w-4/5 rounded bg-line" />
                  <div className="h-4 w-1/2 rounded bg-line" />
                </div>
              ))}
            </div>
          ) : liveItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveItems.map((item) => (
                <article
                  key={item.testCode}
                  className="rounded-lg border border-line bg-white p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block px-2.5 py-0.5 rounded border border-line bg-canvas text-[11px] font-semibold uppercase tracking-wide text-navy-900">
                          {item.type}
                        </span>
                        <span className="text-[11px] font-mono text-ink-subtle">
                          {item.testCode}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded text-xs font-bold ${
                          Number(item.price) > 0
                            ? 'bg-navy-50 text-navy-900 border border-navy-100'
                            : 'bg-canvas text-ink-muted border border-line'
                        }`}
                      >
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-ink leading-snug">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-ink-muted">
                      Department: {item.category || 'General Pathology'}
                    </p>
                    <p className="mt-3 text-xs text-ink-muted flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-navy-900 shrink-0" aria-hidden="true" />
                      <span>Reports typically within ~6 hours after reaching lab</span>
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-line flex items-center gap-2.5">
                    <Link
                      to={buildBookTestHref(item)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md bg-navy-900 text-white text-xs sm:text-sm font-semibold hover:bg-navy-800 whitespace-nowrap"
                    >
                      <span>Book Home Visit</span>
                    </Link>
                    <a
                      href={CLINIC.phoneHref}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-md border border-line-strong text-navy-900 text-xs sm:text-sm font-semibold hover:bg-navy-50 whitespace-nowrap"
                      aria-label={`Call to enquire about ${item.name}`}
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Call</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-line bg-white p-8 text-center space-y-4">
              <p className="text-sm text-ink-muted max-w-xl mx-auto">
                Our full live test directory is available through our laboratory desk.
                Book your home sample collection directly or call {CLINIC.phoneDisplay}.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  to="/book-home-collection"
                  className="px-5 py-2.5 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                >
                  Book Home Collection
                </Link>
                <a
                  href={CLINIC.phoneHref}
                  className="px-5 py-2.5 rounded-md border border-navy-900 text-navy-900 text-sm font-semibold hover:bg-navy-50"
                >
                  Call {CLINIC.phoneDisplay}
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose J.M. Health Care */}
      <section className="bg-white py-16 sm:py-20 border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700">
                Why Midnapore Trusts Us
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight leading-tight">
                Quality Standards Backed by Genuine Local Care
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Located near Judges Court Road (opposite Muslim Kutir, Kamarpara),
                J.M. Health Care combines Thyrocare&apos;s NABL-accredited diagnostic
                precision with courteous, approachable neighborhood care.
              </p>

              <div className="rounded-lg overflow-hidden border border-line">
                <img
                  src="/images/diagnostic-lab.jpg"
                  alt="Modern sterile diagnostic pathology laboratory equipment"
                  className="w-full h-60 sm:h-72 object-cover"
                />
              </div>

              <div className="flex items-center gap-4 pt-1">
                <img
                  src="/images/iso-9001.png"
                  alt="ISO 9001:2015 Certified"
                  className="h-12 w-auto object-contain"
                />
                <div className="text-xs text-ink-muted leading-snug">
                  <p className="font-semibold text-ink">ISO 9001:2015 Quality Certified</p>
                  <p>Authorized Thyrocare Diagnostic &amp; Pathology Center</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {FACILITY_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-lg border border-line bg-canvas p-5"
                  >
                    <Icon className="w-5 h-5 text-navy-900 mb-3" aria-hidden="true" />
                    <h3 className="text-[15px] font-semibold text-ink mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-ink-muted leading-relaxed">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Verified Patient Reviews */}
      <section className="bg-canvas py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700 mb-2">
                Patient Feedback
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
                Rated 5.0 / 5 Across 109+ Reviews
              </h2>
            </div>
            <div className="flex flex-wrap gap-4 text-sm font-semibold">
              <a
                href={CLINIC.links.googleReviews}
                target="_blank"
                rel="noopener noreferrer"
                className="text-navy-900 hover:underline"
              >
                Google Reviews →
              </a>
              <a
                href={CLINIC.links.justdial}
                target="_blank"
                rel="noopener noreferrer"
                className="text-navy-900 hover:underline"
              >
                Justdial Reviews →
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PATIENT_REVIEWS.map((review) => (
              <figure
                key={review.id}
                className="rounded-lg border border-line bg-white p-6 flex flex-col justify-between"
              >
                <div>
                  <div
                    className="flex items-center gap-0.5 text-amber-500 mb-4"
                    aria-label="5 out of 5 stars"
                  >
                    {[...Array(5)].map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-amber-500 text-amber-500"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="text-[15px] text-ink leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="mt-5 pt-4 border-t border-line flex items-center justify-between text-xs">
                  <span className="font-semibold text-navy-900">{review.highlight}</span>
                  <span className="text-ink-subtle">{review.source}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <CallCtaBand />
    </>
  );
}
