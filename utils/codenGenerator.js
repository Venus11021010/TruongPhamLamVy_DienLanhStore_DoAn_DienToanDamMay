const SanPham = require("../models/SanPham");
const KhachHang = require("../models/KhachHang");
const HoaDon = require("../models/HoaDon");
const NhapHang = require("../models/NhapHang");
const NhaCungCap = require("../models/NhaCungCap");

// Sinh mã sản phẩm: SP01, SP02, ...
async function taoMaSanPham() {
    try {
        const sanPhamCuoi = await SanPham.findOne({})
            .sort({ createdAt: -1 })
            .select("maSanPham");

        if (!sanPhamCuoi || !sanPhamCuoi.maSanPham) {
            return "SP01";
        }

        const soCu = parseInt(sanPhamCuoi.maSanPham.replace("SP", ""), 10) || 0;
        const soMoi = soCu + 1;

        return "SP" + String(soMoi).padStart(2, "0");
    } catch (error) {
        console.log("Lỗi sinh mã sản phẩm:", error.message);
        return "SP01";
    }
}

// Sinh mã khách hàng: KH01, KH02, ...
async function taoMaKhachHang() {
    try {
        const khachHangCuoi = await KhachHang.findOne({})
            .sort({ createdAt: -1 })
            .select("maKhachHang");

        if (!khachHangCuoi || !khachHangCuoi.maKhachHang) {
            return "KH01";
        }

        const soCu = parseInt(khachHangCuoi.maKhachHang.replace("KH", ""), 10) || 0;
        const soMoi = soCu + 1;

        return "KH" + String(soMoi).padStart(2, "0");
    } catch (error) {
        console.log("Lỗi sinh mã khách hàng:", error.message);
        return "KH01";
    }
}

// Sinh mã hóa đơn: HD01, HD02, ...
async function taoMaHoaDon() {
    try {
        const hoaDonCuoi = await HoaDon.findOne({})
            .sort({ createdAt: -1 })
            .select("maHoaDon");

        if (!hoaDonCuoi || !hoaDonCuoi.maHoaDon) {
            return "HD01";
        }

        const soCu = parseInt(hoaDonCuoi.maHoaDon.replace("HD", ""), 10) || 0;
        const soMoi = soCu + 1;

        return "HD" + String(soMoi).padStart(2, "0");
    } catch (error) {
        console.log("Lỗi sinh mã hóa đơn:", error.message);
        return "HD01";
    }
}

// Sinh mã phiếu nhập: PN01, PN02, ...
async function taoMaNhapHang() {
    try {
        const nhapHangCuoi = await NhapHang.findOne({})
            .sort({ createdAt: -1 })
            .select("maPhieuNhap");

        if (!nhapHangCuoi || !nhapHangCuoi.maPhieuNhap) {
            return "PN01";
        }

        const soCu = parseInt(nhapHangCuoi.maPhieuNhap.replace("PN", ""), 10) || 0;
        const soMoi = soCu + 1;

        return "PN" + String(soMoi).padStart(2, "0");
    } catch (error) {
        console.log("Lỗi sinh mã nhập hàng:", error.message);
        return "PN01";
    }
}

// Sinh mã nhà cung cấp: NCC01, NCC02, ...
async function taoMaNhaCungCap() {
    try {
        const nhaCungCapCuoi = await NhaCungCap.findOne({})
            .sort({ createdAt: -1 })
            .select("maNhaCungCap");

        if (!nhaCungCapCuoi || !nhaCungCapCuoi.maNhaCungCap) {
            return "NCC01";
        }

        const soCu = parseInt(nhaCungCapCuoi.maNhaCungCap.replace("NCC", ""), 10) || 0;
        const soMoi = soCu + 1;

        return "NCC" + String(soMoi).padStart(2, "0");
    } catch (error) {
        console.log("Lỗi sinh mã nhà cung cấp:", error.message);
        return "NCC01";
    }
}

module.exports = {
    taoMaSanPham,
    taoMaKhachHang,
    taoMaHoaDon,
    taoMaNhapHang,
    taoMaNhaCungCap,
};