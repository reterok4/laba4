const API_URL = "http://localhost:3000/api";

let tickets = [];
let users = [];
let statuses = [];
let currentMessages = [];
let stats = [];

let editingId = null;
let openedTicketId = null;

let searchQuery = "";
let filterStatusId = "";
let sortOption = "";

const priorityLabels = {
    Low: "Низький",
    Medium: "Середній",
    High: "Високий"
};

const roleLabels = {
    Admin: "Адмін",
    Client: "Клієнт",
    Support: "Підтримка"
};

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

async function requestJson(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error?.message || `HTTP ${response.status}`);
    }

    if (response.status === 204) return null;
    return await response.json();
}

document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
        e.target.classList.add("active");

        document.querySelectorAll(".view-section").forEach(v => v.classList.remove("active"));
        document.getElementById(e.target.dataset.target).classList.add("active");
    });
});

document.getElementById("backToTicketsBtn").addEventListener("click", () => {
    document.querySelector('[data-target="tickets-view"]').click();
});

async function fetchAllData() {
    try {
        const [uRes, sRes, tRes, statsRes] = await Promise.all([
            requestJson(`${API_URL}/users`),
            requestJson(`${API_URL}/statuses`),
            requestJson(`${API_URL}/tickets`),
            requestJson(`${API_URL}/tickets/stats/all`)
        ]);

        users = uRes.data || [];
        statuses = sRes.data || [];
        tickets = tRes.data || [];
        stats = statsRes.data || [];

        populateDropdowns();
        renderUsersTable();
        renderStatusesTable();
        renderStats();
        renderTicketsTable();
    } catch (err) {
        console.error("Помилка підключення до API", err);
        alert(`Помилка підключення до API: ${err.message}`);
    }
}

function populateDropdowns() {
    const userOpts = `<option value="">Оберіть...</option>` + users
        .map(u => `<option value="${u.id}">${escapeHtml(u.name)}</option>`)
        .join("");
    document.getElementById("authorSelect").innerHTML = userOpts;
    document.getElementById("messageAuthorSelect").innerHTML = userOpts;

    const statusOpts = statuses
        .map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
        .join("");
    document.getElementById("statusSelect").innerHTML = `<option value="">Оберіть...</option>` + statusOpts;
    document.getElementById("filterStatus").innerHTML = `<option value="">Усі статуси</option>` + statusOpts;
}

function renderStats() {
    document.getElementById("statsPanel").innerHTML = stats.map(item => `
        <span class="stat-pill">${escapeHtml(item.statusName)}: <strong>${item.count}</strong></span>
    `).join("");
}

function renderUsersTable() {
    document.getElementById("usersTableBody").innerHTML = users.map(u => `
        <tr>
            <td>${escapeHtml(u.name)}</td>
            <td>${escapeHtml(u.email)}</td>
            <td>${roleLabels[u.role] || escapeHtml(u.role)}</td>
            <td><button class="delete-btn" onclick="deleteUser('${u.id}')">Видалити</button></td>
        </tr>
    `).join("");
}

function renderStatusesTable() {
    document.getElementById("statusesTableBody").innerHTML = statuses.map(s => `
        <tr>
            <td>${escapeHtml(s.name)}</td>
            <td><span class="color-swatch" style="background:${escapeHtml(s.colorCode)}"></span></td>
            <td><button class="delete-btn" onclick="deleteStatus('${s.id}')">Видалити</button></td>
        </tr>
    `).join("");
}

function renderTicketsTable() {
    const tbody = document.getElementById("ticketsTableBody");

    let processedTickets = tickets.filter(t => t.subject.toLowerCase().includes(searchQuery));
    if (filterStatusId) processedTickets = processedTickets.filter(t => t.statusId === filterStatusId);

    if (sortOption !== "") {
        const priorityWeight = { Low: 1, Medium: 2, High: 3 };
        processedTickets.sort((a, b) => {
            const wA = priorityWeight[a.priority] || 0;
            const wB = priorityWeight[b.priority] || 0;
            return sortOption === "asc" ? wA - wB : wB - wA;
        });
    }

    if (processedTickets.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">Немає записів</td></tr>`;
        return;
    }

    tbody.innerHTML = processedTickets.map((t, index) => {
        const user = users.find(u => u.id === t.authorId);
        const status = statuses.find(s => s.id === t.statusId);
        return `
            <tr>
                <td>${index + 1}</td>
                <td>${user ? escapeHtml(user.name) : "Невідомо"}</td>
                <td>${escapeHtml(t.subject)}</td>
                <td style="color: ${status ? escapeHtml(status.colorCode) : "#fff"}">${status ? escapeHtml(status.name) : "Невідомо"}</td>
                <td>${priorityLabels[t.priority] || escapeHtml(t.priority)}</td>
                <td>
                    <button class="msg-btn" onclick="openMessages('${t.id}')">Повідомлення</button>
                    <button class="edit-btn" onclick="editTicket('${t.id}')">Редагувати</button>
                    <button class="delete-btn" onclick="deleteTicket('${t.id}')">Видалити</button>
                </td>
            </tr>
        `;
    }).join("");
}

function showError(inputId, errorId, message) {
    document.getElementById(inputId).classList.add("invalid");
    document.getElementById(errorId).textContent = message;
}

function clearError(inputId, errorId) {
    document.getElementById(inputId).classList.remove("invalid");
    document.getElementById(errorId).textContent = "";
}

function clearAllErrors() {
    clearError("authorSelect", "authorError");
    clearError("subjectInput", "subjectError");
    clearError("statusSelect", "statusError");
    clearError("prioritySelect", "priorityError");
    clearError("messageInput", "messageError");
}

document.getElementById("ticketForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAllErrors();

    const dto = {
        authorId: document.getElementById("authorSelect").value,
        subject: document.getElementById("subjectInput").value.trim(),
        statusId: document.getElementById("statusSelect").value,
        priority: document.getElementById("prioritySelect").value,
        message: document.getElementById("messageInput").value.trim()
    };

    let isValid = true;
    if (!dto.authorId) { showError("authorSelect", "authorError", "Оберіть автора"); isValid = false; }
    if (!dto.subject) { showError("subjectInput", "subjectError", "Поле обов'язкове"); isValid = false; }
    if (!dto.statusId) { showError("statusSelect", "statusError", "Оберіть статус"); isValid = false; }
    if (!dto.priority) { showError("prioritySelect", "priorityError", "Оберіть пріоритет"); isValid = false; }
    if (dto.message.length < 5) { showError("messageInput", "messageError", "Мінімум 5 символів"); isValid = false; }

    if (!isValid) return;

    const method = editingId ? "PUT" : "POST"; 
    const url = editingId ? `${API_URL}/tickets/${editingId}` : `${API_URL}/tickets`;

    try {
        await requestJson(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dto)
        });

        editingId = null;
        document.getElementById("submitBtn").textContent = "Додати";
        document.getElementById("ticketForm").reset();
        await fetchAllData();
    } catch (err) {
        alert(`Не вдалося зберегти тікет: ${err.message}`);
    }
});

window.deleteTicket = async (id) => {
    await requestJson(`${API_URL}/tickets/${id}`, { method: "DELETE" });
    await fetchAllData();
};

window.editTicket = (id) => {
    const ticket = tickets.find(x => x.id === id);
    if (!ticket) return;

    document.getElementById("authorSelect").value = ticket.authorId;
    document.getElementById("subjectInput").value = ticket.subject;
    document.getElementById("statusSelect").value = ticket.statusId;
    document.getElementById("prioritySelect").value = ticket.priority;
    document.getElementById("messageInput").value = ticket.message;
    editingId = id;
    document.getElementById("submitBtn").textContent = "Зберегти";
    clearAllErrors();
    window.scrollTo(0, 0);
};

document.getElementById("userForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const dto = {
        name: document.getElementById("userNameInput").value.trim(),
        email: document.getElementById("userEmailInput").value.trim(),
        role: document.getElementById("userRoleInput").value
    };
    await requestJson(`${API_URL}/users`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dto) });
    document.getElementById("userForm").reset();
    await fetchAllData();
});

window.deleteUser = async (id) => {
    await requestJson(`${API_URL}/users/${id}`, { method: "DELETE" });
    await fetchAllData();
};

document.getElementById("statusForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const dto = {
        name: document.getElementById("statusNameInput").value.trim(),
        colorCode: document.getElementById("statusColorInput").value
    };
    await requestJson(`${API_URL}/statuses`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dto) });
    document.getElementById("statusForm").reset();
    await fetchAllData();
});

window.deleteStatus = async (id) => {
    await requestJson(`${API_URL}/statuses/${id}`, { method: "DELETE" });
    await fetchAllData();
};

window.openMessages = async (ticketId) => {
    openedTicketId = ticketId;
    const ticket = tickets.find(t => t.id === ticketId);
    document.getElementById("chatTicketSubject").textContent = "Тема: " + ticket.subject;

    document.querySelectorAll(".view-section").forEach(v => v.classList.remove("active"));
    document.getElementById("messages-view").classList.add("active");

    await loadMessages();
};

async function loadMessages() {
    const payload = await requestJson(`${API_URL}/messages?ticketId=${openedTicketId}`);
    currentMessages = payload.data || [];

    document.getElementById("messagesContainer").innerHTML = currentMessages.length
        ? currentMessages.map(m => {
            const user = users.find(x => x.id === m.authorId);
            return `
                <div class="message-card">
                    <div class="message-meta">${user ? escapeHtml(user.name) : "Невідомо"}</div>
                    <div>${escapeHtml(m.text)}</div>
                </div>
            `;
        }).join("")
        : `<div class="empty-state">Повідомлень поки немає</div>`;
}

document.getElementById("messageForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const dto = {
        ticketId: openedTicketId,
        authorId: document.getElementById("messageAuthorSelect").value,
        text: document.getElementById("newMessageText").value.trim()
    };

    if (!dto.authorId || dto.text.length < 1) return;

    await requestJson(`${API_URL}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dto) });
    document.getElementById("messageForm").reset();
    await loadMessages();
});

document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderTicketsTable();
});

document.getElementById("filterStatus").addEventListener("change", (e) => {
    filterStatusId = e.target.value;
    renderTicketsTable();
});

document.getElementById("sortPriority").addEventListener("change", (e) => {
    sortOption = e.target.value;
    renderTicketsTable();
});

document.getElementById("resetBtn").addEventListener("click", () => {
    document.getElementById("ticketForm").reset();
    editingId = null;
    document.getElementById("submitBtn").textContent = "Додати";
    clearAllErrors();
});

fetchAllData();
