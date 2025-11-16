// js/events.js
import { apiRequest } from './api.js';


document.getElementById("eventForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value || null;
    const location = document.getElementById("location").value.trim() || null;
    const description = document.getElementById("description").value.trim() || null;

    const body = { name, date, time, location, description };

    try {
        await apiRequest('/important-events', 'POST', body);
        alert("Evento creado con éxito!");

        loadEvents();
        e.target.reset();
    } catch (err) {
        alert("Error al crear evento: " + err.message);
    }
});


async function loadEvents() {
    try {
        const events = await apiRequest('/important-events', 'GET');

        const list = document.getElementById("eventsContainer");
        list.innerHTML = "";

        events.sort((a, b) => new Date(a.date) - new Date(b.date)); 

        events.forEach(event => {
            const li = document.createElement("li");
            li.className = "event-item";
            li.innerHTML = `
                <strong>${event.name}</strong> — ${event.date}
                <button onclick="viewEvent('${event.id}')">Ver detalles</button>
            `;
            list.appendChild(li);
        });
    } catch (error) {
        console.error("Error loading events:", error);
    }
}

loadEvents();


async function viewEvent(id) {
    try {
        const event = await apiRequest(`/important-events/${id}`, 'GET');

        document.getElementById("modalTitle").innerText = event.name;
        document.getElementById("modalDate").innerText = event.date;
        document.getElementById("modalTime").innerText = event.time || "—";
        document.getElementById("modalLocation").innerText = event.location || "—";
        document.getElementById("modalDescription").innerText = event.description || "Sin descripción";

        document.getElementById("eventModal").style.display = "block";
    } catch (err) {
        alert("Error al obtener detalles: " + err.message);
    }
}

function closeModal() {
    document.getElementById("eventModal").style.display = "none";
}