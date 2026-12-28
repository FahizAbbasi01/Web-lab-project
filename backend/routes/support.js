
const express = require("express");
const db = require("../config/db");

const router = express.Router();

// CHECK LOGIN
function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please login first"
        });
    }
    next();
}

// CHECK ADMIN
function requireAdmin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    if (req.session.user.role !== "admin") {
        return res.status(403).json({
            message: "Admin access only"
        });
    }

    next();
}

// STUDENT: SUBMIT REQUEST
router.post("/", requireLogin, (req, res) => {
    const { room, issueType, description } = req.body;

    if (!room || !issueType || !description) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    const title = `Media Support - ${issueType}`;

    const sql = `
        INSERT INTO support_requests
        (user_id, title, description, category, location, status)
        VALUES (?, ?, ?, ?, ?, 'Pending')
    `;

    db.query(sql, [
        req.session.user.id,
        title,
        description.trim(),
        issueType,
        room.trim()
    ], (err, result) => {
        if (err) {
            console.error("Support Submit Error:", err);
            return res.status(500).json({
                message: "Could not submit request"
            });
        }

        res.status(201).json({
            message: "Support request submitted successfully",
            requestId: result.insertId
        });
    });
});

// STUDENT: VIEW OWN REQUESTS
router.get("/my", requireLogin, (req, res) => {
    const sql = `
        SELECT id, title, description, category,
               location, status, created_at
        FROM support_requests
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [req.session.user.id], (err, results) => {
        if (err) {
            console.error("My Requests Error:", err);
            return res.status(500).json({
                message: "Could not load your requests"
            });
        }

        res.json(results);
    });
});

// ADMIN: VIEW ALL REQUESTS
router.get("/", requireAdmin, (req, res) => {
    const sql = `
        SELECT sr.id, sr.user_id, sr.title, sr.description,
               sr.category, sr.location, sr.status, sr.created_at,
               u.full_name, u.email
        FROM support_requests sr
        LEFT JOIN users u ON sr.user_id = u.id
        ORDER BY sr.created_at DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("All Requests Error:", err);
            return res.status(500).json({
                message: "Could not load support requests"
            });
        }

        res.json(results);
    });
});

// ADMIN: UPDATE REQUEST STATUS
router.patch("/:id/status", requireAdmin, (req, res) => {
    const { status } = req.body;

    const allowedStatuses = [
        "Pending",
        "In Progress",
        "Resolved"
    ];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid request status"
        });
    }

    const sql = `
        UPDATE support_requests
        SET status = ?
        WHERE id = ?
    `;

    db.query(sql, [status, req.params.id], (err, result) => {
        if (err) {
            console.error("Status Update Error:", err);
            return res.status(500).json({
                message: "Could not update status"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        res.json({
            message: "Request status updated successfully"
        });
    });
});

// ADMIN: DELETE REQUEST
router.delete("/:id", requireAdmin, (req, res) => {
    db.query(
        "DELETE FROM support_requests WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                console.error("Delete Request Error:", err);
                return res.status(500).json({
                    message: "Could not delete request"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Request not found"
                });
            }

            res.json({
                message: "Request deleted successfully"
            });
        }
    );
});

module.exports = router;
