const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();

// folder za slike
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// kako spremamo slike
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}.png`);
    }
});

const upload = multer({ storage });

// API KEY iz Render environment variable
const API_KEY = process.env.API_KEY;

// upload endpoint
app.post("/api/v2/image", (req, res, next) => {
    const key = req.query.apiKey;

    if (!API_KEY) {
        return res.status(500).json({ error: "API key not configured on server" });
    }

    if (key !== API_KEY) {
        return res.status(403).json({ error: "Invalid API key" });
    }

    next();
}, upload.single("file"), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
    }

    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    res.json({
        data: {
            url: imageUrl
        }
    });
});

// da možeš otvoriti slike u browseru
app.use("/uploads", express.static(uploadDir));

// root ruta samo za test
app.get("/", (req, res) => {
    res.send("Screenshot API radi.");
});

// port za Render
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server radi na portu ${PORT}`);
});