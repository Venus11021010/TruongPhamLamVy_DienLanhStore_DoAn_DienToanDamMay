const mongoose = require("mongoose");

const sanPhamSchema = new mongoose.Schema(
  {
    maSanPham: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    tenSanPham: {
      type: String,
      required: true,
      trim: true,
    },
    danhMuc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DanhMuc",
      required: true,
    },
    thuongHieu: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ThuongHieu",
      required: true,
    },
    giaNhap: {
      type: Number,
      required: true,
      min: 0,
    },
    giaBan: {
      type: Number,
      required: true,
      min: 0,
    },
    giamGia: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    soLuongTon: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    baoHanhThang: {
      type: Number,
      default: 0,
    },
    hinhAnh: {
      type: String,
      default: "",
    },
    moTa: {
      type: String,
      default: "",
    },
    trangThai: {
      type: String,
      enum: ["dang_ban", "ngung_ban"],
      default: "dang_ban",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("SanPham", sanPhamSchema);