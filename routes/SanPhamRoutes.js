const express = require("express");
const { kiemTraDangNhap, kiemTraAdmin } = require("../middleware/authMiddleware");
const SanPham = require("../models/SanPham");
const upload = require("../middleware/uploadMiddleware");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");
const DanhMuc = require("../models/DanhMuc");
const ThuongHieu = require("../models/ThuongHieu");

const router = express.Router();

async function taoMaSanPhamTuDong() {
  const sanPhamCuoi = await SanPham.findOne({})
    .sort({ createdAt: -1 })
    .select("maSanPham");

  if (!sanPhamCuoi || !sanPhamCuoi.maSanPham) {
    return "SP01";
  }

  const maCu = sanPhamCuoi.maSanPham;
  const soCu = parseInt(maCu.replace("SP", ""), 10) || 0;
  const soMoi = soCu + 1;

  return "SP" + String(soMoi).padStart(2, "0");
}

router.get("/san-pham", kiemTraDangNhap, async (req, res) => {
  try {
    const tuKhoa = req.query.tuKhoa ? req.query.tuKhoa.trim() : "";

    let dieuKienTimKiem = {};

    if (tuKhoa) {
      dieuKienTimKiem = {
        $or: [
          { maSanPham: { $regex: tuKhoa, $options: "i" } },
          { tenSanPham: { $regex: tuKhoa, $options: "i" } },
        ],
      };
    }

    const dsSanPham = await SanPham.find(dieuKienTimKiem)
      .populate("danhMuc")
      .populate("thuongHieu")
      .sort({ createdAt: -1 });

    res.render("SanPham/DanhSach", {
      dsSanPham,
      tuKhoa,
    });
  } catch (error) {
    console.log("Lỗi khi tải danh sách sản phẩm:", error);
    res.send("Lỗi khi tải danh sách sản phẩm");
  }
});

router.get("/san-pham/them", kiemTraDangNhap, async (req, res) => {
  try {
    const dsDanhMuc = await DanhMuc.find().sort({ thuTu: 1 });
    const dsThuongHieu = await ThuongHieu.find().sort({ thuTu: 1 });
    const maSanPhamMoi = await taoMaSanPhamTuDong();

    res.render("SanPham/Them", {
      dsDanhMuc,
      dsThuongHieu,
      maSanPhamMoi,
      loi: null,
    });
  } catch (error) {
    console.log("Lỗi tải form thêm sản phẩm:", error);
    res.send("Lỗi khi tải form thêm sản phẩm");
  }
});

router.post(
  "/san-pham/them",
  kiemTraDangNhap,
  upload.single("hinhAnhFile"),
  async (req, res) => {
    try {
      const {
        maSanPham,
        tenSanPham,
        danhMuc,
        thuongHieu,
        giaNhap,
        giaBan,
        giamGia,
        soLuongTon,
        baoHanhThang,
        moTa,
        trangThai,
      } = req.body;

      const sanPhamDaTonTai = await SanPham.findOne({ maSanPham });
      const dsDanhMuc = await DanhMuc.find().sort({ thuTu: 1 });
      const dsThuongHieu = await ThuongHieu.find().sort({ thuTu: 1 });

      if (sanPhamDaTonTai) {
        const maSanPhamMoi = await taoMaSanPhamTuDong();

        return res.render("SanPham/Them", {
          dsDanhMuc,
          dsThuongHieu,
          maSanPhamMoi,
          loi: "Mã sản phẩm đã tồn tại",
        });
      }

      let hinhAnh = "";

      if (req.file) {
        const ketQuaUpload = await new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            { folder: "DienLanhStore" },
            (error, result) => {
              if (error) return reject(error);
              resolve(result);
            }
          );

          streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
        });

        hinhAnh = ketQuaUpload.secure_url;
      }

      await SanPham.create({
        maSanPham,
        tenSanPham,
        danhMuc,
        thuongHieu,
        giaNhap: Number(giaNhap),
        giaBan: Number(giaBan),
        giamGia: Number(giamGia || 0),
        soLuongTon: Number(soLuongTon),
        baoHanhThang: Number(baoHanhThang || 0),
        hinhAnh,
        moTa,
        trangThai,
      });

      res.redirect("/san-pham");
    } catch (error) {
      console.log("Lỗi thêm sản phẩm:", error);

      const dsDanhMuc = await DanhMuc.find().sort({ thuTu: 1 });
      const dsThuongHieu = await ThuongHieu.find().sort({ thuTu: 1 });
      const maSanPhamMoi = await taoMaSanPhamTuDong();

      res.render("SanPham/Them", {
        dsDanhMuc,
        dsThuongHieu,
        maSanPhamMoi,
        loi: "Không thể thêm sản phẩm",
      });
    }
  }
);

router.get("/san-pham/sua/:id", kiemTraDangNhap, async (req, res) => {
  try {
    const SanPhamCanSua = await SanPham.findById(req.params.id);
    const dsDanhMuc = await DanhMuc.find().sort({ thuTu: 1 });
    const dsThuongHieu = await ThuongHieu.find().sort({ thuTu: 1 });

    if (!SanPhamCanSua) {
      return res.redirect("/san-pham");
    }

    res.render("SanPham/Sua", {
      SanPhamCanSua,
      dsDanhMuc,
      dsThuongHieu,
      loi: null,
    });
  } catch (error) {
    console.log("Lỗi tải form sửa sản phẩm:", error);
    res.redirect("/san-pham");
  }
});

router.post(
  "/san-pham/sua/:id",
  kiemTraDangNhap,
  upload.single("hinhAnhFile"),
  async (req, res) => {
    try {
      const {
        maSanPham,
        tenSanPham,
        danhMuc,
        thuongHieu,
        giaNhap,
        giaBan,
        giamGia,
        soLuongTon,
        baoHanhThang,
        moTa,
        trangThai,
      } = req.body;

      const SanPhamCanSua = await SanPham.findById(req.params.id);
      const dsDanhMuc = await DanhMuc.find().sort({ thuTu: 1 });
      const dsThuongHieu = await ThuongHieu.find().sort({ thuTu: 1 });

      if (!SanPhamCanSua) {
        return res.redirect("/san-pham");
      }

      const SanPhamTrungMa = await SanPham.findOne({
        maSanPham,
        _id: { $ne: req.params.id },
      });

      if (SanPhamTrungMa) {
        return res.render("SanPham/Sua", {
          SanPhamCanSua,
          dsDanhMuc,
          dsThuongHieu,
          loi: "Mã sản phẩm đã tồn tại",
        });
      }

      let hinhAnh = SanPhamCanSua.hinhAnh;

      if (req.file) {
        const ketQuaUpload = await new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            { folder: "DienLanhStore" },
            (error, result) => {
              if (error) return reject(error);
              resolve(result);
            }
          );

          streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
        });

        hinhAnh = ketQuaUpload.secure_url;
      }

      await SanPham.findByIdAndUpdate(req.params.id, {
        maSanPham,
        tenSanPham,
        danhMuc,
        thuongHieu,
        giaNhap: Number(giaNhap),
        giaBan: Number(giaBan),
        giamGia: Number(giamGia || 0),
        soLuongTon: Number(soLuongTon),
        baoHanhThang: Number(baoHanhThang || 0),
        hinhAnh,
        moTa,
        trangThai,
      });

      res.redirect("/san-pham");
    } catch (error) {
      console.log("Lỗi sửa sản phẩm:", error);

      const SanPhamCanSua = await SanPham.findById(req.params.id);
      const dsDanhMuc = await DanhMuc.find().sort({ thuTu: 1 });
      const dsThuongHieu = await ThuongHieu.find().sort({ thuTu: 1 });

      res.render("SanPham/Sua", {
        SanPhamCanSua,
        dsDanhMuc,
        dsThuongHieu,
        loi: "Không thể cập nhật sản phẩm",
      });
    }
  }
);

router.post("/san-pham/xoa/:id", kiemTraAdmin, async (req, res) => {
  try {
    await SanPham.findByIdAndDelete(req.params.id);
    res.redirect("/san-pham");
  } catch (error) {
    console.log("Lỗi xóa sản phẩm:", error);
    res.redirect("/san-pham");
  }
});

module.exports = router;