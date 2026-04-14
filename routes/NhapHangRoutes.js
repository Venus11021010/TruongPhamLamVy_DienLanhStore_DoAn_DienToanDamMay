const express = require("express");
const { kiemTraDangNhap, kiemTraAdmin } = require("../middleware/authMiddleware");
const NhapHang = require("../models/NhapHang");
const SanPham = require("../models/SanPham");
const NhaCungCap = require("../models/NhaCungCap");

const router = express.Router();

async function taoMaPhieuNhapTuDong() {
    const phieuNhapCuoi = await NhapHang.findOne({})
        .sort({ createdAt: -1 })
        .select("maPhieuNhap");

    if (!phieuNhapCuoi || !phieuNhapCuoi.maPhieuNhap) {
        return "PN01";
    }

    const maCu = phieuNhapCuoi.maPhieuNhap;
    const soCu = parseInt(maCu.replace("PN", ""), 10) || 0;
    const soMoi = soCu + 1;

    return "PN" + String(soMoi).padStart(2, "0");
}

router.get("/nhap-hang", kiemTraDangNhap, async (req, res) => {
    try {
        const dsNhapHang = await NhapHang.find()
            .populate("sanPham")
            .populate("nhaCungCap")
            .sort({ createdAt: -1 });

        res.render("NhapHang/DanhSach", { dsNhapHang });
    } catch (error) {
        console.log("Lỗi tải danh sách nhập hàng:", error);
        res.send("Lỗi khi tải danh sách nhập hàng");
    }
});

router.get("/nhap-hang/them", kiemTraDangNhap, async (req, res) => {
    try {
        const dsSanPham = await SanPham.find().sort({ tenSanPham: 1 });
        const dsNhaCungCap = await NhaCungCap.find().sort({ tenNhaCungCap: 1 });
        const maPhieuNhapMoi = await taoMaPhieuNhapTuDong();

        res.render("NhapHang/Them", {
            dsSanPham,
            dsNhaCungCap,
            maPhieuNhapMoi,
            loi: null,
        });
    } catch (error) {
        console.log("Lỗi tải form nhập hàng:", error);
        res.send("Lỗi khi tải form nhập hàng");
    }
});

router.post("/nhap-hang/them", kiemTraDangNhap, async (req, res) => {
    try {
        const {
            maPhieuNhap,
            sanPham,
            nhaCungCap,
            soLuongNhap,
            giaNhap,
            ngayNhap,
            ghiChu,
        } = req.body;

        const dsSanPham = await SanPham.find().sort({ tenSanPham: 1 });
        const dsNhaCungCap = await NhaCungCap.find().sort({ tenNhaCungCap: 1 });

        const phieuNhapDaTonTai = await NhapHang.findOne({ maPhieuNhap });

        if (phieuNhapDaTonTai) {
            const maPhieuNhapMoi = await taoMaPhieuNhapTuDong();

            return res.render("NhapHang/Them", {
                dsSanPham,
                dsNhaCungCap,
                maPhieuNhapMoi,
                loi: "Mã phiếu nhập đã tồn tại",
            });
        }

        const sanPhamDuocChon = await SanPham.findById(sanPham);

        if (!sanPhamDuocChon) {
            const maPhieuNhapMoi = await taoMaPhieuNhapTuDong();

            return res.render("NhapHang/Them", {
                dsSanPham,
                dsNhaCungCap,
                maPhieuNhapMoi,
                loi: "Sản phẩm không tồn tại",
            });
        }

        const nhaCungCapDuocChon = await NhaCungCap.findById(nhaCungCap);

        if (!nhaCungCapDuocChon) {
            const maPhieuNhapMoi = await taoMaPhieuNhapTuDong();

            return res.render("NhapHang/Them", {
                dsSanPham,
                dsNhaCungCap,
                maPhieuNhapMoi,
                loi: "Nhà cung cấp không tồn tại",
            });
        }

        const soLuongTonCu = Number(sanPhamDuocChon.soLuongTon || 0);
        const giaNhapCu = Number(sanPhamDuocChon.giaNhap || 0);
        const soLuongNhapMoi = Number(soLuongNhap);
        const giaNhapMoi = Number(giaNhap);

        await NhapHang.create({
            maPhieuNhap,
            sanPham,
            nhaCungCap,
            soLuongNhap: soLuongNhapMoi,
            giaNhap: giaNhapMoi,
            ngayNhap,
            ghiChu,
            soLuongTonTruocNhap: soLuongTonCu,
            giaNhapTruocNhap: giaNhapCu,
        });

        const tongSoLuongMoi = soLuongTonCu + soLuongNhapMoi;

        let giaNhapTrungBinhMoi = giaNhapMoi;

        if (soLuongTonCu > 0) {
            giaNhapTrungBinhMoi =
                ((soLuongTonCu * giaNhapCu) + (soLuongNhapMoi * giaNhapMoi)) / tongSoLuongMoi;
        }

        sanPhamDuocChon.soLuongTon = tongSoLuongMoi;
        sanPhamDuocChon.giaNhap = Math.round(giaNhapTrungBinhMoi);

        await sanPhamDuocChon.save();

        res.redirect("/nhap-hang");
    } catch (error) {
        console.log("Lỗi thêm phiếu nhập:", error);

        const dsSanPham = await SanPham.find().sort({ tenSanPham: 1 });
        const dsNhaCungCap = await NhaCungCap.find().sort({ tenNhaCungCap: 1 });
        const maPhieuNhapMoi = await taoMaPhieuNhapTuDong();

        res.render("NhapHang/Them", {
            dsSanPham,
            dsNhaCungCap,
            maPhieuNhapMoi,
            loi: "Không thể thêm phiếu nhập",
        });
    }
});

router.post("/nhap-hang/xoa/:id", kiemTraAdmin, async (req, res) => {
    try {
        const phieuNhapCanXoa = await NhapHang.findById(req.params.id);

        if (!phieuNhapCanXoa) {
            return res.redirect("/nhap-hang");
        }

        const sanPhamLienQuan = await SanPham.findById(phieuNhapCanXoa.sanPham);

        if (sanPhamLienQuan) {
            sanPhamLienQuan.soLuongTon = Number(phieuNhapCanXoa.soLuongTonTruocNhap || 0);
            sanPhamLienQuan.giaNhap = Number(phieuNhapCanXoa.giaNhapTruocNhap || 0);

            await sanPhamLienQuan.save();
        }

        await NhapHang.findByIdAndDelete(req.params.id);

        res.redirect("/nhap-hang");
    } catch (error) {
        console.log("Lỗi xóa phiếu nhập:", error);
        res.redirect("/nhap-hang");
    }
});

module.exports = router;