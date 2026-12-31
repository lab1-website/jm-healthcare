import { Link } from 'react-router-dom';
import { Phone, CalendarCheck } from 'lucide-react';
import { CLINIC } from '../config/clinic';

export default function MobileActionBar() {
  return (
    <div
      className="no-print sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-line-strong px-3 py-2.5 flex items-center gap-2.5"
      role="region"
      aria-label="Quick booking actions"
    >
      <a
        href={CLINIC.phoneHref}
        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md border border-navy-900 text-navy-900 text-sm font-semibold active:bg-navy-50"
      >
        <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Call Now</span>
      </a>
      <Link
        to="/book-home-collection"
        className="flex-[1.35] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md bg-navy-900 text-white text-sm font-semibold active:bg-navy-800"
      >
        <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Book Home Collection</span>
      </Link>
    </div>
  );
}
