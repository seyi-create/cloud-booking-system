
const bcrypt = require("bcryptjs");
const readline = require("readline");
const pool = require("./config/db");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question("Enter admin username: ", async (username) => {
    rl.question("Enter admin password: ", async (password) => {
        try {
            if (!username.trim() || password.length < 12) {
                throw new Error("Username is required and password must be at least 12 characters.");
            }

            const passwordHash = await bcrypt.hash(password, 12);

            await pool.query(
                "INSERT INTO admins (username, password_hash) VALUES ($1, $2)",
                [username.trim(), passwordHash]
            );

            console.log("Administrator account created successfully!");

        } catch (error) {
            console.error("Error:", error.message);
        } finally {
            rl.close();
            await pool.end();
        }
    });
});
