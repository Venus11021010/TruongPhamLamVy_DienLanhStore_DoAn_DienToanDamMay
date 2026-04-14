const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

dotenv.config();

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("Đã kết nối database");

    const existingAdmin = await User.findOne({ username: "admin" });

    if (existingAdmin) {
      console.log("Tài khoản admin đã tồn tại");
      process.exit();
    }

    const hashedPassword = await bcrypt.hash("123456", 10);

    const admin = new User({
      username: "admin",
      password: hashedPassword,
      fullName: "Quản trị viên",
      role: "admin",
      phone: "0123456789",
    });

    await admin.save();

    console.log("Tạo tài khoản admin thành công");
    console.log("username: admin");
    console.log("password: 123456");

    process.exit();
  })
  .catch((err) => {
    console.log("Lỗi:", err.message);
    process.exit(1);
  });