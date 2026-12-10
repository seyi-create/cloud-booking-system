
// Create room data


let rooms = [];

// Get room information from PostgreSQL
async function fetchRooms() {
    try {
        const response = await fetch("/api/rooms");

        if (!response.ok) {
            throw new Error("Failed to retrieve rooms");
        }

        const data = await response.json();

        rooms = data.rooms;

        console.log("Rooms loaded:", rooms);

        displayRooms();

    } catch (error) {
        console.error("Error loading rooms:", error);

        document.getElementById("room-container").innerHTML =
            "<p>Unable to load rooms. Please refresh the page.</p>";
    }
}



// Get the room container from HTML
const roomContainer = document.getElementById("room-container");

// 3. Display rooms on the website

function displayRooms() {

    roomContainer.innerHTML = "";

    rooms.forEach(function(room) {

        const roomCard = document.createElement("div");

        roomCard.classList.add("room-card");

        roomCard.innerHTML = `
            <img src="${room.image_url}" alt="${room.name}">

            <div class="room-info">

                <h3>${room.name}</h3>

                <p>${room.description}</p>

                <p class="room-price">
                    ₦${Number(room.price_per_night).toLocaleString("en-NG")} / night
                </p>

                <button class="book-button" onclick="selectRoom(${room.id})">
                    Book This Room
                </button>

            </div>
        `;

        roomContainer.appendChild(roomCard);

    });
}

// 4. Run the function
displayRooms();
// Store the selected room
let selectedRoom = null;

// Select a room for booking
function selectRoom(roomId) {
    selectedRoom = rooms.find(function(room) {
        return room.id === roomId;
    });
document.getElementById("selected-room").value = selectedRoom.name;

document.getElementById("booking-total").textContent =
    "Price per night: ₦" +
    Number(selectedRoom.price_per_night).toLocaleString("en-NG");

    // Scroll to the booking form
    document.getElementById("booking").scrollIntoView({
        behavior: "smooth"
    });
}

// Calculate the total booking cost
function calculateTotal() {
    if (!selectedRoom) return;

    const checkIn = document.getElementById("check-in").value;
    const checkOut = document.getElementById("check-out").value;

    const pricePerNight = Number(selectedRoom.price_per_night);

    if (!checkIn || !checkOut) {
        document.getElementById("booking-total").textContent =
            "Price per night: ₦" +
            pricePerNight.toLocaleString("en-NG");
        return;
    }

    const startDate = new Date(checkIn + "T00:00:00");
    const endDate = new Date(checkOut + "T00:00:00");

    const nights = (endDate - startDate) / (1000 * 60 * 60 * 24);

    if (nights <= 0) {
        document.getElementById("booking-total").textContent =
            "Check-out must be after check-in.";
        return;
    }

    const total = nights * Number(selectedRoom.price_per_night);

    document.getElementById("booking-total").textContent =
        nights + " night(s) — Total: ₦" +
        total.toLocaleString("en-NG");
}

// Listen for date changes
document.getElementById("check-in").addEventListener("change", calculateTotal);
document.getElementById("check-out").addEventListener("change", calculateTotal);

// Handle booking form submission

document.getElementById("booking-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const checkIn = document.getElementById("check-in").value;
    const checkOut = document.getElementById("check-out").value;
    const guests = Number(document.getElementById("guests").value);
    const message = document.getElementById("booking-message");

    if (!selectedRoom) {
        message.textContent = "Please select a room first.";
        return;
    }

    if (!checkIn || !checkOut) {
        message.textContent = "Please select both dates.";
        return;
    }

    const startDate = new Date(checkIn + "T00:00:00");
    const endDate = new Date(checkOut + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today || endDate <= startDate) {
        message.textContent = "Please select valid booking dates.";
        return;
    }

    if (!Number.isInteger(guests) || guests < 1 || guests > 5) {
        message.textContent = "Guests must be between 1 and 5.";
        return;
    }

    const nights = (endDate - startDate) / (1000 * 60 * 60 * 24);
    const totalPrice = nights * selectedRoom.price_per_night;

    const bookingData = {
        roomId: selectedRoom.id,
        roomName: selectedRoom.name,
        checkIn,
        checkOut,
        guests,
        totalPrice
    };

    try {
        message.textContent = "Submitting your booking...";

        const response = await fetch("/api/bookings", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(bookingData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Booking failed.");
        }

        message.textContent =
            result.message + " Total: ₦" +
            totalPrice.toLocaleString("en-NG");

    } catch (error) {
        message.textContent = "Error: " + error.message;
    }
});

// Load rooms from PostgreSQL when the page opens
fetchRooms();