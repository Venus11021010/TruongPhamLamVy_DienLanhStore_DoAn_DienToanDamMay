const mongoose = require("mongoose");

const chiTietHoaDonSchema = new mongoose.Schema({
  sanPham: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SanPham",
    required: true,
  },
  soLuong: {
    type: Number,
    required: true,
    min: 1,
  },
  giaBan: {
    type: Number,
    required: true,
    min: 0,
  },
  thanhTien: {
    type: Number,
    required: true,
    min: 0,
  },
});

const hoaDonSchema = new mongoose.Schema(
  {
    maHoaDon: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    khachHang: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "KhachHang",
      required: true,
    },
    chiTietHoaDon: [chiTietHoaDonSchema],
    tongTien: {
      type: Number,
      required: true,
      min: 0,
    },
    trangThai: {
      type: String,
      enum: ["chua_thanh_toan", "da_thanh_toan", "da_huy"],
      default: "chua_thanh_toan",
    },
    ghiChu: {
      type: String,
      default: "",
    },
    nguoiTao: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("HoaDon", hoaDonSchema);