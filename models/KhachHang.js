const mongoose = require("mongoose");

const khachHangSchema = new mongoose.Schema(
  {
    maKhachHang: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    tenKhachHang: {
      type: String,
      required: true,
      trim: true,
    },
    diaChi: {
      type: String,
      required: true,
      trim: true,
    },
    soDienThoai: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Email không hợp lệ"],
    },
    ghiChu: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("KhachHang", khachHangSchema);