const mongoose = require("mongoose");

const thuongHieuSchema = new mongoose.Schema(
  {
    tenThuongHieu: {
      type: String,
      required: true,
      trim: true,
    },
    quocGia: {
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

module.exports = mongoose.model("ThuongHieu", thuongHieuSchema);