import { CLINIC } from '../config/clinic';

export default function BrandMark({ inverse = false, compact = false }) {
  return (
    <span className="inline-flex items-center gap-3 select-none">
      <span
        className={`inline-flex items-center justify-center rounded ${
          inverse ? 'bg-white px-1.5 py-1' : ''
        }`}
      >
        <img
          src="/images/jm-logo.png"
          alt="J.M. Health Care logo"
          className={compact ? 'h-8 w-auto object-contain' : 'h-9 sm:h-10 w-auto object-contain'}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${
            compact ? 'text-[17px]' : 'text-[18px] sm:text-[20px]'
          } ${inverse ? 'text-white' : 'text-ink'}`}
        >
          J.M.{' '}
          <span className={inverse ? 'text-rose-200' : 'text-crimson-700'}>
            HEALTH CARE
          </span>
        </span>
        <span
          className={`mt-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.06em] ${
            inverse ? 'text-blue-100' : 'text-navy-900'
          }`}
        >
          {CLINIC.brandTagline}
        </span>
      </span>
    </span>
  );
}
