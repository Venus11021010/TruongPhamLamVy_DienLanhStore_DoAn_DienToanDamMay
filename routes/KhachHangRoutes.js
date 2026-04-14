const express = require("express");
const { kiemTraStaff } = require("../middleware/authMiddleware");
const KhachHang = require("../models/KhachHang");
const { taoMaKhachHang } = require("../utils/codenGenerator");

const router = express.Router();

// Danh sách khách hàng
router.get("/khach-hang", kiemTraStaff, async (req, res) => {
  try {
    const tuKhoa = req.query.tuKhoa ? req.query.tuKhoa.trim() : "";

    let dieuKienTimKiem = {};

    if (tuKhoa) {
      dieuKienTimKiem = {
        $or: [
          { maKhachHang: { $regex: tuKhoa, $options: "i" } },
          { tenKhachHang: { $regex: tuKhoa, $options: "i" } },
          { soDienThoai: { $regex: tuKhoa, $options: "i" } },
        ],
      };
    }

    const dsKhachHang = await KhachHang.find(dieuKienTimKiem).sort({ createdAt: -1 });

    res.render("KhachHang/DanhSach", {
      dsKhachHang,
      tuKhoa,
    });
  } catch (error) {
    console.log("Lỗi khi tải danh sách khách hàng:", error);
    res.send("Lỗi khi tải danh sách khách hàng");
  }
});

// Form thêm khách hàng
router.get("/khach-hang/them", kiemTraStaff, async (req, res) => {
  try {
    const maKhachHangMoi = await taoMaKhachHang();

    res.render("KhachHang/Them", {
      maKhachHangMoi,
      loi: null,
    });
  } catch (error) {
    console.log("Lỗi khi tải form thêm khách hàng:", error);
    res.send("Lỗi khi tải form thêm khách hàng");
  }
});

// Thêm khách hàng
router.post("/khach-hang/them", kiemTraStaff, async (req, res) => {
  try {
    const { tenKhachHang, diaChi, soDienThoai, email, ghiChu } = req.body;

    const maKhachHang = await taoMaKhachHang();

    const khachHangMoi = new KhachHang({
      maKhachHang,
      tenKhachHang,
      diaChi,
      soDienThoai,
      email,
      ghiChu,
    });

    await khachHangMoi.save();

    res.redirect("/khach-hang");
  } catch (error) {
    console.log("Lỗi khi thêm khách hàng:", error);

    const maKhachHangMoi = await taoMaKhachHang();

    res.render("KhachHang/Them", {
      maKhachHangMoi,
      loi: "Đã xảy ra lỗi khi thêm khách hàng",
    });
  }
});

// Form sửa khách hàng
router.get("/khach-hang/sua/:id", kiemTraStaff, async (req, res) => {
  try {
    const khachHang = await KhachHang.findById(req.params.id);

    if (!khachHang) {
      return res.send("Khách hàng không tồn tại");
    }

    res.render("KhachHang/Sua", {
      khachHang,
      loi: null,
    });
  } catch (error) {
    console.log("Lỗi khi tải form sửa khách hàng:", error);
    res.send("Lỗi khi tải form sửa khách hàng");
  }
});

// Sửa khách hàng
router.put("/khach-hang/sua/:id", kiemTraStaff, async (req, res) => {
  try {
    const { tenKhachHang, diaChi, soDienThoai, email, ghiChu } = req.body;

    const khachHangCu = await KhachHang.findById(req.params.id);

    if (!khachHangCu) {
      return res.send("Khách hàng không tồn tại");
    }

    await KhachHang.findByIdAndUpdate(req.params.id, {
      tenKhachHang,
      diaChi,
      soDienThoai,
      email,
      ghiChu,
    });

    res.redirect("/khach-hang");
  } catch (error) {
    console.log("Lỗi khi sửa khách hàng:", error);
    const khachHang = await KhachHang.findById(req.params.id);
    res.render("KhachHang/Sua", {
      khachHang,
      loi: "Đã xảy ra lỗi khi sửa khách hàng",
    });
  }
});

// Xóa khách hàng
router.delete("/khach-hang/xoa/:id", kiemTraStaff, async (req, res) => {
  try {
    await KhachHang.findByIdAndDelete(req.params.id);
    res.redirect("/khach-hang");
  } catch (error) {
    console.log("Lỗi khi xóa khách hàng:", error);
    res.send("Lỗi khi xóa khách hàng");
  }
});

module.exports = router;