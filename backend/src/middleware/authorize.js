/**
 * Role-based authorization middleware.
 * Usage: authorize('admin', 'warehouse_staff')
 * Must be used AFTER auth middleware.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Chưa xác thực' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role '${req.user.role}' không có quyền truy cập tài nguyên này`,
      });
    }

    next();
  };
};

export default authorize;
