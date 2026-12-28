require("dotenv").config();

const express = require("express");
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);
const path = require("path");

const db = require("./config/db");
const authRoutes = require("./routes/auth");
const facultyRoutes = require("./routes/faculty");
const supportRoutes = require("./routes/support");

const app = express();
const PORT = process.env.PORT || 3000;

// Vercel sits in front of the app and handles HTTPS
app.set("trust proxy", 1);

// Frontend (on Vercel, the public folder is served automatically)
app.use(express.static(path.join(__dirname, "public")));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session (stored in MySQL so logins survive between requests on Vercel)
app.use("/api", session({
    store: new MySQLStore({}, db.promise()),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: "auto",
        sameSite: "lax",
        maxAge: 1000 * 60 * 60
    }
}));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/support", supportRoutes);
// Backend test
app.get("/api/status", (req, res) => {
    res.json({ message: "Backend is running!" });
});

app.listen(PORT, () => {
    console.log(`Campus Navigator running at http://localhost:${PORT}`);
});

module.exports = app;
