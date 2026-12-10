

const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const path = require("path");
require("dotenv").config();

const pool = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3000;

// Check session secret
if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing from .env");
}

// Middleware
app.use(express.json());

// Session configuration
app.use(session({
    store: new PgSession({
        pool: pool,
        tableName: "user_sessions",
        createTableIfMissing: true
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 1000 * 60 * 60
    }
}));

// API routes
const bookingRoutes = require("./routes/bookings");
const roomRoutes = require("./routes/rooms");
const authRoutes = require("./routes/auth");

app.use("/api/bookings", bookingRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/auth", authRoutes);

// Test API route
app.get("/api", (req, res) => {
    res.json({
        message: "Welcome to CloudStay API!",
        status: "Server is running successfully"
    });
});

// Database test route
app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time"
        );

        res.json({
            message: "CloudStay database connection successful!",
            databaseTime: result.rows[0].current_time
        });

    } catch (error) {
        console.error("Database test failed:", error.message);

        res.status(500).json({
            message: "Database connection failed."
        });
    }
});
// Protect the admin dashboard
app.get("/bookings.html", (req, res) => {
    if (!req.session.adminId) {
        return res.redirect("/login.html");
    }

    res.sendFile(path.join(__dirname, "../public/bookings.html"));
});
// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

// Start server
app.listen(PORT, () => {
    console.log(`CloudStay server running at http://localhost:${PORT}`);
});
