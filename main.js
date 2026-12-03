const STORAGE_KEY = "pdao-client-records";
const SESSION_KEY = "pdao-session";
const DEMO_USER = { username: "admin", password: "pdao2026", name: "Office Admin" };

const PRESET_DEPARTMENTS = [
    "Administrative Services",
    "Social Welfare",
    "Health Services",
    "Education Support",
    "Livelihood",
    "Records and Documentation",
    "Frontline Services"
];

const seedRecords = [
    {
        id: "PDAO-0001",
        name: "Maria Santos",
        sex: "Female",
        birthDate: "1994-04-12",
        contact: "0917 555 0101",
        pwdId: "PWD-2018-1044",
        address: "Barangay 4, City Proper",
        disability: "Physical",
        position: "Records clerk",
        site: "City Hall",
        department: "Records and Documentation",
        startDate: "2026-01-06",
        endDate: "2026-12-18",
        notes: "Morning shift. Needs ground-floor workstation."
    },
    {
        id: "PDAO-0002",
        name: "Juan Dela Cruz",
        sex: "Male",
        birthDate: "1988-11-02",
        contact: "0918 555 0144",
        pwdId: "PWD-2015-0881",
        address: "Barangay San Roque",
        disability: "Visual",
        position: "Front desk assistant",
        site: "PDAO Office",
        department: "Frontline Services",
        startDate: "2026-03-02",
        endDate: "",
        notes: "Screen reader already installed on the assigned desk."
    },
    {
        id: "PDAO-0003",
        name: "Ana Reyes",
        sex: "Female",
        birthDate: "1999-07-21",
        contact: "0920 555 0190",
        pwdId: "PWD-2021-2210",
        address: "Barangay Maligaya",
        disability: "Hearing",
        position: "Encoder",
        site: "Public Market",
        department: "Livelihood",
        startDate: "2025-09-01",
        endDate: "2026-02-28",
        notes: "Assignment closed after the market stall program ended."
    },
    {
        id: "PDAO-0004",
        name: "Carlo Mendoza",
        sex: "Male",
        birthDate: "2001-01-30",
        contact: "0919 555 0177",
        pwdId: "PWD-2022-3308",
        address: "Barangay Uno",
        disability: "Learning",
        position: "Classroom aide",
        site: "Public School",
        department: "Education Support",
        startDate: "2026-06-15",
        endDate: "2027-03-31",
        notes: "Paired with the grade 4 adviser."
    }
];

const els = {
    loginScreen: document.getElementById("loginScreen"),
    appScreen: document.getElementById("appScreen"),
    loginForm: document.getElementById("loginForm"),
    loginError: document.getElementById("loginError"),
    signedInName: document.getElementById("signedInName"),
    logoutBtn: document.getElementById("logoutBtn"),
    recordBody: document.getElementById("recordBody"),
    emptyState: document.getElementById("emptyState"),
    statTotal: document.getElementById("statTotal"),
    statActive: document.getElementById("statActive"),
    statEnded: document.getElementById("statEnded"),
    statShowing: document.getElementById("statShowing"),
    filterSearch: document.getElementById("filterSearch"),
    filterDepartment: document.getElementById("filterDepartment"),
    filterStatus: document.getElementById("filterStatus"),
    filterFrom: document.getElementById("filterFrom"),
    filterTo: document.getElementById("filterTo"),
    clearFilters: document.getElementById("clearFilters"),
    openRegister: document.getElementById("openRegister"),
    navRecords: document.getElementById("navRecords"),
    navRegister: document.getElementById("navRegister"),
    formDialog: document.getElementById("formDialog"),
    recordForm: document.getElementById("recordForm"),
    formTitle: document.getElementById("formTitle"),
    formEyebrow: document.getElementById("formEyebrow"),
    formError: document.getElementById("formError"),
    closeForm: document.getElementById("closeForm"),
    cancelForm: document.getElementById("cancelForm"),
    detailDialog: document.getElementById("detailDialog"),
    detailRef: document.getElementById("detailRef"),
    detailName: document.getElementById("detailName"),
    detailList: document.getElementById("detailList"),
    detailNotes: document.getElementById("detailNotes"),
    closeDetail: document.getElementById("closeDetail"),
    editRecord: document.getElementById("editRecord"),
    deleteRecord: document.getElementById("deleteRecord"),
    confirmDialog: document.getElementById("confirmDialog"),
    confirmText: document.getElementById("confirmText"),
    cancelDelete: document.getElementById("cancelDelete"),
    confirmDelete: document.getElementById("confirmDelete"),
    toast: document.getElementById("toast")
};

let records = loadRecords();
let editingId = null;
let viewingId = null;
let toastTimer = null;

function loadRecords() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(seedRecords));
            return seedRecords.map((record) => ({ ...record }));
        }
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveRecords() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function statusOf(record) {
    const today = new Date().toISOString().slice(0, 10);
    if (record.endDate && record.endDate < today) return "Ended";
    if (record.startDate && record.startDate > today) return "Scheduled";
    return "Active";
}

function formatDate(value) {
    if (!value) return "—";
    const [year, month, day] = value.split("-");
    if (!year || !month || !day) return value;
    return `${month}/${day}/${year}`;
}

function nextId() {
    const numbers = records.map((record) => {
        const match = String(record.id).match(/(\d+)$/);
        return match ? Number(match[1]) : 0;
    });
    const next = Math.max(0, ...numbers) + 1;
    return `PDAO-${String(next).padStart(4, "0")}`;
}

function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        els.toast.hidden = true;
    }, 2400);
}

function showError(node, message) {
    node.textContent = message;
    node.hidden = !message;
}

function openApp() {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    if (!session) return;
    els.signedInName.textContent = session.name;
    els.loginScreen.hidden = true;
    els.appScreen.hidden = false;
    render();
}

function filteredRecords() {
    const query = els.filterSearch.value.trim().toLowerCase();
    const department = els.filterDepartment.value;
    const status = els.filterStatus.value;
    const from = els.filterFrom.value;
    const to = els.filterTo.value;

    return records
        .filter((record) => {
            const haystack = [record.name, record.site, record.department, record.pwdId, record.position, record.id]
                .join(" ")
                .toLowerCase();
            if (query && !haystack.includes(query)) return false;
            if (department && record.department !== department) return false;
            if (status && statusOf(record) !== status) return false;
            if (from && record.startDate < from) return false;
            if (to && record.startDate > to) return false;
            return true;
        })
        .sort((a, b) => b.startDate.localeCompare(a.startDate) || a.name.localeCompare(b.name));
}

function fillDepartments() {
    const current = els.filterDepartment.value;
    const names = new Set(PRESET_DEPARTMENTS);
    records.forEach((record) => {
        if (record.department) names.add(record.department);
    });
    els.filterDepartment.innerHTML = `<option value="">All departments</option>`;
    [...names].sort().forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        els.filterDepartment.appendChild(option);
    });
    els.filterDepartment.value = [...names].includes(current) ? current : "";
}

function render() {
    fillDepartments();
    const visible = filteredRecords();
    const active = records.filter((record) => statusOf(record) === "Active").length;
    const ended = records.filter((record) => statusOf(record) === "Ended").length;
    els.statTotal.textContent = String(records.length);
    els.statActive.textContent = String(active);
    els.statEnded.textContent = String(ended);
    els.statShowing.textContent = String(visible.length);

    els.recordBody.innerHTML = "";
    visible.forEach((record) => {
        const status = statusOf(record);
        const row = document.createElement("tr");
        row.tabIndex = 0;
        row.dataset.id = record.id;
        row.innerHTML = `
            <td class="name-cell"><button type="button" class="name-btn"></button><span></span></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td><span class="badge"></span></td>
        `;
        const nameBtn = row.querySelector(".name-btn");
        nameBtn.textContent = record.name;
        nameBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            openDetail(record.id);
        });
        row.querySelector("span").textContent = record.id;
        row.children[1].textContent = record.site;
        row.children[2].textContent = record.department;
        row.children[3].textContent = formatDate(record.startDate);
        row.children[4].textContent = formatDate(record.endDate);
        const badge = row.querySelector(".badge");
        badge.textContent = status;
        badge.classList.add(status === "Active" ? "badge-active" : status === "Ended" ? "badge-ended" : "badge-scheduled");
        row.addEventListener("click", () => openDetail(record.id));
        row.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openDetail(record.id);
            }
        });
        els.recordBody.appendChild(row);
    });
    els.emptyState.hidden = visible.length > 0;
}

function readForm() {
    const data = new FormData(els.recordForm);
    return {
        name: String(data.get("name") || "").trim(),
        sex: String(data.get("sex") || "").trim(),
        birthDate: String(data.get("birthDate") || ""),
        contact: String(data.get("contact") || "").trim(),
        pwdId: String(data.get("pwdId") || "").trim(),
        address: String(data.get("address") || "").trim(),
        disability: String(data.get("disability") || "").trim(),
        position: String(data.get("position") || "").trim(),
        site: String(data.get("site") || "").trim(),
        department: String(data.get("department") || "").trim(),
        startDate: String(data.get("startDate") || ""),
        endDate: String(data.get("endDate") || ""),
        notes: String(data.get("notes") || "").trim()
    };
}

function validate(record) {
    if (!record.name) return "Enter the client name.";
    if (!record.site) return "Enter where the client is deployed.";
    if (!record.department) return "Enter the department.";
    if (!record.startDate) return "Enter the date of deployment.";
    if (record.endDate && record.endDate < record.startDate) {
        return "End of deployment cannot be earlier than the start date.";
    }
    return "";
}

function openForm(record) {
    editingId = record ? record.id : null;
    els.recordForm.reset();
    showError(els.formError, "");
    els.formEyebrow.textContent = record ? record.id : "New record";
    els.formTitle.textContent = record ? "Edit record" : "Register client";
    if (record) {
        Object.entries({
            name: record.name,
            sex: record.sex,
            birthDate: record.birthDate,
            contact: record.contact,
            pwdId: record.pwdId,
            address: record.address,
            disability: record.disability,
            position: record.position,
            site: record.site,
            department: record.department,
            startDate: record.startDate,
            endDate: record.endDate,
            notes: record.notes
        }).forEach(([key, value]) => {
            const field = els.recordForm.elements[key];
            if (field) field.value = value || "";
        });
    }
    els.formDialog.showModal();
    document.getElementById("fieldName").focus();
}

function detailRow(label, value) {
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = value || "—";
    els.detailList.append(dt, dd);
}

function openDetail(id) {
    const record = records.find((item) => item.id === id);
    if (!record) return;
    viewingId = id;
    els.detailRef.textContent = record.id;
    els.detailName.textContent = record.name;
    els.detailList.innerHTML = "";
    detailRow("Status", statusOf(record));
    detailRow("Where deployed", record.site);
    detailRow("Department", record.department);
    detailRow("Position", record.position);
    detailRow("Date of deployment", formatDate(record.startDate));
    detailRow("End of deployment", formatDate(record.endDate));
    detailRow("PWD ID", record.pwdId);
    detailRow("Disability type", record.disability);
    detailRow("Sex", record.sex);
    detailRow("Date of birth", formatDate(record.birthDate));
    detailRow("Contact", record.contact);
    detailRow("Address", record.address);
    if (record.notes) {
        els.detailNotes.hidden = false;
        els.detailNotes.textContent = record.notes;
    } else {
        els.detailNotes.hidden = true;
        els.detailNotes.textContent = "";
    }
    els.detailDialog.showModal();
}

els.loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    if (username === DEMO_USER.username && password === DEMO_USER.password) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ name: DEMO_USER.name, username }));
        showError(els.loginError, "");
        openApp();
        return;
    }
    showError(els.loginError, "Username or password is incorrect.");
});

els.logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    els.appScreen.hidden = true;
    els.loginScreen.hidden = false;
    els.loginForm.reset();
});

[els.filterSearch, els.filterDepartment, els.filterStatus, els.filterFrom, els.filterTo].forEach((node) => {
    node.addEventListener("input", render);
});

els.clearFilters.addEventListener("click", () => {
    els.filterSearch.value = "";
    els.filterDepartment.value = "";
    els.filterStatus.value = "";
    els.filterFrom.value = "";
    els.filterTo.value = "";
    render();
});

els.openRegister.addEventListener("click", () => openForm(null));
els.navRegister.addEventListener("click", () => {
    els.navRecords.classList.remove("is-active");
    els.navRegister.classList.add("is-active");
    openForm(null);
});
els.navRecords.addEventListener("click", () => {
    els.navRegister.classList.remove("is-active");
    els.navRecords.classList.add("is-active");
    document.getElementById("main").scrollIntoView({ behavior: "smooth" });
});

els.closeForm.addEventListener("click", () => els.formDialog.close());
els.cancelForm.addEventListener("click", () => els.formDialog.close());
els.formDialog.addEventListener("close", () => {
    els.navRegister.classList.remove("is-active");
    els.navRecords.classList.add("is-active");
});

els.recordForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const draft = readForm();
    const error = validate(draft);
    if (error) {
        showError(els.formError, error);
        return;
    }
    if (editingId) {
        records = records.map((record) => (record.id === editingId ? { ...record, ...draft } : record));
        showToast("Record updated.");
    } else {
        records.push({ id: nextId(), ...draft });
        showToast("Client registered.");
    }
    saveRecords();
    els.formDialog.close();
    render();
});

els.closeDetail.addEventListener("click", () => els.detailDialog.close());

els.editRecord.addEventListener("click", () => {
    const record = records.find((item) => item.id === viewingId);
    els.detailDialog.close();
    if (record) openForm(record);
});

els.deleteRecord.addEventListener("click", () => {
    const record = records.find((item) => item.id === viewingId);
    if (!record) return;
    els.confirmText.textContent = `${record.name} (${record.id}) will be removed from the written records.`;
    els.confirmDialog.showModal();
});

els.cancelDelete.addEventListener("click", () => els.confirmDialog.close());

els.confirmDelete.addEventListener("click", () => {
    records = records.filter((record) => record.id !== viewingId);
    saveRecords();
    els.confirmDialog.close();
    els.detailDialog.close();
    viewingId = null;
    render();
    showToast("Record removed.");
});

openApp();
