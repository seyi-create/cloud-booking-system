
const bcrypt = require("bcryptjs");
const readline = require("readline");
const pool = require("./config/db");

function askHidden(question) {
    return new Promise((resolve) => {
        const stdin = process.stdin;

        readline.emitKeypressEvents(stdin);
        stdin.setRawMode(true);

        let password = "";

        process.stdout.write(question);

        function onKeypress(char, key) {
            if (key.ctrl && key.name === "c") {
                process.stdout.write("\nCancelled.\n");
                stdin.setRawMode(false);
                stdin.off("keypress", onKeypress);
                process.exit(1);
            }

            if (key.name === "return") {
                process.stdout.write("\n");
                stdin.setRawMode(false);
                stdin.off("keypress", onKeypress);
                resolve(password);
            } else if (key.name === "backspace") {
                password = password.slice(0, -1);
            } else if (!key.ctrl && !key.meta) {
                password += char;
            }
        }

        stdin.on("keypress", onKeypress);
    });
}

async function main() {
    try {
        const username = "cloudstayadmin";

        const password = await askHidden("Enter your new password: ");

        if (password.length < 12) {
            throw new Error("Password must contain at least 12 characters.");
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            "UPDATE admins SET password_hash = $1 WHERE username = $2 RETURNING id",
            [passwordHash, username]
        );

        if (result.rowCount === 0) {
            throw new Error("Administrator account not found.");
        }

        console.log("Administrator password updated successfully!");

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await pool.end();
    }
}

main();
