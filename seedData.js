const mongoose = require("mongoose");
const dotenv = require("dotenv");
const DanhMuc = require("./models/DanhMuc");
const ThuongHieu = require("./models/ThuongHieu");
const KhachHang = require("./models/KhachHang");

dotenv.config();

async function taoDuLieuMau() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Đã kết nối database");

    const soDanhMuc = await DanhMuc.countDocuments();
    if (soDanhMuc === 0) {
      await DanhMuc.insertMany([
        { tenDanhMuc: "Tủ lạnh", moTa: "Các loại tủ lạnh", thuTu: 1 },
        { tenDanhMuc: "Máy lạnh", moTa: "Các loại máy lạnh", thuTu: 2 },
        { tenDanhMuc: "Máy giặt", moTa: "Các loại máy giặt", thuTu: 3 },
        { tenDanhMuc: "Tủ đông", moTa: "Các loại tủ đông", thuTu: 4 },
        { tenDanhMuc: "Tủ mát", moTa: "Các loại tủ mát", thuTu: 5 },
      ]);
      console.log("Đã thêm danh mục mẫu");
    }

    const soThuongHieu = await ThuongHieu.countDocuments();
    if (soThuongHieu === 0) {
      await ThuongHieu.insertMany([
        { tenThuongHieu: "LG", quocGia: "Hàn Quốc", thuTu: 1 },
        { tenThuongHieu: "Samsung", quocGia: "Hàn Quốc", thuTu: 2 },
        { tenThuongHieu: "Panasonic", quocGia: "Nhật Bản", thuTu: 3 },
        { tenThuongHieu: "Toshiba", quocGia: "Nhật Bản", thuTu: 4 },
        { tenThuongHieu: "Sharp", quocGia: "Nhật Bản", thuTu: 5 },
        { tenThuongHieu: "Aqua", quocGia: "Nhật Bản", thuTu: 6 },
        { tenThuongHieu: "Hitachi", quocGia: "Nhật Bản", thuTu: 7 },
        { tenThuongHieu: "Sanaky", quocGia: "Việt Nam", thuTu: 8 },
      ]);
      console.log("Đã thêm thương hiệu mẫu");
    }

    const soKhachHang = await KhachHang.countDocuments();
    if (soKhachHang === 0) {
      await KhachHang.insertMany([
        {
          maKhachHang: "KH01",
          tenKhachHang: "Nguyễn Khách Hàng",
          diaChi: "Long Xuyên, An Giang",
          soDienThoai: "0999991111",
          email: "khang@gmail.com",
          ghiChu: "Khách hàng thân thiết"
        },
        {
          maKhachHang: "KH02",
          tenKhachHang: "Trần Thị Khách Nữ",
          diaChi: "Quận 2, TP.HCM",
          soDienThoai: "0912345678",
          email: "khachnu@gmail.com",
          ghiChu: ""
        },
        {
          maKhachHang: "KH03",
          tenKhachHang: "Lê Văn Nam",
          diaChi: "Rạch Giá, An Giang",
          soDienThoai: "0923456789",
          email: "",
          ghiChu: "Khách hàng mới"
        },
      ]);
      console.log("Đã thêm khách hàng mẫu");
    }

    console.log("Hoàn tất dữ liệu mẫu");
    process.exit();
  } catch (error) {
    console.log("Lỗi:", error.message);
    process.exit(1);
  }
}

taoDuLieuMau();