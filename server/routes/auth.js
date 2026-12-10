const rateLimit = require("express-rate-limit");
const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");

const router = express.Router();
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        message: "Too many login attempts. Try again in 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Admin login
router.post("/login", loginLimiter, async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: "Username and password are required."
            });
        }

        const result = await pool.query(
            "SELECT * FROM admins WHERE username = $1",
            [username.trim()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid username or password."
            });
        }

        const admin = result.rows[0];

        const passwordMatches = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid username or password."
            });
        }

        req.session.adminId = admin.id;
        req.session.adminUsername = admin.username;

        res.json({
            message: "Login successful!",
            username: admin.username
        });

    } catch (error) {
        console.error("Login error:", error.message);
        res.status(500).json({
            message: "Unable to log in."
        });
    }
});



// Check login status
router.get("/me", (req, res) => {
    res.json({
        loggedIn: Boolean(req.session.adminId),
        username: req.session.adminUsername || null
    });
});

// Admin logout
router.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Unable to log out."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logout successful."
        });
    });
});

module.exports = router;


