const axios = require("axios");

async function xuatHoaDonLenGoogleSheets(items) {
    const url = process.env.GOOGLE_SHEETS_WEBAPP_URL?.trim();

    console.log("URL Google Sheets:", url);

    if (!url) {
        throw new Error("Thiếu GOOGLE_SHEETS_WEBAPP_URL trong file .env");
    }

    const response = await axios.post(
        url,
        { items },
        {
            headers: {
                "Content-Type": "application/json",
            },
        }
    );

    return response.data;
}

module.exports = { xuatHoaDonLenGoogleSheets };