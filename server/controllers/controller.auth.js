import jwt from 'jsonwebtoken';
import { ENV } from '../config/config.env.js';
import { safeCompare } from '../middleware/middleware.auth.js';

export async function loginAdmin(req, res) {
  if (!ENV.ADMIN_PASSWORD || !ENV.JWT_SECRET) {
    return res.status(503).json({
      success: false,
      message: 'Admin credentials are not configured on the server.',
    });
  }

  const { username, password } = req.body || {};
  const validUser = safeCompare(username || '', ENV.ADMIN_USERNAME);
  const validPass = safeCompare(password || '', ENV.ADMIN_PASSWORD);

  if (!validUser || !validPass) {
    return res.status(401).json({
      success: false,
      message: 'Invalid username or password.',
    });
  }

  const token = jwt.sign(
    { role: 'admin', username: ENV.ADMIN_USERNAME },
    ENV.JWT_SECRET,
    { expiresIn: '12h' }
  );

  return res.json({
    success: true,
    token,
    user: { username: ENV.ADMIN_USERNAME, role: 'admin' },
  });
}

export async function getAuthStatus(req, res) {
  return res.json({
    success: true,
    user: { username: req.admin.username, role: req.admin.role },
  });
}
