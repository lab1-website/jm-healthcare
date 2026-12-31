import { Link } from 'react-router-dom';
import { Phone, CalendarCheck, MessageCircle } from 'lucide-react';
import { CLINIC, buildWhatsAppHref } from '../config/clinic';

export default function CallCtaBand({
  heading = 'Schedule a Home Sample Collection Today',
  subtext = 'Book online in under two minutes or call our Midnapore desk directly to confirm test details, preparation, and your preferred morning or evening pickup slot.',
}) {
  return (
    <section className="bg-navy-900 text-white border-t border-navy-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-200 mb-2">
              Doorstep Collection Across Midnapore
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              {heading}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-blue-100 leading-relaxed">
              {subtext}
            </p>
            <p className="mt-4 text-xs sm:text-sm text-blue-200">
              Fasting Collection: <strong className="text-white">{CLINIC.hours.homeFasting}</strong>{' '}
              <span className="mx-2" aria-hidden="true">•</span>
              Non-Fasting Collection:{' '}
              <strong className="text-white">{CLINIC.hours.homeNonFasting}</strong>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 shrink-0">
            <Link
              to="/book-home-collection"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-white text-navy-900 text-sm font-semibold hover:bg-navy-50 whitespace-nowrap"
            >
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
              <span>Book Home Collection</span>
            </Link>
            <a
              href={CLINIC.phoneHref}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-white/50 text-white text-sm font-semibold hover:bg-white/10 whitespace-nowrap"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call {CLINIC.phoneDisplay}</span>
            </a>
            <a
              href={buildWhatsAppHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-whatsapp text-white text-sm font-semibold hover:bg-whatsapp-hover whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
