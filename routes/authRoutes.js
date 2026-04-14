const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

router.get("/login", (req, res) => {
  res.render("login", { loi: null });
});

router.post("/login", async (req, res) => {
  try {
    const { tenDangNhap, matKhau } = req.body;

    const nguoiDung = await User.findOne({ username: tenDangNhap });

    if (!nguoiDung) {
      return res.render("login", { loi: "Sai tên đăng nhập hoặc mật khẩu" });
    }

    const dungMatKhau = await bcrypt.compare(matKhau, nguoiDung.password);

    if (!dungMatKhau) {
      return res.render("login", { loi: "Sai tên đăng nhập hoặc mật khẩu" });
    }

    req.session.user = {
      id: nguoiDung._id,
      username: nguoiDung.username,
      fullName: nguoiDung.fullName,
      role: nguoiDung.role,
    };

    return res.redirect("/dashboard");
  } catch (error) {
    return res.render("login", { loi: "Đã xảy ra lỗi khi đăng nhập" });
  }
});

router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

module.exports = router;