// backend/middleware/requireAdmin.js
//
// ⚠️ PROTOTYPE-ONLY role guard.
// Reads the role from the 'x-user-role' header.
// NOT secure — replace with JWT verification before submission.
//
module.exports = function requireAdmin(req, res, next) {
  const role = req.header('x-user-role')

  if (role !== 'admin') {
    return res.status(403).json({
      message: 'Admin access required.'
    })
  }

  next()
}