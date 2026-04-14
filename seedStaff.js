const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

async function taoTaiKhoanStaff() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Kết nối MongoDB thành công");

        const userDaTonTai = await User.findOne({ username: "staff" });

        if (userDaTonTai) {
            console.log("Tài khoản staff đã tồn tại");
            process.exit(0);
        }

        const matKhauMaHoa = await bcrypt.hash("123456", 10);

        const staff = new User({
            username: "staff",
            password: matKhauMaHoa,
            fullName: "Nhân viên",
            role: "staff",
            phone: "0900000000",
        });

        await staff.save();

        console.log("Tạo tài khoản staff thành công");
        console.log("username: staff");
        console.log("password: 123456");

        process.exit(0);
    } catch (error) {
        console.log("Lỗi tạo tài khoản staff:", error.message);
        process.exit(1);
    }
}

taoTaiKhoanStaff();