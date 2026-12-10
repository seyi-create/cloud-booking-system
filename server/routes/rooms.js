
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// Retrieve all rooms from PostgreSQL
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM rooms ORDER BY id ASC"
        );

        res.json({
            message: "Rooms retrieved successfully!",
            rooms: result.rows
        });

    } catch (error) {
        console.error("Rooms error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve rooms."
        });
    }
});

module.exports = router;
