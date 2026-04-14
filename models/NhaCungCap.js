const mongoose = require("mongoose");

const nhaCungCapSchema = new mongoose.Schema(
    {
        maNhaCungCap: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        tenNhaCungCap: {
            type: String,
            required: true,
            trim: true,
        },
        soDienThoai: {
            type: String,
            default: "",
            trim: true,
        },
        email: {
            type: String,
            default: "",
            trim: true,
        },
        diaChi: {
            type: String,
            default: "",
            trim: true,
        },
        ghiChu: {
            type: String,
            default: "",
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("NhaCungCap", nhaCungCapSchema);