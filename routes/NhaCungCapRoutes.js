const express = require("express");
const { kiemTraDangNhap } = require("../middleware/authMiddleware");
const NhaCungCap = require("../models/NhaCungCap");

const router = express.Router();

async function taoMaNhaCungCapTuDong() {
    const nhaCungCapCuoi = await NhaCungCap.findOne({})
        .sort({ createdAt: -1 })
        .select("maNhaCungCap");

    if (!nhaCungCapCuoi || !nhaCungCapCuoi.maNhaCungCap) {
        return "NCC01";
    }

    const maCu = nhaCungCapCuoi.maNhaCungCap;
    const soCu = parseInt(maCu.replace("NCC", ""), 10) || 0;
    const soMoi = soCu + 1;

    return "NCC" + String(soMoi).padStart(2, "0");
}

router.get("/nha-cung-cap", kiemTraDangNhap, async (req, res) => {
    try {
        const dsNhaCungCap = await NhaCungCap.find().sort({ createdAt: -1 });

        res.render("NhaCungCap/DanhSach", { dsNhaCungCap });
    } catch (error) {
        console.log("Lỗi tải danh sách nhà cung cấp:", error);
        res.send("Lỗi khi tải danh sách nhà cung cấp");
    }
});

router.get("/nha-cung-cap/them", kiemTraDangNhap, async (req, res) => {
    try {
        const maNhaCungCapMoi = await taoMaNhaCungCapTuDong();

        res.render("NhaCungCap/Them", {
            maNhaCungCapMoi,
            loi: null,
        });
    } catch (error) {
        console.log("Lỗi tải form thêm nhà cung cấp:", error);
        res.send("Lỗi khi tải form thêm nhà cung cấp");
    }
});

router.post("/nha-cung-cap/them", kiemTraDangNhap, async (req, res) => {
    try {
        const {
            maNhaCungCap,
            tenNhaCungCap,
            soDienThoai,
            email,
            diaChi,
            ghiChu,
        } = req.body;

        const nhaCungCapDaTonTai = await NhaCungCap.findOne({ maNhaCungCap });

        if (nhaCungCapDaTonTai) {
            const maNhaCungCapMoi = await taoMaNhaCungCapTuDong();

            return res.render("NhaCungCap/Them", {
                maNhaCungCapMoi,
                loi: "Mã nhà cung cấp đã tồn tại",
            });
        }

        await NhaCungCap.create({
            maNhaCungCap,
            tenNhaCungCap,
            soDienThoai,
            email,
            diaChi,
            ghiChu,
        });

        res.redirect("/nha-cung-cap");
    } catch (error) {
        console.log("Lỗi thêm nhà cung cấp:", error);

        const maNhaCungCapMoi = await taoMaNhaCungCapTuDong();

        res.render("NhaCungCap/Them", {
            maNhaCungCapMoi,
            loi: "Không thể thêm nhà cung cấp",
        });
    }
});

router.get("/nha-cung-cap/sua/:id", kiemTraDangNhap, async (req, res) => {
    try {
        const nhaCungCapCanSua = await NhaCungCap.findById(req.params.id);

        if (!nhaCungCapCanSua) {
            return res.redirect("/nha-cung-cap");
        }

        res.render("NhaCungCap/Sua", {
            nhaCungCapCanSua,
            loi: null,
        });
    } catch (error) {
        console.log("Lỗi tải form sửa nhà cung cấp:", error);
        res.redirect("/nha-cung-cap");
    }
});

router.post("/nha-cung-cap/sua/:id", kiemTraDangNhap, async (req, res) => {
    try {
        const {
            maNhaCungCap,
            tenNhaCungCap,
            soDienThoai,
            email,
            diaChi,
            ghiChu,
        } = req.body;

        const nhaCungCapCanSua = await NhaCungCap.findById(req.params.id);

        if (!nhaCungCapCanSua) {
            return res.redirect("/nha-cung-cap");
        }

        const nhaCungCapTrungMa = await NhaCungCap.findOne({
            maNhaCungCap,
            _id: { $ne: req.params.id },
        });

        if (nhaCungCapTrungMa) {
            return res.render("NhaCungCap/Sua", {
                nhaCungCapCanSua,
                loi: "Mã nhà cung cấp đã tồn tại",
            });
        }

        await NhaCungCap.findByIdAndUpdate(req.params.id, {
            maNhaCungCap,
            tenNhaCungCap,
            soDienThoai,
            email,
            diaChi,
            ghiChu,
        });

        res.redirect("/nha-cung-cap");
    } catch (error) {
        console.log("Lỗi sửa nhà cung cấp:", error);

        const nhaCungCapCanSua = await NhaCungCap.findById(req.params.id);

        res.render("NhaCungCap/Sua", {
            nhaCungCapCanSua,
            loi: "Không thể cập nhật nhà cung cấp",
        });
    }
});

router.post("/nha-cung-cap/xoa/:id", kiemTraDangNhap, async (req, res) => {
    try {
        await NhaCungCap.findByIdAndDelete(req.params.id);
        res.redirect("/nha-cung-cap");
    } catch (error) {
        console.log("Lỗi xóa nhà cung cấp:", error);
        res.redirect("/nha-cung-cap");
    }
});

module.exports = router;