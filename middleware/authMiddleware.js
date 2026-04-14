function kiemTraDangNhap(req, res, next) {
  if (!req.session.user) {
    return res.redirect("/login");
  }
  next();
}

function kiemTraAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== "admin") {
    return res.status(403).send("Bạn không có quyền truy cập trang này");
  }
  next();
}

function kiemTraStaff(req, res, next) {
  if (!req.session.user || (req.session.user.role !== "admin" && req.session.user.role !== "staff")) {
    return res.status(403).send("Bạn không có quyền truy cập trang này");
  }
  next();
}

module.exports = {
  kiemTraDangNhap,
  kiemTraAdmin,
  kiemTraStaff,
};