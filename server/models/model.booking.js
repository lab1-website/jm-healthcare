import mongoose from 'mongoose';

const requestedTestSchema = new mongoose.Schema(
  {
    id: { type: String, default: '' },
    testCode: { type: String, default: '', trim: true },
    type: {
      type: String,
      enum: ['Test', 'Profile', 'Package', 'Template', 'Custom'],
      default: 'Test',
    },
    lisType: {
      type: String,
      enum: ['TEST', 'PROF', 'PKG', 'TEMPLATE'],
      default: 'TEST',
    },
    name: { type: String, required: true, trim: true },
    /**
     * Authoritative price resolved server-side from MongoDB TestItem.
     * Kept internal for SEND_BOOKING & LIS reporting; never exposed in public patient UI.
     */
    price: { type: Number, default: 0 },
    category: { type: String, default: '' },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    lisReferenceId: {
      type: String,
      default: '',
      index: true,
      trim: true,
    },
    lisSyncStatus: {
      type: String,
      enum: ['pending', 'synced', 'failed', 'skipped'],
      default: 'pending',
      index: true,
    },
    lisSyncError: {
      type: String,
      default: '',
    },
    lisSyncedAt: {
      type: Date,
      default: null,
    },

    type: { type: String, default: 'sample_collection' },
    collectionType: {
      type: String,
      enum: ['Home Collection', 'Inside'],
      default: 'Home Collection',
    },
    sampleType: {
      type: String,
      default: 'Outside',
    },
    outsideSample: {
      type: Boolean,
      default: true,
    },

    title: {
      type: String,
      default: 'Mr',
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    age: {
      type: Number,
      required: true,
      min: 0,
      max: 130,
    },
    ageUnit: {
      type: String,
      enum: ['Years', 'Months', 'Days'],
      default: 'Years',
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      default: 'Male',
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    mobile2: {
      type: String,
      default: '',
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
    },
    patientCount: {
      type: Number,
      default: 1,
      min: 1,
    },

    referedDr: {
      type: String,
      default: 'Self',
      trim: true,
    },
    referedDrId: {
      type: String,
      default: '',
      trim: true,
    },
    doctorForCommission: {
      type: String,
      default: 'Self',
      trim: true,
    },
    commissionDoctorId: {
      type: String,
      default: '',
      trim: true,
    },
    collectionCenter: {
      type: String,
      required: true,
      trim: true,
    },
    branch: {
      type: String,
      default: '0',
      trim: true,
    },

    address: {
      type: String,
      default: '',
      trim: true,
    },
    locality: {
      type: String,
      default: '',
      trim: true,
    },
    landmark: {
      type: String,
      default: '',
      trim: true,
    },
    city: {
      type: String,
      default: 'Midnapore',
      trim: true,
    },
    pincode: {
      type: String,
      default: '721101',
      trim: true,
    },
    preferredDate: {
      type: String,
      default: '',
      trim: true,
    },
    timeSlot: {
      type: String,
      default: '',
      trim: true,
    },
    timeSlotLabel: {
      type: String,
      default: '',
      trim: true,
    },
    fastingStatus: {
      type: String,
      default: '',
      trim: true,
    },
    hasPrescription: {
      type: String,
      default: '',
      trim: true,
    },
    paymentMode: {
      type: String,
      default: 'UPI / Google Pay',
      trim: true,
    },
    customTests: {
      type: String,
      default: '',
      trim: true,
    },
    instructions: {
      type: String,
      default: '',
      trim: true,
    },

    prescriptionUrl: {
      type: String,
      default: '',
    },
    prescriptionExtension: {
      type: String,
      default: '',
    },

    testsRequested: {
      type: [requestedTestSchema],
      default: [],
    },
    totalPrice: {
      type: Number,
      default: 0,
    },
    consentToContact: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Collected', 'Cancelled'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
    collection: 'bookings',
  }
);

bookingSchema.index({ createdAt: -1 });

export const Booking =
  mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
