function requireAdmin(req, res, next) {
    if (!req.session.adminId) {
        return res.status(401).json({
            message: "Unauthorized. Please log in as an administrator."
        });
    }

    next();
}

const express = require("express");
const router = express.Router();
const pool = require("../config/db");


// Save a new booking to PostgreSQL


// Retrieve all customer bookings
router.get("/", requireAdmin, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                bookings.id,
                rooms.name AS room_name,
                bookings.check_in,
                bookings.check_out,
                bookings.guests,
                bookings.total_price,
                bookings.status,
                bookings.created_at
            FROM bookings
            JOIN rooms
            ON bookings.room_id = rooms.id
            ORDER BY bookings.created_at DESC
        `);

        res.json({
            message: "Bookings retrieved successfully!",
            bookings: result.rows
        });

    } catch (error) {
        console.error("Booking retrieval error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve bookings."
        });
    }
});

router.post("/", async (req, res) => {
    try {
        const {
            roomId,
            checkIn,
            checkOut,
            guests
        } = req.body;

        // Validate required fields
        if (!roomId || !checkIn || !checkOut || !guests) {
            return res.status(400).json({
                message: "Please provide all booking details."
            });
        }

        // Check dates
        if (new Date(checkOut) <= new Date(checkIn)) {
            return res.status(400).json({
                message: "Check-out must be after check-in."
            });
        }

        // Get room details and price from database
        const roomResult = await pool.query(
            "SELECT * FROM rooms WHERE id = $1",
            [roomId]
        );

        if (roomResult.rows.length === 0) {
            return res.status(404).json({
                message: "Room not found."
            });
        }

        const room = roomResult.rows[0];

        // Check guest capacity
        if (guests < 1 || guests > room.capacity) {
            return res.status(400).json({
                message: `This room allows 1 to ${room.capacity} guests.`
            });
        }

        // Calculate booking price on the server
        const startDate = new Date(checkIn + "T00:00:00Z");
        const endDate = new Date(checkOut + "T00:00:00Z");
        const nights = (endDate - startDate) / (1000 * 60 * 60 * 24);

        if (!Number.isInteger(nights) || nights <= 0) {
            return res.status(400).json({
                message: "Please provide valid booking dates."
            });
        }

        const totalPrice = nights * Number(room.price_per_night);

        // Save booking
        const result = await pool.query(
            `INSERT INTO bookings
            (room_id, check_in, check_out, guests, total_price)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [roomId, checkIn, checkOut, guests, totalPrice]
        );

        res.status(201).json({
            message: "Booking saved successfully!",
            booking: result.rows[0]
        });

    } catch (error) {
    console.error("Booking error:", error.message);

    if (error.code === "23P01") {
        return res.status(409).json({
            message: "Sorry, this room is already booked for the selected dates. Please choose another date."
        });
    }

        res.status(500).json({
            message: "Unable to save booking."
        });
    }
});

module.exports = router;
