
const express = require("express");
const db = require("../config/db");

const router = express.Router();

// ADMIN CHECK
function requireAdmin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ message: "Please login first" });
    }

    if (req.session.user.role !== "admin") {
        return res.status(403).json({ message: "Only admin can manage faculty" });
    }

    next();
}

// GET ALL FACULTY
router.get("/", (req, res) => {
    const sql = `
        SELECT id, name, designation, department,
               building, floor, cabin, email, schedule
        FROM faculty
        ORDER BY name ASC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Faculty Fetch Error:", err);
            return res.status(500).json({ message: "Failed to fetch faculty" });
        }

        res.json(results);
    });
});

// ADD FACULTY
router.post("/", requireAdmin, (req, res) => {
    const {
        name, designation, department,
        building, floor, cabin, email, schedule
    } = req.body;

    if (!name || !designation || !department || !building || !floor || !cabin) {
        return res.status(400).json({ message: "Please fill all required fields" });
    }

    const sql = `
        INSERT INTO faculty
        (name, designation, department, building, floor, cabin, email, schedule)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [
        name.trim(), designation.trim(), department.trim(),
        building.trim(), floor.trim(), cabin.trim(),
        email?.trim() || null, schedule?.trim() || null
    ], (err, result) => {
        if (err) {
            console.error("Add Faculty Error:", err);
            return res.status(500).json({ message: "Failed to add faculty" });
        }

        res.status(201).json({
            message: "Faculty added successfully",
            id: result.insertId
        });
    });
});

// UPDATE FACULTY
router.put("/:id", requireAdmin, (req, res) => {
    const {
        name, designation, department,
        building, floor, cabin, email, schedule
    } = req.body;

    if (!name || !designation || !department || !building || !floor || !cabin) {
        return res.status(400).json({ message: "Please fill all required fields" });
    }

    const sql = `
        UPDATE faculty
        SET name=?, designation=?, department=?,
            building=?, floor=?, cabin=?, email=?, schedule=?
        WHERE id=?
    `;

    db.query(sql, [
        name.trim(), designation.trim(), department.trim(),
        building.trim(), floor.trim(), cabin.trim(),
        email?.trim() || null, schedule?.trim() || null,
        req.params.id
    ], (err, result) => {
        if (err) {
            console.error("Update Faculty Error:", err);
            return res.status(500).json({ message: "Failed to update faculty" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Faculty not found" });
        }

        res.json({ message: "Faculty updated successfully" });
    });
});

// DELETE FACULTY
router.delete("/:id", requireAdmin, (req, res) => {
    db.query(
        "DELETE FROM faculty WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                console.error("Delete Faculty Error:", err);
                return res.status(500).json({ message: "Failed to delete faculty" });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Faculty not found" });
            }

            res.json({ message: "Faculty deleted successfully" });
        }
    );
});

module.exports = router;
