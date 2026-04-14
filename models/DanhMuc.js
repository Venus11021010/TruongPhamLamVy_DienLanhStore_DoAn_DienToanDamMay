const mongoose = require("mongoose");

const danhMucSchema = new mongoose.Schema(
  {
    tenDanhMuc: {
      type: String,
      required: true,
      trim: true,
    },
    moTa: {
      type: String,
      default: "",
    },
    thuTu: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("DanhMuc", danhMucSchema);