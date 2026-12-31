import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Phone,
  MessageCircle,
  CalendarCheck,
  Clock,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Printer,
  RotateCcw,
  AlertCircle,
  Info,
  Upload,
  X,
  Search,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import {
  CLINIC,
  MIDNAPORE_LOCALITIES,
  HOME_COLLECTION_SLOTS,
  buildWhatsAppHref,
} from '../config/clinic';
import {
  fetchTests,
  uploadPrescriptionFile,
  buildBookingPayload,
  submitHomeCollectionBooking,
  getBookingWhatsAppHref,
  formatPrice,
  calculateEstimatedTotal,
} from '../services/bookingApi';

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const INITIAL_FORM = {
  collectionType: 'Home Collection',
  title: 'Mr',
  fullName: '',
  age: '',
  ageUnit: 'Years',
  gender: 'Male',
  phone: '',
  alternatePhone: '',
  email: '',
  patientCount: '1',
  referedDr: '',
  customTests: '',
  fastingStatus: 'Fasting (10–12 hrs overnight)',
  hasPrescription: 'No — Preventive / General Checkup',
  prescriptionUrl: '',
  prescriptionExtension: '',
  address: '',
  locality: '',
  landmark: '',
  pincode: '721101',
  preferredDate: getTodayDateString(),
  preferredTimeSlot: '07:30-08:30',
  paymentMode: 'UPI / Google Pay',
  specialInstructions: '',
  consentToContact: true,
};

const PICKER_TYPES = [
  { id: 'all', label: 'All' },
  { id: 'Test', label: 'Tests' },
  { id: 'Profile', label: 'Profiles' },
  { id: 'Package', label: 'Packages' },
];

export default function BookHomeCollectionPage() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [failedPayloadFallback, setFailedPayloadFallback] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  // Live LIS tests catalog with real pricing
  const [lisCatalog, setLisCatalog] = useState([]);
  const [lisLoading, setLisLoading] = useState(true);
  const [lisLoadFailed, setLisLoadFailed] = useState(false);
  const [lisSearch, setLisSearch] = useState('');
  const [lisTypeFilter, setLisTypeFilter] = useState('all');
  const [selectedLisTests, setSelectedLisTests] = useState([]);

  // Prescription upload state
  const [uploadingRx, setUploadingRx] = useState(false);
  const [rxFileName, setRxFileName] = useState('');
  const [rxError, setRxError] = useState('');

  const preselectedTestCode = searchParams.get('testCode');
  const preselectedTestName = searchParams.get('testName');
  const preselectedTestType = searchParams.get('testType');
  const preselectedTestCategory = searchParams.get('testCategory');
  const preselectedTestPrice = searchParams.get('testPrice');

  useEffect(() => {
    if (preselectedTestCode && preselectedTestName) {
      setSelectedLisTests((prev) => {
        if (prev.some((t) => t.testCode === preselectedTestCode)) return prev;
        return [
          ...prev,
          {
            id: preselectedTestCode,
            testCode: preselectedTestCode,
            type: preselectedTestType || 'Test',
            name: preselectedTestName,
            price: Number(preselectedTestPrice) || 0,
            category: preselectedTestCategory || '',
          },
        ];
      });
    }
  }, [
    preselectedTestCode,
    preselectedTestName,
    preselectedTestType,
    preselectedTestCategory,
    preselectedTestPrice,
  ]);

  useEffect(() => {
    let active = true;
    setLisLoading(true);
    setLisLoadFailed(false);

    fetchTests({ limit: 1500 })
      .then((tests) => {
        if (!active) return;
        setLisCatalog(tests);

        if (preselectedTestCode) {
          const matched = tests.find(
            (item) =>
              String(item.testCode).toLowerCase() ===
              preselectedTestCode.toLowerCase()
          );
          if (matched) {
            setSelectedLisTests((prev) => {
              const exists = prev.some((t) => t.testCode === matched.testCode);
              if (exists) {
                return prev.map((t) =>
                  t.testCode === matched.testCode
                    ? { ...t, price: Number(matched.price) || t.price || 0 }
                    : t
                );
              }
              return [
                ...prev,
                {
                  id: matched.testCode,
                  testCode: matched.testCode,
                  type: matched.type || 'Test',
                  name: matched.name,
                  price: Number(matched.price) || 0,
                  category: matched.category || '',
                },
              ];
            });
          }
        }
      })
      .catch(() => {
        if (active) setLisLoadFailed(true);
      })
      .finally(() => {
        if (active) setLisLoading(false);
      });

    return () => {
      active = false;
    };
  }, [preselectedTestCode]);

  const browseCatalogList = useMemo(() => {
    const q = lisSearch.trim().toLowerCase();
    return lisCatalog
      .filter((t) => {
        const matchesType =
          lisTypeFilter === 'all' ||
          String(t.type || '').toLowerCase() === lisTypeFilter.toLowerCase();
        const matchesQuery =
          !q ||
          String(t.name || '').toLowerCase().includes(q) ||
          String(t.testCode || '').toLowerCase().includes(q) ||
          String(t.category || '').toLowerCase().includes(q);
        return matchesType && matchesQuery;
      })
      .sort((a, b) => {
        const aPriced = Number(a.price) > 0 ? 1 : 0;
        const bPriced = Number(b.price) > 0 ? 1 : 0;
        if (aPriced !== bPriced) return bPriced - aPriced;
        return String(a.name || '').localeCompare(String(b.name || ''));
      })
      .slice(0, q ? 60 : 30);
  }, [lisCatalog, lisSearch, lisTypeFilter]);

  const estimatedTotal = useMemo(
    () => calculateEstimatedTotal(selectedLisTests),
    [selectedLisTests]
  );

  const minDate = useMemo(() => getTodayDateString(), []);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function toggleLisTest(test) {
    const code = test.testCode || test.id;
    setSelectedLisTests((prev) => {
      const exists = prev.some((item) => item.testCode === code);
      if (exists) {
        return prev.filter((item) => item.testCode !== code);
      }
      return [
        ...prev,
        {
          id: code,
          testCode: code,
          type: test.type || 'Test',
          name: test.name,
          price: Number(test.price) || 0,
          category: test.category || '',
        },
      ];
    });
    if (errors.tests) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.tests;
        return next;
      });
    }
  }

  function removeLisTest(testCode) {
    setSelectedLisTests((prev) => prev.filter((item) => item.testCode !== testCode));
  }

  async function handlePrescriptionChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setRxError('');

    if (file.size > 10 * 1024 * 1024) {
      setRxError('Prescription file must be 10 MB or smaller.');
      return;
    }

    setUploadingRx(true);
    try {
      const uploaded = await uploadPrescriptionFile(file);
      setForm((prev) => ({
        ...prev,
        prescriptionUrl: uploaded.prescriptionUrl,
        prescriptionExtension: uploaded.prescriptionExtension,
        hasPrescription: 'Yes — Uploaded with this booking',
      }));
      setRxFileName(file.name);
    } catch (err) {
      setRxError(
        err?.message ||
          'Could not upload prescription right now. You can still submit the form and share it on WhatsApp.'
      );
    } finally {
      setUploadingRx(false);
    }
  }

  function clearPrescription() {
    setRxFileName('');
    setRxError('');
    setForm((prev) => ({
      ...prev,
      prescriptionUrl: '',
      prescriptionExtension: '',
      hasPrescription: 'No — Preventive / General Checkup',
    }));
  }

  function validate(values) {
    const nextErrors = {};
    if (!values.fullName.trim() || values.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter the patient’s full name.';
    }
    const ageNum = Number(values.age);
    if (!values.age || Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      nextErrors.age = 'Please enter a valid age (0–120).';
    }
    const cleanPhone = values.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      nextErrors.phone = 'Please enter a valid 10-digit mobile number.';
    }
    if (values.alternatePhone.trim()) {
      const cleanAlt = values.alternatePhone.replace(/\D/g, '');
      if (cleanAlt.length < 10) {
        nextErrors.alternatePhone =
          'Enter a valid 10-digit alternate number or leave blank.';
      }
    }
    if (
      values.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
    ) {
      nextErrors.email = 'Please enter a valid email address or leave blank.';
    }
    if (
      selectedLisTests.length === 0 &&
      !values.customTests.trim() &&
      !values.prescriptionUrl
    ) {
      nextErrors.tests =
        'Select at least one test from the list, upload a prescription, or enter test names below.';
    }
    if (values.collectionType === 'Home Collection') {
      if (!values.address.trim() || values.address.trim().length < 6) {
        nextErrors.address =
          'Please enter your house/building name, road, or flat details.';
      }
      if (!values.locality.trim()) {
        nextErrors.locality = 'Please enter your area or locality in Midnapore.';
      }
      if (!values.landmark.trim()) {
        nextErrors.landmark =
          'Please share a nearby landmark to help our team reach easily.';
      }
    }
    if (values.pincode.trim() && !/^\d{6}$/.test(values.pincode.trim())) {
      nextErrors.pincode = 'Enter a valid 6-digit pincode.';
    }
    if (!values.preferredDate) {
      nextErrors.preferredDate = 'Please choose a preferred collection date.';
    }
    if (!values.preferredTimeSlot) {
      nextErrors.preferredTimeSlot = 'Please select a time slot.';
    }
    if (!values.consentToContact) {
      nextErrors.consentToContact =
        'Please confirm permission so our desk can call or message you to schedule pickup.';
    }
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    setFailedPayloadFallback(null);

    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstErrorKey = Object.keys(validationErrors)[0];
      const target = document.getElementById(
        firstErrorKey === 'tests' ? 'customTests' : firstErrorKey
      );
      if (target) target.focus();
      return;
    }

    const payload = buildBookingPayload(form, selectedLisTests);

    setIsSubmitting(true);
    try {
      const result = await submitHomeCollectionBooking(payload);
      setConfirmation(result);
      window.scrollTo(0, 0);
    } catch (err) {
      setFailedPayloadFallback(payload);
      setSubmitError(
        err?.message ||
          `We could not reach the booking server right now. Please tap "Send on WhatsApp" or call ${CLINIC.phoneDisplay} directly so your request is confirmed immediately.`
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setConfirmation(null);
    setForm(INITIAL_FORM);
    setSelectedLisTests([]);
    setRxFileName('');
    setRxError('');
    setErrors({});
    setSubmitError('');
    setFailedPayloadFallback(null);
    window.scrollTo(0, 0);
  }

  const inputClass = (hasError) =>
    `w-full rounded-md border px-3.5 py-2.5 text-sm text-ink bg-white placeholder:text-ink-subtle focus:border-navy-900 ${
      hasError ? 'border-crimson-700 bg-crimson-50/40' : 'border-line-strong'
    }`;

  return (
    <>
      <SeoHead
        title="Book Home Blood Sample Collection"
        description="Book doorstep home blood sample collection in Midnapore with J.M. Health Care (Thyrocare JM Healthcare). Choose live laboratory tests with transparent pricing, morning fasting slots 6:30 AM – 11:00 AM, non-fasting up to 7:00 PM. Call 093326 79605."
        path="/book-home-collection"
      />

      {/* Header */}
      <section className="no-print bg-canvas border-b border-line py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700 mb-2">
                Doorstep Sample Collection
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
                Book Home Collection
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-ink-muted leading-relaxed">
                Share your details and select your tests below so our phlebotomy team
                can schedule your visit anywhere in Midnapore. Pay conveniently at
                collection via UPI, Card, or Cash.
              </p>
            </div>
            <div className="shrink-0">
              <a
                href={CLINIC.phoneHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-white border border-navy-900 text-navy-900 text-sm font-semibold hover:bg-navy-50"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Prefer to Call? {CLINIC.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Main Column: Confirmation OR Form */}
            <div className="lg:col-span-8">
              {confirmation ? (
                <div className="rounded-lg border border-line-strong bg-white overflow-hidden">
                  <div className="bg-navy-900 text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="w-6 h-6 text-emerald-300 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <h2 className="font-display text-xl sm:text-2xl font-semibold">
                          Sample Collection Request Registered
                        </h2>
                        <p className="text-xs sm:text-sm text-blue-100 mt-1">
                          Booking ID:{' '}
                          <strong className="text-white font-semibold tracking-wide">
                            {confirmation.bookingId}
                          </strong>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    <div className="rounded-md bg-navy-50 border border-navy-100 p-4 text-sm text-navy-900">
                      <p>
                        Thank you,{' '}
                        <strong>
                          {confirmation.booking.title} {confirmation.booking.fullName}
                        </strong>
                        . Your booking has been saved with ID{' '}
                        <strong>{confirmation.bookingId}</strong>. Our desk will call{' '}
                        <strong>{confirmation.booking.phone}</strong> shortly to confirm
                        your collection window.
                      </p>
                    </div>

                    <div className="no-print flex flex-col sm:flex-row gap-3">
                      <a
                        href={getBookingWhatsAppHref(
                          confirmation.booking,
                          confirmation.bookingId
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-whatsapp text-white text-sm font-semibold hover:bg-whatsapp-hover"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Send Details on WhatsApp</span>
                      </a>
                      <a
                        href={CLINIC.phoneHref}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                      >
                        <Phone className="w-4 h-4" aria-hidden="true" />
                        <span>Call {CLINIC.phoneDisplay}</span>
                      </a>
                    </div>

                    {/* Printable Summary Slip (with live prices & estimated total) */}
                    <div className="rounded-md border border-line bg-canvas p-5 space-y-5 text-sm">
                      <div className="border-b border-line pb-3 flex flex-wrap justify-between gap-2">
                        <h3 className="font-semibold text-ink">Booking Summary Slip</h3>
                        <span className="text-xs font-mono font-semibold text-navy-900">
                          {confirmation.bookingId}
                        </span>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                        <div>
                          <dt className="text-xs uppercase tracking-wider text-ink-subtle">
                            Patient Name
                          </dt>
                          <dd className="font-medium text-ink mt-0.5">
                            {confirmation.booking.title} {confirmation.booking.fullName} (
                            {confirmation.booking.age} {confirmation.booking.ageUnit},{' '}
                            {confirmation.booking.gender})
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wider text-ink-subtle">
                            Contact Number
                          </dt>
                          <dd className="font-medium text-ink mt-0.5">
                            {confirmation.booking.phone}
                            {confirmation.booking.mobile2
                              ? ` / Alt: ${confirmation.booking.mobile2}`
                              : ''}
                          </dd>
                        </div>
                        {confirmation.booking.email && (
                          <div>
                            <dt className="text-xs uppercase tracking-wider text-ink-subtle">
                              Email for Digital Report
                            </dt>
                            <dd className="font-medium text-ink mt-0.5 break-all">
                              {confirmation.booking.email}
                            </dd>
                          </div>
                        )}
                        <div>
                          <dt className="text-xs uppercase tracking-wider text-ink-subtle">
                            Collection Type &amp; Patients
                          </dt>
                          <dd className="font-medium text-ink mt-0.5">
                            {confirmation.booking.collectionType} •{' '}
                            {confirmation.booking.patientCount}{' '}
                            {confirmation.booking.patientCount > 1 ? 'Patients' : 'Patient'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wider text-ink-subtle">
                            Referring Doctor
                          </dt>
                          <dd className="font-medium text-ink mt-0.5">
                            {confirmation.booking.referedDr || 'Self'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wider text-ink-subtle">
                            Prescription
                          </dt>
                          <dd className="font-medium text-ink mt-0.5">
                            {confirmation.booking.prescriptionUrl
                              ? `Uploaded (${confirmation.booking.prescriptionExtension || 'File'})`
                              : confirmation.booking.hasPrescription}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-xs uppercase tracking-wider text-ink-subtle mb-1.5">
                            Selected Tests &amp; Pricing
                          </dt>
                          <dd className="space-y-1.5">
                            {confirmation.booking.testsRequested?.length > 0 ? (
                              <>
                                <ul className="divide-y divide-line rounded border border-line bg-white">
                                  {confirmation.booking.testsRequested.map((t, idx) => (
                                    <li
                                      key={t.testCode || idx}
                                      className="px-3 py-2 flex items-center justify-between gap-3 text-xs sm:text-sm"
                                    >
                                      <span className="font-medium text-ink">
                                        {t.name}{' '}
                                        {t.testCode && (
                                          <span className="text-ink-subtle font-mono text-[11px]">
                                            ({t.testCode})
                                          </span>
                                        )}
                                      </span>
                                      <span className="font-semibold text-navy-900 shrink-0">
                                        {formatPrice(t.price)}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                                <div className="flex items-center justify-between px-3 py-2 rounded bg-navy-50 border border-navy-100 text-xs sm:text-sm font-semibold text-navy-900">
                                  <span>Estimated Total</span>
                                  <span>
                                    {
                                      calculateEstimatedTotal(
                                        confirmation.booking.testsRequested
                                      ).label
                                    }
                                  </span>
                                </div>
                              </>
                            ) : (
                              <span className="font-medium text-ink">
                                See custom test note / prescription
                              </span>
                            )}
                          </dd>
                          {confirmation.booking.customTests && (
                            <p className="text-ink-muted mt-1.5">
                              Additional Tests: {confirmation.booking.customTests}
                            </p>
                          )}
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wider text-ink-subtle">
                            Preferred Date &amp; Slot
                          </dt>
                          <dd className="font-medium text-ink mt-0.5">
                            {confirmation.booking.preferredDate} •{' '}
                            {confirmation.booking.timeSlotLabel ||
                              confirmation.booking.timeSlot}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wider text-ink-subtle">
                            Preferred Payment Mode
                          </dt>
                          <dd className="font-medium text-ink mt-0.5">
                            {confirmation.booking.paymentMode}
                          </dd>
                        </div>
                        {confirmation.booking.collectionType === 'Home Collection' && (
                          <div className="sm:col-span-2">
                            <dt className="text-xs uppercase tracking-wider text-ink-subtle">
                              Collection Address
                            </dt>
                            <dd className="font-medium text-ink mt-0.5">
                              {confirmation.booking.address},{' '}
                              {confirmation.booking.locality} (Landmark:{' '}
                              {confirmation.booking.landmark}), Midnapore –{' '}
                              {confirmation.booking.pincode}
                            </dd>
                          </div>
                        )}
                        {confirmation.booking.instructions && (
                          <div className="sm:col-span-2">
                            <dt className="text-xs uppercase tracking-wider text-ink-subtle">
                              Special Instructions
                            </dt>
                            <dd className="font-medium text-ink mt-0.5">
                              {confirmation.booking.instructions}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-line-strong text-sm font-medium text-ink hover:bg-canvas"
                      >
                        <Printer className="w-4 h-4" aria-hidden="true" />
                        <span>Print Summary</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-navy-900 hover:underline"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>Submit Another Request</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="rounded-lg border border-line bg-white divide-y divide-line"
                >
                  {submitError && (
                    <div
                      role="alert"
                      className="p-4 sm:p-5 bg-crimson-50 border-b border-crimson-100 space-y-3"
                    >
                      <div className="flex items-start gap-2.5 text-sm text-crimson-800">
                        <AlertCircle
                          className="w-4 h-4 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <p>{submitError}</p>
                      </div>
                      {failedPayloadFallback && (
                        <div className="flex flex-wrap gap-2.5 pl-6">
                          <a
                            href={getBookingWhatsAppHref(failedPayloadFallback)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-whatsapp text-white text-xs font-semibold hover:bg-whatsapp-hover"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Send Details on WhatsApp</span>
                          </a>
                          <a
                            href={CLINIC.phoneHref}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800"
                          >
                            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Call {CLINIC.phoneDisplay}</span>
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Section 1: Patient Details */}
                  <fieldset
                    className="p-5 sm:p-7 space-y-5"
                    aria-labelledby="section-patient-heading"
                  >
                    <div>
                      <h2
                        id="section-patient-heading"
                        className="text-lg font-display font-semibold text-ink"
                      >
                        1. Patient Details
                      </h2>
                      <p className="text-xs text-ink-subtle mt-1">
                        Fields marked with * are required for accurate laboratory
                        registration.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="collectionType"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Collection Mode
                        </label>
                        <select
                          id="collectionType"
                          value={form.collectionType}
                          onChange={(e) => updateField('collectionType', e.target.value)}
                          className={inputClass(false)}
                        >
                          <option value="Home Collection">Home Collection</option>
                          <option value="Inside">Visit Center (Midnapore)</option>
                        </select>
                      </div>

                      <div className="sm:col-span-1">
                        <label
                          htmlFor="title"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Title
                        </label>
                        <select
                          id="title"
                          value={form.title}
                          onChange={(e) => updateField('title', e.target.value)}
                          className={inputClass(false)}
                        >
                          <option value="Mr">Mr</option>
                          <option value="Ms">Ms</option>
                          <option value="Mrs">Mrs</option>
                          <option value="Dr">Dr</option>
                          <option value="Master">Master</option>
                          <option value="Baby">Baby</option>
                        </select>
                      </div>

                      <div className="sm:col-span-3">
                        <label
                          htmlFor="fullName"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Patient Full Name *
                        </label>
                        <input
                          id="fullName"
                          name="fullName"
                          type="text"
                          required
                          autoComplete="name"
                          value={form.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          placeholder="e.g., Subhasish Mukherjee"
                          className={inputClass(errors.fullName)}
                        />
                        {errors.fullName && (
                          <p className="mt-1 text-xs text-crimson-700">{errors.fullName}</p>
                        )}
                      </div>

                      <div className="sm:col-span-1">
                        <label
                          htmlFor="age"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Age *
                        </label>
                        <input
                          id="age"
                          name="age"
                          type="number"
                          min="0"
                          max="120"
                          required
                          value={form.age}
                          onChange={(e) => updateField('age', e.target.value)}
                          placeholder="42"
                          className={inputClass(errors.age)}
                        />
                        {errors.age && (
                          <p className="mt-1 text-xs text-crimson-700">{errors.age}</p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="ageUnit"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Age Unit
                        </label>
                        <select
                          id="ageUnit"
                          value={form.ageUnit}
                          onChange={(e) => updateField('ageUnit', e.target.value)}
                          className={inputClass(false)}
                        >
                          <option value="Years">Years</option>
                          <option value="Months">Months</option>
                          <option value="Days">Days</option>
                        </select>
                      </div>

                      <div className="sm:col-span-3">
                        <label
                          htmlFor="gender"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Gender *
                        </label>
                        <select
                          id="gender"
                          name="gender"
                          value={form.gender}
                          onChange={(e) => updateField('gender', e.target.value)}
                          className={inputClass(false)}
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div className="sm:col-span-3">
                        <label
                          htmlFor="phone"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Mobile Number (Calling / WhatsApp) *
                        </label>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          required
                          autoComplete="tel"
                          value={form.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          placeholder="10-digit mobile number"
                          className={inputClass(errors.phone)}
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs text-crimson-700">{errors.phone}</p>
                        )}
                      </div>

                      <div className="sm:col-span-3">
                        <label
                          htmlFor="alternatePhone"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Alternate Phone (Optional)
                        </label>
                        <input
                          id="alternatePhone"
                          name="alternatePhone"
                          type="tel"
                          value={form.alternatePhone}
                          onChange={(e) => updateField('alternatePhone', e.target.value)}
                          placeholder="Optional family contact"
                          className={inputClass(errors.alternatePhone)}
                        />
                        {errors.alternatePhone && (
                          <p className="mt-1 text-xs text-crimson-700">
                            {errors.alternatePhone}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-3">
                        <label
                          htmlFor="email"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Email for Digital Report (Optional)
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="name@example.com"
                          className={inputClass(errors.email)}
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-crimson-700">{errors.email}</p>
                        )}
                      </div>

                      <div className="sm:col-span-3">
                        <label
                          htmlFor="referedDr"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Referring Doctor (Optional)
                        </label>
                        <input
                          id="referedDr"
                          type="text"
                          value={form.referedDr}
                          onChange={(e) => updateField('referedDr', e.target.value)}
                          placeholder="Leave blank for Self"
                          className={inputClass(false)}
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label
                          htmlFor="patientCount"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Number of Patients
                        </label>
                        <select
                          id="patientCount"
                          name="patientCount"
                          value={form.patientCount}
                          onChange={(e) => updateField('patientCount', e.target.value)}
                          className={inputClass(false)}
                        >
                          <option value="1">1 Patient</option>
                          <option value="2">2 Patients</option>
                          <option value="3">3 Patients</option>
                          <option value="4">4 Patients</option>
                          <option value="5">5 or more Patients</option>
                        </select>
                      </div>
                    </div>
                  </fieldset>

                  {/* Section 2: Clean Live Test Selector + Optional Rx */}
                  <fieldset
                    className="p-5 sm:p-7 space-y-5"
                    aria-labelledby="section-tests-heading"
                  >
                    <div>
                      <h2
                        id="section-tests-heading"
                        className="text-lg font-display font-semibold text-ink"
                      >
                        2. Select Tests &amp; Prescription
                      </h2>
                      <p className="text-xs text-ink-subtle mt-1">
                        Search and add tests from our live Main LIS catalog with prices,
                        or upload a prescription.{' '}
                        <Link to="/services" className="text-navy-900 underline">
                          Browse full directory
                        </Link>
                        .
                      </p>
                    </div>

                    {/* Selected tests summary + Estimated Total */}
                    {selectedLisTests.length > 0 && (
                      <div className="space-y-3 rounded-md bg-navy-50/70 border border-navy-100 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wider text-navy-900">
                            Selected Tests ({selectedLisTests.length})
                          </p>
                          <p className="text-sm font-bold text-navy-900">
                            Estimated Total: {estimatedTotal.label}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {selectedLisTests.map((t) => (
                            <span
                              key={t.testCode}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white border border-navy-100 text-xs font-medium text-navy-900"
                            >
                              <span>
                                {t.name} •{' '}
                                <strong className="font-bold">
                                  {formatPrice(t.price)}
                                </strong>
                              </span>
                              <button
                                type="button"
                                onClick={() => removeLisTest(t.testCode)}
                                aria-label={`Remove ${t.name}`}
                                className="hover:text-crimson-700"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Clean Search & Test List */}
                    {lisLoading ? (
                      <div className="rounded-md border border-line bg-canvas p-4 text-xs text-ink-muted">
                        Loading live laboratory tests...
                      </div>
                    ) : lisLoadFailed || lisCatalog.length === 0 ? (
                      <div className="rounded-md border border-line bg-canvas p-4 text-xs text-ink-muted">
                        Live test list is currently unavailable. Please enter the test
                        names below, upload a prescription, or call{' '}
                        <a
                          href={CLINIC.phoneHref}
                          className="font-semibold text-navy-900 underline"
                        >
                          {CLINIC.phoneDisplay}
                        </a>
                        .
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <label
                            htmlFor="lis-picker-search"
                            className="text-sm font-medium text-ink"
                          >
                            Search Lab Tests ({lisCatalog.length})
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {PICKER_TYPES.map((pt) => (
                              <button
                                key={pt.id}
                                type="button"
                                onClick={() => setLisTypeFilter(pt.id)}
                                className={`px-2.5 py-1 rounded text-xs font-medium border ${
                                  lisTypeFilter === pt.id
                                    ? 'bg-navy-900 text-white border-navy-900'
                                    : 'bg-white text-ink-muted border-line hover:border-navy-900'
                                }`}
                              >
                                {pt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="relative">
                          <Search
                            className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            id="lis-picker-search"
                            type="search"
                            value={lisSearch}
                            onChange={(e) => setLisSearch(e.target.value)}
                            placeholder="Type test name, code, or department (e.g., CBC, Hemoglobin, Glucose, Thyroid)..."
                            className="w-full rounded-md border border-line-strong pl-9 pr-3 py-2.5 text-sm text-ink bg-white placeholder:text-ink-subtle focus:border-navy-900"
                          />
                        </div>

                        {browseCatalogList.length > 0 ? (
                          <ul className="rounded-md border border-line bg-canvas divide-y divide-line max-h-72 overflow-y-auto">
                            {browseCatalogList.map((item) => {
                              const alreadyAdded = selectedLisTests.some(
                                (s) => s.testCode === item.testCode
                              );
                              const hasPrice = Number(item.price) > 0;
                              return (
                                <li
                                  key={item.testCode}
                                  className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm"
                                >
                                  <div className="min-w-0">
                                    <p className="font-medium text-ink truncate">
                                      {item.name}
                                    </p>
                                    <p className="text-xs text-ink-subtle">
                                      {item.category} • {item.type} ({item.testCode})
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-3 shrink-0">
                                    <span
                                      className={`text-xs sm:text-sm font-bold ${
                                        hasPrice ? 'text-navy-900' : 'text-ink-subtle'
                                      }`}
                                    >
                                      {formatPrice(item.price)}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => toggleLisTest(item)}
                                      className={`px-3 py-1.5 rounded text-xs font-semibold border ${
                                        alreadyAdded
                                          ? 'bg-white text-crimson-700 border-crimson-200 hover:bg-crimson-50'
                                          : 'bg-navy-900 text-white border-navy-900 hover:bg-navy-800'
                                      }`}
                                    >
                                      {alreadyAdded ? 'Remove' : 'Add'}
                                    </button>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="text-xs text-ink-subtle">
                            No tests matched &ldquo;{lisSearch}&rdquo;. Enter custom test
                            names below or upload your prescription.
                          </p>
                        )}
                      </div>
                    )}

                    {errors.tests && (
                      <p className="text-xs text-crimson-700">{errors.tests}</p>
                    )}

                    <div>
                      <label
                        htmlFor="customTests"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Specific Test Names / Doctor&apos;s Notes (Optional)
                      </label>
                      <textarea
                        id="customTests"
                        name="customTests"
                        rows="2"
                        value={form.customTests}
                        onChange={(e) => updateField('customTests', e.target.value)}
                        placeholder="e.g., Additional tests or family member's tests"
                        className={inputClass(false)}
                      />
                    </div>

                    {/* Optional Prescription Upload */}
                    <div className="rounded-md border border-dashed border-line-strong bg-canvas p-4 space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-ink">
                            Upload Doctor&apos;s Prescription (Optional)
                          </p>
                          <p className="text-xs text-ink-subtle">
                            JPG, PNG, WEBP, or PDF up to 10 MB. Not required for
                            preventive checkups.
                          </p>
                        </div>

                        {form.prescriptionUrl ? (
                          <div className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            <span className="truncate max-w-[160px]">
                              {rxFileName || `Uploaded (${form.prescriptionExtension})`}
                            </span>
                            <button
                              type="button"
                              onClick={clearPrescription}
                              className="text-crimson-700 hover:underline ml-1"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-white border border-navy-900 text-navy-900 text-xs font-semibold hover:bg-navy-50 cursor-pointer whitespace-nowrap">
                            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{uploadingRx ? 'Uploading...' : 'Choose File'}</span>
                            <input
                              type="file"
                              accept="image/*,application/pdf"
                              onChange={handlePrescriptionChange}
                              disabled={uploadingRx}
                              className="sr-only"
                            />
                          </label>
                        )}
                      </div>
                      {rxError && <p className="text-xs text-crimson-700">{rxError}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="fastingStatus"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Fasting Status
                        </label>
                        <select
                          id="fastingStatus"
                          name="fastingStatus"
                          value={form.fastingStatus}
                          onChange={(e) => updateField('fastingStatus', e.target.value)}
                          className={inputClass(false)}
                        >
                          <option value="Fasting (10–12 hrs overnight)">
                            Fasting (10–12 hrs overnight)
                          </option>
                          <option value="Non-Fasting">Non-Fasting</option>
                          <option value="Not Sure — Please Guide Me">
                            Not Sure — Please Guide Me
                          </option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="hasPrescription"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Doctor&apos;s Prescription Status
                        </label>
                        <select
                          id="hasPrescription"
                          name="hasPrescription"
                          value={form.hasPrescription}
                          onChange={(e) => updateField('hasPrescription', e.target.value)}
                          className={inputClass(false)}
                        >
                          <option value="No — Preventive / General Checkup">
                            No — Preventive / General Checkup
                          </option>
                          <option value="Yes — Uploaded with this booking">
                            Yes — Uploaded above
                          </option>
                          <option value="Yes — I will show it at home collection">
                            Yes — Will show during collection
                          </option>
                          <option value="Yes — I will share on WhatsApp">
                            Yes — Will share on WhatsApp
                          </option>
                        </select>
                      </div>
                    </div>
                  </fieldset>

                  {/* Section 3: Collection Address & Preferred Slot */}
                  <fieldset
                    className="p-5 sm:p-7 space-y-5"
                    aria-labelledby="section-address-heading"
                  >
                    <h2
                      id="section-address-heading"
                      className="text-lg font-display font-semibold text-ink"
                    >
                      3. Collection Address &amp; Schedule
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {form.collectionType === 'Home Collection' && (
                        <>
                          <div className="sm:col-span-2">
                            <label
                              htmlFor="address"
                              className="block text-sm font-medium text-ink mb-1.5"
                            >
                              Full Doorstep Address *
                            </label>
                            <textarea
                              id="address"
                              name="address"
                              rows="2"
                              required
                              autoComplete="street-address"
                              value={form.address}
                              onChange={(e) => updateField('address', e.target.value)}
                              placeholder="House / Flat number, Floor, Building name, Road"
                              className={inputClass(errors.address)}
                            />
                            {errors.address && (
                              <p className="mt-1 text-xs text-crimson-700">
                                {errors.address}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="locality"
                              className="block text-sm font-medium text-ink mb-1.5"
                            >
                              Area / Locality in Midnapore *
                            </label>
                            <input
                              id="locality"
                              name="locality"
                              type="text"
                              required
                              list="midnapore-localities"
                              value={form.locality}
                              onChange={(e) => updateField('locality', e.target.value)}
                              placeholder="e.g., Aurobindo Nagar"
                              className={inputClass(errors.locality)}
                            />
                            <datalist id="midnapore-localities">
                              {MIDNAPORE_LOCALITIES.map((area) => (
                                <option key={area} value={area} />
                              ))}
                            </datalist>
                            {errors.locality && (
                              <p className="mt-1 text-xs text-crimson-700">
                                {errors.locality}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="landmark"
                              className="block text-sm font-medium text-ink mb-1.5"
                            >
                              Nearby Landmark *
                            </label>
                            <input
                              id="landmark"
                              name="landmark"
                              type="text"
                              required
                              value={form.landmark}
                              onChange={(e) => updateField('landmark', e.target.value)}
                              placeholder="e.g., Near Judges Court / Temple / School"
                              className={inputClass(errors.landmark)}
                            />
                            {errors.landmark && (
                              <p className="mt-1 text-xs text-crimson-700">
                                {errors.landmark}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="pincode"
                              className="block text-sm font-medium text-ink mb-1.5"
                            >
                              Pincode
                            </label>
                            <input
                              id="pincode"
                              name="pincode"
                              type="text"
                              inputMode="numeric"
                              maxLength="6"
                              value={form.pincode}
                              onChange={(e) => updateField('pincode', e.target.value)}
                              className={inputClass(errors.pincode)}
                            />
                            {errors.pincode && (
                              <p className="mt-1 text-xs text-crimson-700">
                                {errors.pincode}
                              </p>
                            )}
                          </div>
                        </>
                      )}

                      <div>
                        <label
                          htmlFor="preferredDate"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Preferred Date *
                        </label>
                        <input
                          id="preferredDate"
                          name="preferredDate"
                          type="date"
                          required
                          min={minDate}
                          value={form.preferredDate}
                          onChange={(e) => updateField('preferredDate', e.target.value)}
                          className={inputClass(errors.preferredDate)}
                        />
                        {errors.preferredDate && (
                          <p className="mt-1 text-xs text-crimson-700">
                            {errors.preferredDate}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="preferredTimeSlot"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Preferred Time Slot *
                        </label>
                        <select
                          id="preferredTimeSlot"
                          name="preferredTimeSlot"
                          value={form.preferredTimeSlot}
                          onChange={(e) =>
                            updateField('preferredTimeSlot', e.target.value)
                          }
                          className={inputClass(errors.preferredTimeSlot)}
                        >
                          {HOME_COLLECTION_SLOTS.map((slot) => (
                            <option key={slot.value} value={slot.value}>
                              {slot.label} ({slot.type})
                            </option>
                          ))}
                        </select>
                        {errors.preferredTimeSlot && (
                          <p className="mt-1 text-xs text-crimson-700">
                            {errors.preferredTimeSlot}
                          </p>
                        )}
                      </div>
                    </div>
                  </fieldset>

                  {/* Section 4: Payment Preference & Special Notes */}
                  <fieldset
                    className="p-5 sm:p-7 space-y-5"
                    aria-labelledby="section-payment-heading"
                  >
                    <h2
                      id="section-payment-heading"
                      className="text-lg font-display font-semibold text-ink"
                    >
                      4. Payment Preference &amp; Instructions
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="paymentMode"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Preferred Payment Mode at Collection
                        </label>
                        <select
                          id="paymentMode"
                          name="paymentMode"
                          value={form.paymentMode}
                          onChange={(e) => updateField('paymentMode', e.target.value)}
                          className={inputClass(false)}
                        >
                          {CLINIC.payments.map((mode) => (
                            <option key={mode} value={mode}>
                              {mode}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="specialInstructions"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Special Instructions (Optional)
                        </label>
                        <textarea
                          id="specialInstructions"
                          name="specialInstructions"
                          rows="2"
                          value={form.specialInstructions}
                          onChange={(e) =>
                            updateField('specialInstructions', e.target.value)
                          }
                          placeholder="e.g., Senior citizen at home, please call before arriving, gate code, wheelchair note, pediatric sample"
                          className={inputClass(false)}
                        />
                      </div>
                    </div>

                    <div className="pt-1">
                      <label className="flex items-start gap-2.5 text-xs sm:text-sm text-ink-muted cursor-pointer">
                        <input
                          id="consentToContact"
                          type="checkbox"
                          checked={form.consentToContact}
                          onChange={(e) =>
                            updateField('consentToContact', e.target.checked)
                          }
                          className="h-4 w-4 accent-navy-900 mt-0.5 shrink-0"
                        />
                        <span>
                          I give permission to J.M. Health Care to contact me by phone or
                          WhatsApp to confirm my sample collection slot and share
                          laboratory reports.
                        </span>
                      </label>
                      {errors.consentToContact && (
                        <p className="mt-1.5 text-xs text-crimson-700">
                          {errors.consentToContact}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 flex flex-col sm:flex-row gap-3">
                      <button
                        type="submit"
                        disabled={isSubmitting || uploadingRx}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-navy-900 text-white text-sm sm:text-[15px] font-semibold hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
                      >
                        <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {isSubmitting
                            ? 'Submitting Booking...'
                            : 'Submit Home Collection Request'}
                        </span>
                      </button>
                      <a
                        href={CLINIC.phoneHref}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md border border-navy-900 text-navy-900 text-sm font-semibold hover:bg-navy-50 whitespace-nowrap"
                      >
                        <Phone className="w-4 h-4" aria-hidden="true" />
                        <span>Call Instead</span>
                      </a>
                    </div>
                  </fieldset>
                </form>
              )}
            </div>

            {/* Right Sticky Sidebar */}
            <aside className="no-print lg:col-span-4 space-y-5 lg:sticky lg:top-32">
              {/* Click to Call Card */}
              <div className="rounded-lg bg-navy-900 text-white p-6 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                  Instant Phone Booking
                </p>
                <h2 className="font-display text-xl font-semibold">
                  Prefer to Book by Calling?
                </h2>
                <p className="text-sm text-blue-100 leading-relaxed">
                  Speak directly with our Midnapore center desk to schedule doorstep
                  sample collection, clarify fasting rules, or confirm test details.
                </p>
                <div className="space-y-2.5 pt-1">
                  <a
                    href={CLINIC.phoneHref}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-white text-navy-900 text-sm font-semibold hover:bg-navy-50"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>Call {CLINIC.phoneDisplay}</span>
                  </a>
                  <a
                    href={buildWhatsAppHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-whatsapp text-white text-sm font-semibold hover:bg-whatsapp-hover"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Collection Timings */}
              <div className="rounded-lg border border-line bg-canvas p-5 space-y-3">
                <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
                  <Clock className="w-4 h-4 text-navy-900" aria-hidden="true" />
                  <span>Collection &amp; Center Hours</span>
                </h3>
                <dl className="space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between gap-3 border-b border-line pb-2">
                    <dt className="text-ink-muted">Fasting Collection</dt>
                    <dd className="font-semibold text-ink text-right">
                      {CLINIC.hours.homeFasting}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-line pb-2">
                    <dt className="text-ink-muted">Non-Fasting Collection</dt>
                    <dd className="font-semibold text-ink text-right">
                      {CLINIC.hours.homeNonFasting}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">Center Open Daily</dt>
                    <dd className="font-semibold text-ink text-right">
                      7:00 AM – 1:00 PM
                      <br />
                      4:00 PM – 8:30 PM
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Helpful Notes */}
              <div className="rounded-lg border border-line bg-white p-5 space-y-3">
                <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
                  <Info className="w-4 h-4 text-crimson-700" aria-hidden="true" />
                  <span>Good to Know</span>
                </h3>
                <ul className="space-y-2 text-xs sm:text-[13px] text-ink-muted leading-relaxed">
                  <li className="flex items-start gap-2">
                    <ShieldCheck
                      className="w-4 h-4 text-navy-900 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      Reports are generally delivered within 6 hours of samples reaching
                      the lab.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2
                      className="w-4 h-4 text-navy-900 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      No doctor&apos;s prescription needed for standard preventive health
                      packages.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CreditCard
                      className="w-4 h-4 text-navy-900 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      Pay at collection via UPI / Google Pay, Debit/Credit Card, or Cash.
                    </span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
