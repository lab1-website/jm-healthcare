import mongoose from 'mongoose';

const testItemSchema = new mongoose.Schema(
  {
    testCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    /**
     * Stored strictly server-side so SEND_BOOKING can send authoritative string
     * prices to the Main LIS Server. NEVER returned by public GET /api/tests routes.
     */
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    priceRaw: {
      type: String,
      default: '0',
    },
    type: {
      type: String,
      enum: ['Test', 'Profile', 'Package', 'Template'],
      default: 'Test',
      index: true,
    },
    lisType: {
      type: String,
      enum: ['TEST', 'PROF', 'PKG', 'TEMPLATE'],
      default: 'TEST',
    },
    deptName: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      default: 'General Pathology',
      trim: true,
      index: true,
    },
    status: {
      type: String,
      default: 'Active',
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastSyncedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: 'test_items',
  }
);

testItemSchema.index({ name: 'text', testCode: 'text', category: 'text' });

export const TestItem =
  mongoose.models.TestItem || mongoose.model('TestItem', testItemSchema);
