
const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../config/db");

const router = express.Router();

// ===============================
// SIGNUP
// ===============================
router.post("/signup", async (req, res) => {
    try {
        const { full_name, email, password } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const cleanName = full_name.trim();
        const cleanEmail = email.trim().toLowerCase();

        const checkSql = "SELECT id FROM users WHERE email = ?";

        db.query(checkSql, [cleanEmail], async (err, results) => {
            if (err) {
                console.error("Signup Check Error:", err);
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (results.length > 0) {
                return res.status(409).json({
                    message: "Email already registered"
                });
            }

            try {
                const passwordHash = await bcrypt.hash(password, 10);

                const insertSql = `
                    INSERT INTO users
                    (full_name, email, password_hash, role)
                    VALUES (?, ?, ?, ?)
                `;

                db.query(
                    insertSql,
                    [cleanName, cleanEmail, passwordHash, "student"],
                    (insertError, result) => {
                        if (insertError) {
                            console.error("Signup Insert Error:", insertError);
                            return res.status(500).json({
                                message: "Failed to create account"
                            });
                        }

                        res.status(201).json({
                            message: "Account created successfully. Please login."
                        });
                    }
                );

            } catch (hashError) {
                console.error("Password Hash Error:", hashError);
                return res.status(500).json({
                    message: "Password processing failed"
                });
            }
        });

    } catch (error) {
        console.error("Signup Error:", error);
        res.status(500).json({
            message: "Server error during signup"
        });
    }
});


// ===============================
// LOGIN
// ===============================
router.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Please enter email and password"
        });
    }

    const cleanEmail = email.trim().toLowerCase();

    const sql = `
        SELECT id, full_name, email, password_hash, role
        FROM users
        WHERE email = ?
    `;

    db.query(sql, [cleanEmail], async (err, results) => {
        if (err) {
            console.error("Login Database Error:", err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = results[0];

        try {
            const passwordMatch = await bcrypt.compare(
                password,
                user.password_hash
            );

            if (!passwordMatch) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            req.session.user = {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            };

            req.session.save((sessionError) => {
                if (sessionError) {
                    console.error("Session Error:", sessionError);
                    return res.status(500).json({
                        message: "Could not create login session"
                    });
                }

                res.json({
                    message: "Login successful",
                    user: req.session.user
                });
            });

        } catch (error) {
            console.error("Password Compare Error:", error);
            res.status(500).json({
                message: "Login error"
            });
        }
    });
});


// ===============================
// CHECK CURRENT USER
// ===============================
router.get("/me", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Not logged in"
        });
    }

    res.json({
        user: req.session.user
    });
});


// ===============================
// LOGOUT
// ===============================
router.post("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout Error:", err);
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logged out successfully"
        });
    });
});


// ===============================
// LOGIN PROTECTION
// ===============================
function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    next();
}

module.exports = router;
module.exports.requireLogin = requireLogin;
