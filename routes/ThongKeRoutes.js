const express = require("express");
const { kiemTraDangNhap } = require("../middleware/authMiddleware");
const SanPham = require("../models/SanPham");
const HoaDon = require("../models/HoaDon");
const NhapHang = require("../models/NhapHang");
const KhachHang = require("../models/KhachHang");
const User = require("../models/User");

const router = express.Router();

function taoDieuKienNgay(tuNgay, denNgay) {
  const dieuKien = {};

  if (tuNgay || denNgay) {
    dieuKien.createdAt = {};

    if (tuNgay) {
      const ngayBatDau = new Date(tuNgay);
      ngayBatDau.setHours(0, 0, 0, 0);
      dieuKien.createdAt.$gte = ngayBatDau;
    }

    if (denNgay) {
      const ngayKetThuc = new Date(denNgay);
      ngayKetThuc.setHours(23, 59, 59, 999);
      dieuKien.createdAt.$lte = ngayKetThuc;
    }
  }

  return dieuKien;
}

// Trang chỉ số thống kê tổng quát
router.get("/thong-ke", kiemTraDangNhap, async (req, res) => {
  try {
    const tuNgay = req.query.tuNgay || "";
    const denNgay = req.query.denNgay || "";

    const dieuKienNgay = taoDieuKienNgay(tuNgay, denNgay);
    const dieuKienHoaDon = { ...dieuKienNgay };
    const dieuKienNhapHang = { ...dieuKienNgay };

    // Số lượng sản phẩm
    const soSanPham = await SanPham.countDocuments();

    // Số lượng khách hàng
    const soKhachHang = await KhachHang.countDocuments();

    // Số lượng hóa đơn
    const soHoaDon = await HoaDon.countDocuments(dieuKienHoaDon);

    // Tổng doanh thu
    const pipelineDoanhThu = [];
    if (Object.keys(dieuKienHoaDon).length > 0) {
      pipelineDoanhThu.push({ $match: dieuKienHoaDon });
    }
    pipelineDoanhThu.push({
      $group: {
        _id: null,
        tongDoanhThu: { $sum: "$tongTien" },
      },
    });

    const kqThongKeDoanhThu = await HoaDon.aggregate(pipelineDoanhThu);
    const tongDoanhThu = kqThongKeDoanhThu[0]?.tongDoanhThu || 0;

    // Số hóa đơn đã thanh toán
    const soHoaDonDaThanhToan = await HoaDon.countDocuments({
      ...dieuKienHoaDon,
      trangThai: "da_thanh_toan",
    });

    // Số hóa đơn chưa thanh toán
    const soHoaDonChuaThanhToan = await HoaDon.countDocuments({
      ...dieuKienHoaDon,
      trangThai: "chua_thanh_toan",
    });

    // Sản phẩm bán chạy nhất
    const pipelineSanPhamBanChay = [];
    if (Object.keys(dieuKienHoaDon).length > 0) {
      pipelineSanPhamBanChay.push({ $match: dieuKienHoaDon });
    }
    pipelineSanPhamBanChay.push(
      { $unwind: "$chiTietHoaDon" },
      {
        $group: {
          _id: "$chiTietHoaDon.sanPham",
          tongSoLuong: { $sum: "$chiTietHoaDon.soLuong" },
          tongDoanhThu: { $sum: "$chiTietHoaDon.thanhTien" },
        },
      },
      { $sort: { tongSoLuong: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "sanphams",
          localField: "_id",
          foreignField: "_id",
          as: "sanPham",
        },
      },
      { $unwind: "$sanPham" }
    );

    const sanPhamBanChay = await HoaDon.aggregate(pipelineSanPhamBanChay);

    // Khách hàng mua nhiều nhất
    const pipelineKhachHangMuaNhieu = [];
    if (Object.keys(dieuKienHoaDon).length > 0) {
      pipelineKhachHangMuaNhieu.push({ $match: dieuKienHoaDon });
    }
    pipelineKhachHangMuaNhieu.push(
      {
        $group: {
          _id: "$khachHang",
          soHoaDon: { $sum: 1 },
          tongTien: { $sum: "$tongTien" },
        },
      },
      { $sort: { tongTien: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "khachhangs",
          localField: "_id",
          foreignField: "_id",
          as: "khachHang",
        },
      },
      { $unwind: "$khachHang" }
    );

    const khachHangMuaNhieu = await HoaDon.aggregate(pipelineKhachHangMuaNhieu);

    // Doanh thu theo ngày
    const pipelineDoanhThuTheoNgay = [
      {
        $match: {
          ...dieuKienHoaDon,
          trangThai: "da_thanh_toan",
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          tongTien: { $sum: "$tongTien" },
          soHoaDon: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ];

    const doanhThuTheoNgay = await HoaDon.aggregate(pipelineDoanhThuTheoNgay);

    // Tồn kho
    const tongTonKho = await SanPham.aggregate([
      {
        $group: {
          _id: null,
          tongSoLuong: { $sum: "$soLuongTon" },
        },
      },
    ]);
    const soLuongTon = tongTonKho[0]?.tongSoLuong || 0;

    // Tổng phiếu nhập trong khoảng ngày
    const soPhieuNhap = await NhapHang.countDocuments(dieuKienNhapHang);

    res.render("ThongKe/DashBoard", {
      soSanPham,
      soKhachHang,
      soHoaDon,
      tongDoanhThu,
      soHoaDonDaThanhToan,
      soHoaDonChuaThanhToan,
      sanPhamBanChay,
      khachHangMuaNhieu,
      doanhThuTheoNgay: JSON.stringify(doanhThuTheoNgay),
      soLuongTon,
      soPhieuNhap,
      tuNgay,
      denNgay,
    });
  } catch (error) {
    console.log("Lỗi khi tải thống kê:", error);
    res.send("Lỗi khi tải thống kê");
  }
});

// Thống kê chi tiết sản phẩm
router.get("/thong-ke/san-pham", kiemTraDangNhap, async (req, res) => {
  try {
    const dsSanPham = await SanPham.aggregate([
      {
        $lookup: {
          from: "danhmucs",
          localField: "danhMuc",
          foreignField: "_id",
          as: "danhMuc",
        },
      },
      { $unwind: "$danhMuc" },
      {
        $lookup: {
          from: "thuonghieus",
          localField: "thuongHieu",
          foreignField: "_id",
          as: "thuongHieu",
        },
      },
      { $unwind: "$thuongHieu" },
      {
        $lookup: {
          from: "hoadons",
          let: { sanPhamId: "$_id" },
          pipeline: [
            { $unwind: "$chiTietHoaDon" },
            { $match: { $expr: { $eq: ["$chiTietHoaDon.sanPham", "$$sanPhamId"] } } },
            {
              $group: {
                _id: "$$sanPhamId",
                tongSoLuong: { $sum: "$chiTietHoaDon.soLuong" },
                tongDoanhThu: { $sum: "$chiTietHoaDon.thanhTien" },
              },
            },
          ],
          as: "hoaDon",
        },
      },
      {
        $project: {
          maSanPham: 1,
          tenSanPham: 1,
          danhMuc: "$danhMuc.tenDanhMuc",
          thuongHieu: "$thuongHieu.tenThuongHieu",
          giaBan: 1,
          soLuongTon: 1,
          tongSoLuong: { $arrayElemAt: ["$hoaDon.tongSoLuong", 0] },
          tongDoanhThu: { $arrayElemAt: ["$hoaDon.tongDoanhThu", 0] },
        },
      },
      {
        $addFields: {
          tongSoLuong: { $ifNull: ["$tongSoLuong", 0] },
          tongDoanhThu: { $ifNull: ["$tongDoanhThu", 0] },
        },
      },
      { $sort: { tongDoanhThu: -1 } },
    ]);

    res.render("ThongKe/SanPham", {
      dsSanPham,
    });
  } catch (error) {
    console.log("Lỗi khi tải thống kê sản phẩm:", error);
    res.send("Lỗi khi tải thống kê sản phẩm");
  }
});

// Thống kê chi tiết khách hàng
router.get("/thong-ke/khach-hang", kiemTraDangNhap, async (req, res) => {
  try {
    const dsKhachHang = await HoaDon.aggregate([
      {
        $group: {
          _id: "$khachHang",
          soHoaDon: { $sum: 1 },
          tongTien: { $sum: "$tongTien" },
          soHoaDonDaThanhToan: {
            $sum: { $cond: [{ $eq: ["$trangThai", "da_thanh_toan"] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: "khachhangs",
          localField: "_id",
          foreignField: "_id",
          as: "khachHang",
        },
      },
      { $unwind: "$khachHang" },
      {
        $project: {
          _id: 1,
          maKhachHang: "$khachHang.maKhachHang",
          tenKhachHang: "$khachHang.tenKhachHang",
          soDienThoai: "$khachHang.soDienThoai",
          email: "$khachHang.email",
          soHoaDon: 1,
          tongTien: 1,
          soHoaDonDaThanhToan: 1,
        },
      },
      { $sort: { tongTien: -1 } },
    ]);

    res.render("ThongKe/KhachHang", {
      dsKhachHang,
    });
  } catch (error) {
    console.log("Lỗi khi tải thống kê khách hàng:", error);
    res.send("Lỗi khi tải thống kê khách hàng");
  }
});

// Thống kê doanh thu theo ngày
router.get("/thong-ke/doanh-thu", kiemTraDangNhap, async (req, res) => {
  try {
    const tuNgay = req.query.tuNgay || "";
    const denNgay = req.query.denNgay || "";

    const dieuKienNgay = taoDieuKienNgay(tuNgay, denNgay);

    const doanhThuTheoNgay = await HoaDon.aggregate([
      {
        $match: {
          ...dieuKienNgay,
          trangThai: "da_thanh_toan",
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          tongTien: { $sum: "$tongTien" },
          soHoaDon: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const topHoaDon = await HoaDon.find({
      ...dieuKienNgay,
      trangThai: "da_thanh_toan",
    })
      .populate("khachHang")
      .sort({ tongTien: -1 })
      .limit(10);

    res.render("ThongKe/DoanhThu", {
      doanhThuTheoNgay: JSON.stringify(doanhThuTheoNgay),
      topHoaDon,
      tuNgay,
      denNgay,
    });
  } catch (error) {
    console.log("Lỗi khi tải thống kê doanh thu:", error);
    res.send("Lỗi khi tải thống kê doanh thu");
  }
});

module.exports = router;