const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const session = require("express-session");
const methodOverride = require("method-override");
const authRoutes = require("./routes/authRoutes");
const { kiemTraDangNhap } = require("./middleware/authMiddleware");
const sanPhamRoutes = require("./routes/SanPhamRoutes");
const NhapHangRoutes = require("./routes/NhapHangRoutes");
const NhaCungCapRoutes = require("./routes/NhaCungCapRoutes");
const KhachHangRoutes = require("./routes/KhachHangRoutes");
const HoaDonRoutes = require("./routes/HoaDonRoutes");
const ThongKeRoutes = require("./routes/ThongKeRoutes");

dotenv.config();

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(
  session({
    secret: "dienlanh_secret_key",
    resave: false,
    saveUninitialized: false,
  })
);

mongoose
  .connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  })
  .then(() => console.log("Kết nối MongoDB Atlas thành công"))
  .catch((err) => console.log("Lỗi kết nối DB:", err.message));

app.use(authRoutes);
app.use(sanPhamRoutes);
app.use(NhapHangRoutes);
app.use(NhaCungCapRoutes);
app.use(KhachHangRoutes);
app.use(HoaDonRoutes);
app.use(ThongKeRoutes);

app.get("/", (req, res) => {
  res.redirect("/login");
});

app.get("/dashboard", kiemTraDangNhap, (req, res) => {
  res.render("dashboard", {
    nguoiDung: req.session.user,
  });
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server đang chạy tại cổng ${PORT}`);
});