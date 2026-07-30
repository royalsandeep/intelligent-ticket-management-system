let tickets =
JSON.parse(localStorage.getItem("tickets")) || [];

/* PAGE LOAD */

window.onload = function () {

    renderTickets();

    initializeDarkMode();

};

/* SAVE TICKET */

function saveTicket() {

    const createdDate =
        document.getElementById("createdDate").value;

    const resolvedDate =
        document.getElementById("resolvedDate").value;

    const incidentNo =
        document.getElementById("incidentNo").value.trim();

    const userName =
        document.getElementById("userName").value.trim();

    const location =
        document.getElementById("location").value.trim();

    const issue =
        document.getElementById("issue").value.trim();

    const priority =
        document.getElementById("priority").value;

    const status =
        document.getElementById("status").value;

    if (
        !createdDate ||
        !incidentNo ||
        !userName ||
        !location
    ) {
        alert("Please fill all required fields.");
        return;
    }

    let slaDays = 4;

    if (priority === "P1") slaDays = 1;
    if (priority === "P2") slaDays = 2;
    if (priority === "P3") slaDays = 3;
    if (priority === "P4") slaDays = 4;

    const created =
        new Date(createdDate);

    const endDate =
        resolvedDate
            ? new Date(resolvedDate)
            : new Date();

    const age =
        Math.floor(
            (endDate - created) /
            (1000 * 60 * 60 * 24)
        );

    const slaStatus =
        age > slaDays
            ? "Breached"
            : "Within SLA";

    const ticket = {

        incidentNo,
        userName,
        location,
        issue,
        createdDate,
        resolvedDate,
        priority,
        status,
        age,
        slaDays,
        slaStatus

    };

    tickets.push(ticket);

    localStorage.setItem(
        "tickets",
        JSON.stringify(tickets)
    );

    clearForm();

    renderTickets();

    alert("Ticket saved successfully.");
}

/* CLEAR FORM */

function clearForm() {

    document.getElementById("createdDate").value = "";
    document.getElementById("resolvedDate").value = "";
    document.getElementById("incidentNo").value = "";
    document.getElementById("userName").value = "";
    document.getElementById("location").value = "";
    document.getElementById("issue").value = "";

    document.getElementById("priority").value = "P4";
    document.getElementById("status").value = "Open";
}

/* RENDER TABLE */

function renderTickets(data = tickets) {

    const table =
        document.getElementById("ticketTable");

    if (!table) return;

    table.innerHTML = "";

    data.forEach((ticket, index) => {

        table.innerHTML += `
        <tr>
            <td>${ticket.incidentNo}</td>
            <td>${ticket.userName}</td>
            <td>${ticket.location}</td>
            <td>${ticket.createdDate}</td>
            <td>${ticket.resolvedDate || "-"}</td>
            <td>${ticket.priority}</td>
            <td>${ticket.age}</td>
            <td>${ticket.slaDays}</td>
            <td>${ticket.slaStatus}</td>
            <td>${ticket.status}</td>
            <td>
                <button onclick="deleteTicket(${index})">
                    Delete
                </button>
            </td>
        </tr>
        `;
    });

    updateDashboard();
}

/* DELETE */

function deleteTicket(index) {

    if (!confirm("Delete this ticket?")) {
        return;
    }

    tickets.splice(index, 1);

    localStorage.setItem(
        "tickets",
        JSON.stringify(tickets)
    );

    renderTickets();
}

/* SEARCH ALL FIELDS */

function searchTicket() {

    const keyword =
        document
            .getElementById("searchBox")
            .value
            .toLowerCase()
            .trim();

    const filtered =
        tickets.filter(ticket =>

            Object.values(ticket)
                .join(" ")
                .toLowerCase()
                .includes(keyword)

        );

    renderTickets(filtered);
}

/* FILTER */

function filterTickets(type) {

    if (type === "ALL") {

        renderTickets();
        return;
    }

    if (type === "Breached") {

        const breachedTickets =
            tickets.filter(
                ticket =>
                    ticket.slaStatus === "Breached"
            );

        renderTickets(breachedTickets);
        return;
    }

    const filtered =
        tickets.filter(
            ticket =>
                ticket.status === type
        );

    renderTickets(filtered);
}

/* DASHBOARD */

function updateDashboard() {

    const total =
        tickets.length;

    const resolved =
        tickets.filter(
            t => t.status === "Resolved"
        ).length;

    const open =
        tickets.filter(
            t => t.status === "Open"
        ).length;

    const breached =
        tickets.filter(
            t => t.slaStatus === "Breached"
        ).length;

    const compliance =
        total === 0
            ? 100
            : Math.round(
                ((total - breached) / total) * 100
            );

    document.getElementById(
        "totalTickets"
    ).innerText = total;

    document.getElementById(
        "resolvedTickets"
    ).innerText = resolved;

    document.getElementById(
        "openTickets"
    ).innerText = open;

    document.getElementById(
        "slaBreached"
    ).innerText = breached;

    document.getElementById(
        "compliance"
    ).innerText =
        compliance + "%";
}

/* EXPORT */

function exportExcel() {

    if (tickets.length === 0) {

        alert("No tickets available.");
        return;
    }

    let csv =
        "Incident,User,Location,Created Date,Resolved Date,Priority,Ticket Age,SLA Days,SLA Status,Status\n";

    tickets.forEach(ticket => {

        csv +=
            `"${ticket.incidentNo}","${ticket.userName}","${ticket.location}","${ticket.createdDate}","${ticket.resolvedDate}","${ticket.priority}","${ticket.age}","${ticket.slaDays}","${ticket.slaStatus}","${ticket.status}"\n`;

    });

    const blob =
        new Blob(
            [csv],
            {
                type: "text/csv;charset=utf-8;"
            }
        );

    const link =
        document.createElement("a");

    const url =
        URL.createObjectURL(blob);

    link.href = url;

    link.download =
        "Ticket_Report.csv";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);
}

/* DARK MODE */

function initializeDarkMode() {

    const toggle =
        document.getElementById(
            "darkModeToggle"
        );

    if (!toggle) return;

    const savedTheme =
        localStorage.getItem("theme");

    if (savedTheme === "dark") {

        document.body.classList.add(
            "dark-mode"
        );

        toggle.checked = true;
    }

    toggle.addEventListener(
        "change",
        function () {

            if (this.checked) {

                document.body.classList.add(
                    "dark-mode"
                );

                localStorage.setItem(
                    "theme",
                    "dark"
                );

            } else {

                document.body.classList.remove(
                    "dark-mode"
                );

                localStorage.setItem(
                    "theme",
                    "light"
                );
            }
        }
    );
}
