
require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("path");

const authRoutes = require("./routes/auth");
const facultyRoutes = require("./routes/faculty");
const supportRoutes = require("./routes/support");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60
    }
}));

// API routes FIRST
app.use("/api/auth", authRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/support", supportRoutes);
// Backend test
app.get("/api/status", (req, res) => {
    res.json({ message: "Backend is running!" });
});

// Frontend LAST
app.use(express.static(path.join(__dirname, "..")));

app.listen(PORT, () => {
    console.log(`Campus Navigator running at http://localhost:${PORT}`);
});
