import { TestItem } from '../models/model.test.js';
import { getSyncStatus, syncTestsCatalog } from '../services/service.lifecareserver.js';

/**
 * Public test catalog projection — returns live `price` synced from Main LIS Server.
 */
const PUBLIC_TEST_PROJECTION = '-priceRaw -__v';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getTests(req, res, next) {
  try {
    const { category = '', type = '', search = '', limit = '1000' } = req.query;
    const filter = { isActive: true };

    if (category && String(category).trim() && String(category).toLowerCase() !== 'all') {
      filter.category = new RegExp(`^${escapeRegex(String(category).trim())}$`, 'i');
    }

    if (type && String(type).trim() && String(type).toLowerCase() !== 'all') {
      filter.type = new RegExp(`^${escapeRegex(String(type).trim())}$`, 'i');
    }

    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ name: rx }, { testCode: rx }, { category: rx }, { deptName: rx }];
    }

    const parsedLimit = Math.min(
      Math.max(Number.parseInt(String(limit), 10) || 1000, 1),
      2000
    );

    let tests = await TestItem.find(filter)
      .select(PUBLIC_TEST_PROJECTION)
      .sort({ price: -1, name: 1 })
      .limit(parsedLimit)
      .lean();

    // Auto-sync on first empty catalog read (matching mahamaya)
    if (tests.length === 0 && !search) {
      try {
        const totalInDb = await TestItem.countDocuments({ isActive: true });
        if (totalInDb === 0) {
          await syncTestsCatalog();
          tests = await TestItem.find(filter)
            .select(PUBLIC_TEST_PROJECTION)
            .sort({ price: -1, name: 1 })
            .limit(parsedLimit)
            .lean();
        }
      } catch (syncErr) {
        console.warn('[getTests] On-demand LIS sync warning:', syncErr.message);
      }
    }

    return res.json({
      success: true,
      count: tests.length,
      tests,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPackages(_req, res, next) {
  try {
    const packages = await TestItem.find({
      isActive: true,
      type: { $in: ['Package', 'Profile'] },
    })
      .select(PUBLIC_TEST_PROJECTION)
      .sort({ price: -1, name: 1 })
      .lean();

    return res.json({
      success: true,
      count: packages.length,
      packages,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getCategories(_req, res, next) {
  try {
    const grouped = await TestItem.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const categories = grouped
      .filter((item) => item._id)
      .map((item) => ({ name: item._id, count: item.count }));

    return res.json({
      success: true,
      categories,
    });
  } catch (err) {
    return next(err);
  }
}

export async function triggerTestSync(_req, res, next) {
  try {
    const summary = await syncTestsCatalog();
    return res.json({
      success: true,
      summary,
      status: getSyncStatus(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getSyncInfo(_req, res) {
  return res.json({
    success: true,
    status: getSyncStatus(),
  });
}
