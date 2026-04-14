const express = require("express");
const { kiemTraStaff, kiemTraAdmin } = require("../middleware/authMiddleware");
const HoaDon = require("../models/HoaDon");
const KhachHang = require("../models/KhachHang");
const SanPham = require("../models/SanPham");
const { taoMaHoaDon } = require("../utils/codenGenerator");
const { xuatHoaDonLenGoogleSheets } = require("../utils/exportToGoogleSheets");

const router = express.Router();

// Danh sách hóa đơn
router.get("/hoa-don", kiemTraStaff, async (req, res) => {
    try {
        const tuKhoa = req.query.tuKhoa ? req.query.tuKhoa.trim() : "";

        let dieuKienTimKiem = {};

        if (tuKhoa) {
            dieuKienTimKiem = {
                $or: [{ maHoaDon: { $regex: tuKhoa, $options: "i" } }],
            };
        }

        const dsHoaDon = await HoaDon.find(dieuKienTimKiem)
            .populate("khachHang")
            .populate("nguoiTao")
            .populate("chiTietHoaDon.sanPham")
            .sort({ createdAt: -1 });

        res.render("HoaDon/DanhSach", {
            dsHoaDon,
            tuKhoa,
        });
    } catch (error) {
        console.log("Lỗi khi tải danh sách hóa đơn:", error);
        res.send("Lỗi khi tải danh sách hóa đơn");
    }
});

// Form thêm hóa đơn
router.get("/hoa-don/them", kiemTraStaff, async (req, res) => {
    try {
        const dsKhachHang = await KhachHang.find().sort({ tenKhachHang: 1 });
        const dsSanPham = await SanPham.find({ soLuongTon: { $gt: 0 } })
            .populate("danhMuc")
            .populate("thuongHieu")
            .sort({ tenSanPham: 1 });

        const maHoaDonMoi = await taoMaHoaDon();

        res.render("HoaDon/Them", {
            dsKhachHang,
            dsSanPham,
            maHoaDonMoi,
            loi: null,
        });
    } catch (error) {
        console.log("Lỗi tải form thêm hóa đơn:", error);
        res.send("Lỗi khi tải form thêm hóa đơn");
    }
});

// Thêm hóa đơn
router.post("/hoa-don/them", kiemTraStaff, async (req, res) => {
    try {
        let { khachHang, sanPhamIds, soLuongs, giaBans, ghiChu } = req.body;

        sanPhamIds = Array.isArray(sanPhamIds) ? sanPhamIds : [sanPhamIds];
        soLuongs = Array.isArray(soLuongs) ? soLuongs : [soLuongs];
        giaBans = Array.isArray(giaBans) ? giaBans : [giaBans];

        const maHoaDon = await taoMaHoaDon();

        const chiTietHoaDon = [];
        let tongTien = 0;

        for (let i = 0; i < sanPhamIds.length; i++) {
            const sanPhamId = sanPhamIds[i];
            const soLuong = parseInt(soLuongs[i]);
            const giaBan = parseFloat(giaBans[i]);

            if (!sanPhamId || !soLuong || !giaBan) {
                continue;
            }

            const sanPham = await SanPham.findById(sanPhamId);
            if (!sanPham) continue;

            if (soLuong > sanPham.soLuongTon) {
                const dsKhachHang = await KhachHang.find().sort({ tenKhachHang: 1 });
                const dsSanPham = await SanPham.find({ soLuongTon: { $gt: 0 } })
                    .populate("danhMuc")
                    .populate("thuongHieu")
                    .sort({ tenSanPham: 1 });
                const maHoaDonMoi = await taoMaHoaDon();

                return res.render("HoaDon/Them", {
                    dsKhachHang,
                    dsSanPham,
                    maHoaDonMoi,
                    loi: `Sản phẩm ${sanPham.tenSanPham} không đủ tồn kho`,
                });
            }

            const thanhTien = soLuong * giaBan;
            tongTien += thanhTien;

            chiTietHoaDon.push({
                sanPham: sanPham._id,
                soLuong,
                giaBan,
                thanhTien,
            });

            sanPham.soLuongTon -= soLuong;
            await sanPham.save();
        }

        if (!khachHang || chiTietHoaDon.length === 0) {
            const dsKhachHang = await KhachHang.find().sort({ tenKhachHang: 1 });
            const dsSanPham = await SanPham.find({ soLuongTon: { $gt: 0 } })
                .populate("danhMuc")
                .populate("thuongHieu")
                .sort({ tenSanPham: 1 });
            const maHoaDonMoi = await taoMaHoaDon();

            return res.render("HoaDon/Them", {
                dsKhachHang,
                dsSanPham,
                maHoaDonMoi,
                loi: "Vui lòng chọn khách hàng và ít nhất một sản phẩm hợp lệ",
            });
        }

        const hoaDonMoi = new HoaDon({
            maHoaDon,
            khachHang,
            chiTietHoaDon,
            tongTien,
            ghiChu,
            nguoiTao: req.session.user.id,
        });

        await hoaDonMoi.save();

        // Xuất dữ liệu hóa đơn lên Google Sheets
        try {
            const kh = await KhachHang.findById(khachHang);

            await xuatHoaDonLenGoogleSheets([
                {
                    maHoaDon: hoaDonMoi.maHoaDon,
                    khachHang: kh ? kh.tenKhachHang : "",
                    tongTien: tongTien.toLocaleString("vi-VN") + " đ",
                    ngayTao: new Date().toLocaleDateString("vi-VN"),
                    ghiChu: ghiChu || "",
                },
            ]);
        } catch (googleSheetsError) {
            console.log("Lỗi xuất Google Sheets:", googleSheetsError.message);
        }

        res.redirect("/hoa-don");
    } catch (error) {
        console.log("Lỗi khi thêm hóa đơn:", error);

        const dsKhachHang = await KhachHang.find().sort({ tenKhachHang: 1 });
        const dsSanPham = await SanPham.find({ soLuongTon: { $gt: 0 } })
            .populate("danhMuc")
            .populate("thuongHieu")
            .sort({ tenSanPham: 1 });
        const maHoaDonMoi = await taoMaHoaDon();

        res.render("HoaDon/Them", {
            dsKhachHang,
            dsSanPham,
            maHoaDonMoi,
            loi: "Đã xảy ra lỗi khi thêm hóa đơn",
        });
    }
});

// Xem chi tiết hóa đơn
router.get("/hoa-don/:id", kiemTraStaff, async (req, res) => {
    try {
        const hoaDon = await HoaDon.findById(req.params.id)
            .populate("khachHang")
            .populate("nguoiTao")
            .populate("chiTietHoaDon.sanPham");

        if (!hoaDon) {
            return res.send("Hóa đơn không tồn tại");
        }

        res.render("HoaDon/ChiTiet", {
            hoaDon,
        });
    } catch (error) {
        console.log("Lỗi khi tải chi tiết hóa đơn:", error);
        res.send("Lỗi khi tải chi tiết hóa đơn");
    }
});

// Cập nhật trạng thái hóa đơn
router.put("/hoa-don/:id/trang-thai", kiemTraStaff, async (req, res) => {
    try {
        const { trangThai } = req.body;

        await HoaDon.findByIdAndUpdate(req.params.id, { trangThai });

        res.redirect(`/hoa-don/${req.params.id}`);
    } catch (error) {
        console.log("Lỗi khi cập nhật trạng thái hóa đơn:", error);
        res.send("Lỗi khi cập nhật trạng thái hóa đơn");
    }
});

// Xóa hóa đơn và hoàn lại tồn kho
router.delete("/hoa-don/xoa/:id", kiemTraAdmin, async (req, res) => {
    try {
        const hoaDon = await HoaDon.findById(req.params.id).populate("chiTietHoaDon.sanPham");

        if (!hoaDon) {
            return res.redirect("/hoa-don");
        }

        for (const ct of hoaDon.chiTietHoaDon) {
            const sanPhamId = ct.sanPham?._id || ct.sanPham;
            const soLuong = Number(ct.soLuong || 0);

            if (!sanPhamId || soLuong <= 0) continue;

            const sanPham = await SanPham.findById(sanPhamId);
            if (!sanPham) continue;

            sanPham.soLuongTon = Number(sanPham.soLuongTon || 0) + soLuong;
            await sanPham.save();
        }

        await HoaDon.findByIdAndDelete(req.params.id);

        res.redirect("/hoa-don");
    } catch (error) {
        console.log("Lỗi khi xóa hóa đơn:", error);
        res.redirect("/hoa-don");
    }
});

module.exports = router;