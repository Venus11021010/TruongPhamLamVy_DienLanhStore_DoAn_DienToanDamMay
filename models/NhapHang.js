const mongoose = require("mongoose");

const nhapHangSchema = new mongoose.Schema(
    {
        maPhieuNhap: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        sanPham: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SanPham",
            required: true,
        },
        nhaCungCap: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "NhaCungCap",
            required: true,
        },
        soLuongNhap: {
            type: Number,
            required: true,
            min: 1,
        },
        giaNhap: {
            type: Number,
            required: true,
            min: 0,
        },
        ngayNhap: {
            type: Date,
            default: Date.now,
        },
        ghiChu: {
            type: String,
            default: "",
            trim: true,
        },
        soLuongTonTruocNhap: {
            type: Number,
            default: 0,
        },
        giaNhapTruocNhap: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("NhapHang", nhapHangSchema);