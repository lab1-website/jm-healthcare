import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Award,
  Accessibility,
  CreditCard,
  Clock,
  HeartHandshake,
  Star,
  CalendarCheck,
  Phone,
  ExternalLink,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import CallCtaBand from '../components/CallCtaBand';
import { CLINIC, PATIENT_REVIEWS } from '../config/clinic';

const CENTER_FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Authorized Thyrocare Partner',
    text: 'Direct authorized Thyrocare diagnostic and pathology center in Midnapore providing reliable NABL-accredited lab processing.',
  },
  {
    icon: Award,
    title: 'ISO 9001:2015 Certified',
    text: 'Structured quality standards across sample collection, handling, documentation, and patient coordination.',
  },
  {
    icon: Accessibility,
    title: 'Wheelchair-Accessible Entrance & Parking',
    text: 'Designed for easy, comfortable access for senior citizens, patients with limited mobility, and accompanying family members.',
  },
  {
    icon: HeartHandshake,
    title: 'Dedicated Nursing Room & Polite Staff',
    text: 'Clean, respectful clinic environment with a private nursing room and courteous staff praised repeatedly by patients.',
  },
  {
    icon: Clock,
    title: 'Open All 7 Days',
    text: 'Convenient morning (7:00 AM – 1:00 PM) and evening (4:00 PM – 8:30 PM) center hours from Monday through Sunday.',
  },
  {
    icon: CreditCard,
    title: 'Digital Payments Accepted',
    text: 'Seamless payment via UPI / Google Pay, Debit & Credit cards, or cash at the center and during home collection.',
  },
];

export default function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Our Center"
        description="Learn about J.M. Health Care (Thyrocare JM Healthcare), an ISO 9001:2015 certified and NABL-accredited authorized Thyrocare poly clinic and diagnostic center near Judges Court Road, Midnapore."
        path="/about"
      />

      {/* Page Header */}
      <section className="bg-canvas border-b border-line py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700">
                About J.M. Health Care
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight leading-tight">
                Reliable Pathology &amp; Preventive Diagnostics for Midnapore Families
              </h1>
              <p className="text-base text-ink-muted leading-relaxed">
                <strong className="text-ink font-semibold">
                  J.M. Health Care — Poly Clinic and Diagnostic Center
                </strong>{' '}
                (widely known as <strong className="text-ink">Thyrocare JM Healthcare</strong>)
                is an NABL-accredited authorized Thyrocare center located near Judges Court
                Road, Kamarpara, Mirzabazar (opposite Muslim Kutir) in Midnapore, Paschim
                Medinipur.
              </p>
              <p className="text-base text-ink-muted leading-relaxed">
                Our goal is straightforward: make accurate diagnostic testing calm,
                hygienic, accessible, and respectful — whether you visit our center in
                person or book a trained phlebotomist to collect your sample right at your
                doorstep.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/book-home-collection"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                >
                  <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Book Home Collection</span>
                </Link>
                <a
                  href={CLINIC.phoneHref}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-white border border-navy-900 text-navy-900 text-sm font-semibold hover:bg-navy-50"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call {CLINIC.phoneDisplay}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg overflow-hidden border border-line bg-white">
                <img
                  src="/images/diagnostic-lab.jpg"
                  alt="Diagnostic testing bench at an authorized Thyrocare laboratory partner"
                  className="w-full h-64 sm:h-72 object-cover"
                />
                <div className="p-5 flex items-center gap-4 border-t border-line">
                  <img
                    src="/images/iso-9001.png"
                    alt="ISO 9001:2015 Certified"
                    className="h-12 w-auto object-contain shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      ISO 9001:2015 Certified Center
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Authorized Thyrocare Diagnostic &amp; Pathology Network
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Center Standards & Facilities */}
      <section className="bg-white py-16 border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700 mb-2">
              Facilities &amp; Standards
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
              Built for Hygiene, Comfort &amp; Accuracy
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CENTER_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-lg border border-line bg-canvas p-6"
                >
                  <Icon className="w-5 h-5 text-navy-900 mb-3" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-ink mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{feature.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Patient Trust & Reviews */}
      <section className="bg-canvas py-16 border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700 mb-2">
                Verified Reputation
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
                {CLINIC.rating.score} / {CLINIC.rating.max} Across{' '}
                {CLINIC.rating.reviewCount}+ Patient Reviews
              </h2>
            </div>
            <div className="flex flex-wrap gap-4 text-sm font-semibold">
              <a
                href={CLINIC.links.thyrocareListing}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-navy-900 hover:underline"
              >
                Thyrocare Listing
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={CLINIC.links.justdial}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-navy-900 hover:underline"
              >
                Justdial Reviews
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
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
                  <div className="flex items-center gap-0.5 mb-3" aria-label="5 stars">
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
                <figcaption className="mt-4 pt-3 border-t border-line text-xs text-ink-subtle">
                  {review.source}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Official Clinical Disclaimer */}
      <section className="bg-white py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-line bg-navy-50 p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-navy-900 mb-2">
              Laboratory Report &amp; Clinical Disclaimer
            </h2>
            <p className="text-sm text-ink leading-relaxed">{CLINIC.disclaimer}</p>
          </div>
        </div>
      </section>

      <CallCtaBand />
    </>
  );
}
