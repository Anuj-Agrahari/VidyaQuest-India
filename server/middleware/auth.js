import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'odisha-vidyaquest-sih-secret-2026';

export function signToken(user) {
  return jwt.sign(
    {
      userId: user.userId,
      role: user.role,
      name: user.name,
      studentCode: user.studentCode || null,
      teacherCode: user.teacherCode || null,
      schoolId: user.schoolId || null
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : req.query.token;
  if (!token) {
    return res.status(401).json({ error: 'Authentication token required' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden: requires role ${roles.join(' or ')}` });
    }
    return next();
  };
}
