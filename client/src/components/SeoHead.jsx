import { Helmet } from 'react-helmet-async';
import { CLINIC } from '../config/clinic';

export default function SeoHead({ title, description, path = '/', includeSchema = false }) {
  const fullTitle = title
    ? `${title} | ${CLINIC.brandName} — Midnapore`
    : `${CLINIC.brandName} | Thyrocare Authorized Diagnostic Center in Midnapore`;
  const metaDesc =
    description ||
    'NABL-accredited authorized Thyrocare diagnostic & pathology center near Judges Court Road, Midnapore. Book home blood sample collection or call 093326 79605.';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name: `${CLINIC.brandName} (${CLINIC.thyrocareName})`,
    description: metaDesc,
    telephone: CLINIC.phonePlain,
    email: CLINIC.email,
    medicalSpecialty: 'Pathology',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Judges Court Kamarpara, Mirzabazar, Opposite Muslim Kutir',
      addressLocality: 'Midnapore',
      addressRegion: 'West Bengal',
      postalCode: '721101',
      addressCountry: 'IN',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '07:00',
        closes: '13:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '16:00',
        closes: '20:30',
      },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '5.0',
      reviewCount: '109',
    },
    sameAs: [CLINIC.links.facebook, CLINIC.links.instagram, CLINIC.links.justdial],
  };

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDesc} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDesc} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="en_IN" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDesc} />
      {path && <meta property="og:url" content={path} />}
      {includeSchema && (
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      )}
    </Helmet>
  );
}
