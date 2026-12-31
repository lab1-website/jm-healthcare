export const CLINIC = {
  brandName: 'J.M. Health Care',
  brandTagline: 'Poly Clinic and Diagnostic Center',
  thyrocareName: 'Thyrocare JM Healthcare',
  accreditationLine: 'NABL-Accredited Authorized Thyrocare Center • ISO 9001:2015 Certified',
  phoneDisplay: '093326 79605',
  phonePlain: '+919332679605',
  phoneHref: 'tel:+919332679605',
  whatsappNumber: '919332679605',
  email: 'jmhealthcare.mdn@gmail.com',
  emailHref: 'mailto:jmhealthcare.mdn@gmail.com',
  address: {
    officialLine: 'Judges Court Kamarpara, Mirzabazar, Opposite Muslim Kutir',
    cityDistrictPin: 'Paschim Medinipur, West Bengal – 721101',
    landmarkLine: 'Near Judges Court Road (beside Moslem Kutir), Aurobindo Nagar area, Midnapore',
    pincode: '721101',
    fullFormatted:
      'Judges Court Kamarpara, Mirzabazar, Opposite Muslim Kutir (Near Judges Court Road, Aurobindo Nagar area), Midnapore, Paschim Medinipur, West Bengal – 721101',
  },
  hours: {
    days: 'Monday – Sunday (Open Daily)',
    morning: '7:00 AM – 1:00 PM',
    evening: '4:00 PM – 8:30 PM',
    summary: '7:00 AM – 1:00 PM & 4:00 PM – 8:30 PM',
    homeFasting: '6:30 AM – 11:00 AM',
    homeNonFasting: 'Up to 7:00 PM',
    reportTurnaround: 'Generally within 6 hours of samples reaching the lab',
  },
  rating: {
    score: '5.0',
    max: '5',
    reviewCount: '109',
    platforms: 'Google & Justdial',
  },
  links: {
    googleMaps:
      'https://www.google.com/maps/search/?api=1&query=Thyrocare+JM+Healthcare+Judges+Court+Rd+Midnapore+721101',
    googleReviews:
      'https://www.google.com/search?q=Thyrocare+JM+Healthcare+Midnapore+reviews',
    justdial:
      'https://www.justdial.com/Midnapore/Thyrocare-Jm-Healthcare-Near-Beside-Moslem-Kutir-Judges-Court-Road/9999P3222-3222-250909215725-U4J9_BZDET/reviews',
    thyrocareListing:
      'https://archive.thyrocare.com/location/WEST-BENGAL/MIDNAPORE/JM-HEALTH-CARE-SEW20',
    facebook: 'https://www.facebook.com/673251015878688',
    instagram: 'https://www.instagram.com/jmhealthcare2025',
  },
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=Thyrocare+JM+Healthcare+Judges+Court+Road+Midnapore+721101&t=&z=16&ie=UTF8&iwloc=&output=embed',
  payments: ['UPI / Google Pay', 'Debit & Credit Cards', 'Cash at Collection'],
  disclaimer:
    'All Lab results are subject to clinical interpretation by qualified medical professional and this report is not subject to use for any medico-legal purpose.',
};

export const PATIENT_REVIEWS = [
  {
    id: 'rev-1',
    quote: 'I really appreciate the staff’s courteous behaviour and prompt service.',
    source: 'Verified Google Review',
    highlight: 'Courteous Staff & Prompt Service',
  },
  {
    id: 'rev-2',
    quote: 'Genuine report, best quality, and staff behaviour is much better.',
    source: 'Verified Google Review',
    highlight: 'Genuine Reports & Quality',
  },
  {
    id: 'rev-3',
    quote: 'Experience is good, very cost effective, and behaviour is charming.',
    source: 'Verified Google Review',
    highlight: 'Trusted Care Experience',
  },
];

export const MIDNAPORE_LOCALITIES = [
  'Judges Court Road',
  'Aurobindo Nagar',
  'Kamarpara',
  'Mirzabazar',
  'Keranitola',
  'Station Road',
  'Rabindra Nagar',
  'Collectorate Road',
  'Battala Chowk',
  'Burdge Town',
  'Vidyasagar University Area',
  'Palbari',
  'Saratpally',
  'Tantigeria',
  'Gope',
  'Kharagpur Road',
  'Sepoy Bazar',
  'Raja Bazar',
  'Inda / Kharagpur',
];

export const HOME_COLLECTION_SLOTS = [
  { value: '06:30-07:30', label: '6:30 AM – 7:30 AM', type: 'Fasting Preferred' },
  { value: '07:30-08:30', label: '7:30 AM – 8:30 AM', type: 'Fasting Preferred' },
  { value: '08:30-09:30', label: '8:30 AM – 9:30 AM', type: 'Fasting Preferred' },
  { value: '09:30-11:00', label: '9:30 AM – 11:00 AM', type: 'Fasting Window' },
  { value: '11:00-13:00', label: '11:00 AM – 1:00 PM', type: 'Non-Fasting' },
  { value: '16:00-17:30', label: '4:00 PM – 5:30 PM', type: 'Non-Fasting' },
  { value: '17:30-19:00', label: '5:30 PM – 7:00 PM', type: 'Non-Fasting' },
];

export function buildWhatsAppHref(message = '') {
  const defaultMsg =
    'Hello J.M. Health Care, I would like to enquire about booking a home blood sample collection in Midnapore.';
  return `https://wa.me/${CLINIC.whatsappNumber}?text=${encodeURIComponent(
    message || defaultMsg
  )}`;
}
