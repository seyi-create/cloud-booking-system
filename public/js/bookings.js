
// Load all customer bookings from the API
async function loadBookings() {
    const table = document.getElementById("bookings-table");
    const message = document.getElementById("dashboard-message");

    try {
        message.textContent = "Loading bookings...";

        const response = await fetch("/api/bookings");

        if (!response.ok) {
            throw new Error("Unable to retrieve bookings.");
        }

        const data = await response.json();

        table.innerHTML = "";

// Calculate dashboard statistics
const bookings = data.bookings;

const totalBookings = bookings.length;

const confirmedBookings = bookings.filter(
    booking => booking.status.toLowerCase() === "confirmed"
).length;

const pendingBookings = bookings.filter(
    booking => booking.status.toLowerCase() === "pending"
).length;

// Revenue from confirmed bookings
const totalRevenue = bookings
    .filter(booking => booking.status.toLowerCase() === "confirmed")
    .reduce((total, booking) => total + Number(booking.total_price), 0);

// Display statistics
document.getElementById("total-bookings").textContent =
    totalBookings;

document.getElementById("total-revenue").textContent =
    "₦" + totalRevenue.toLocaleString("en-NG");

document.getElementById("pending-bookings").textContent =
    pendingBookings;

document.getElementById("confirmed-bookings").textContent =
    confirmedBookings;


        if (data.bookings.length === 0) {
            message.textContent = "No bookings found.";
            return;
        }

        data.bookings.forEach(function(booking) {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${booking.id}</td>
                <td>${booking.room_name}</td>
                <td>${String(booking.check_in).slice(0, 10)}</td>
                <td>${String(booking.check_out).slice(0, 10)}</td>
                <td>${booking.guests}</td>
                <td>₦${Number(booking.total_price).toLocaleString("en-NG")}</td>
                <td>${booking.status}</td>
            `;

            table.appendChild(row);
        });

        message.textContent =
            "Successfully loaded " + data.bookings.length + " booking(s).";

    } catch (error) {
        message.textContent = error.message;
        console.error(error);
    }
}

// Load bookings when the page opens
loadBookings();

// Admin logout
const logoutButton = document.getElementById("logout-button");

logoutButton.addEventListener("click", async function() {
    try {
        const response = await fetch("/api/auth/logout", {
            method: "POST"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        window.location.href = "/login.html";

    } catch (error) {
        alert(error.message);
    }
});