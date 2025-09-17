console.log("✅ script.js is loaded and working");

// === LocalStorage Data ===
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let categories = JSON.parse(localStorage.getItem("categories")) || [];
let pinMode = false;

// === Save Data ===
function saveData() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("categories", JSON.stringify(categories));
}

// === Toggle Dashboard ===
function toggleDashboard() {
    const dash = document.getElementById("dashboard");
    dash.classList.toggle("open");

    const taskBox = document.getElementById("taskBox");
    const pinned = document.getElementById("pinnedTaskContainer");

    if (dash.classList.contains("open")) {
        taskBox.style.display = "none";
        pinned.style.display = "none";
    } else {
        taskBox.style.display = "block";
        pinned.style.display = "flex";
    }
}

// === Create Task Element (Unified with More dropdown) ===
function createTaskElement(task, index) {
    const taskWrapper = document.createElement("div");
    taskWrapper.classList.add("task-item");

    // === Category label (if exists) ===
    if (task.category) {
        const catLabel = document.createElement("div");
        catLabel.classList.add("task-category-label");
        catLabel.textContent = "📂 " + task.category;
        taskWrapper.appendChild(catLabel);
    }

    const taskContent = document.createElement("p");
    taskContent.innerHTML = task.text;
    taskWrapper.appendChild(taskContent);

    // More button
    const moreBtn = document.createElement("button");
    moreBtn.className = "more-btn";
    moreBtn.textContent = "⚙️ More";
    taskWrapper.appendChild(moreBtn);

    // Dropdown menu
    const menu = document.createElement("div");
    menu.className = "more-menu";

    // Pin / Unpin button
    const pinBtn = document.createElement("button");
    pinBtn.textContent = task.pinned ? "📌 Unpin" : "📌 Pin";
    pinBtn.onclick = () => {
        tasks[index].pinned = !tasks[index].pinned;
        saveData();
        renderAll();
    };
    menu.appendChild(pinBtn);

    // Delete button
    const delBtn = document.createElement("button");
    delBtn.textContent = "🗑️ Delete";
    delBtn.onclick = () => {
        tasks.splice(index, 1);
        saveData();
        renderAll();
    };
    menu.appendChild(delBtn);

    taskWrapper.appendChild(menu);

    // Toggle dropdown
    moreBtn.onclick = (e) => {
        e.stopPropagation();
        const isVisible = menu.style.display === "flex";
        document.querySelectorAll(".more-menu").forEach(m => m.style.display = "none");
        menu.style.display = isVisible ? "none" : "flex";
    };

    // Close when clicking outside
    document.addEventListener("click", () => {
        menu.style.display = "none";
    });

    return taskWrapper;
}

// === Render Tasks (Uncategorized + Pinned) ===
function renderTasks() {
    const tasksSection = document.getElementById("tasksSection");
    const pinnedContainer = document.getElementById("pinnedTaskContainer");

    // Tasks heading + container
    tasksSection.innerHTML = "<h2>Tasks</h2><div class='task-list'></div>";
    const taskList = tasksSection.querySelector(".task-list");

    pinnedContainer.innerHTML = "";

    tasks.forEach((task, index) => {
        // Uncategorized tasks only
        if (!task.category) {
            const element = createTaskElement(task, index);
            taskList.appendChild(element);
        }

        // Pinned tasks (front page)
        if (task.pinned) {
            const pinnedElement = createTaskElement(task, index);
            pinnedContainer.appendChild(pinnedElement);
        }
    });
}

// === Render Categories in Dashboard ===
function renderCategories() {
    const container = document.getElementById("categoriesContainer");
    container.innerHTML = "";

    categories.forEach(cat => {
        const catBox = document.createElement("div");
        catBox.classList.add("category-box");

        // Header
        const header = document.createElement("div");
        header.classList.add("category-header");
        header.innerHTML = `<span>${cat}</span><span>▾</span>`;

        // Tasks inside this category
        const taskContainer = document.createElement("div");
        taskContainer.classList.add("category-tasks");

        tasks
            .filter(t => t.category === cat)
            .forEach((t) => {
                const realIndex = tasks.indexOf(t);
                const taskEl = createTaskElement(t, realIndex);
                taskContainer.appendChild(taskEl);
            });

        // Toggle expand/collapse
        header.addEventListener("click", () => {
            catBox.classList.toggle("open");
            header.querySelector("span:last-child").textContent =
                catBox.classList.contains("open") ? "▴" : "▾";
        });

        catBox.appendChild(header);
        catBox.appendChild(taskContainer);
        container.appendChild(catBox);
    });
}

// === Render Category Dropdown in Floating Box ===
function renderCategoryDropdown() {
    const display = document.getElementById("categorySelectDisplay");
    const optionsContainer = document.getElementById("categoryOptions");

    if (!display || !optionsContainer) return;

    // Clear options
    optionsContainer.innerHTML = "";

    // Default option
    const defaultOpt = document.createElement("div");
    defaultOpt.textContent = "📂 No Category";
    defaultOpt.onclick = () => {
        display.textContent = "📂 No Category ▾";
        display.dataset.value = "";
        optionsContainer.classList.add("hidden");
    };
    optionsContainer.appendChild(defaultOpt);

    // Category options
    categories.forEach(cat => {
        const opt = document.createElement("div");
        opt.textContent = "📂 " + cat;
        opt.onclick = () => {
            display.textContent = "📂 " + cat + " ▾";
            display.dataset.value = cat;
            optionsContainer.classList.add("hidden");
        };
        optionsContainer.appendChild(opt);
    });

    // Toggle dropdown
    display.onclick = () => {
        optionsContainer.classList.toggle("hidden");
    };

    // Close on outside click
    document.addEventListener("click", (e) => {
        if (!display.contains(e.target) && !optionsContainer.contains(e.target)) {
            optionsContainer.classList.add("hidden");
        }
    });
}

// === Combined Render ===
function renderAll() {
    renderTasks();
    renderCategories();
    renderCategoryDropdown();
}

// === Category Modal ===
document.getElementById("createCategoryBtn").addEventListener("click", function () {
    document.getElementById("categoryModal").classList.remove("hidden");
});

// Save category
document.getElementById("saveCategoryBtn").addEventListener("click", function () {
    const name = document.getElementById("newCategoryName").value.trim();
    if (name && !categories.includes(name)) {
        categories.push(name);
        saveData();
        renderAll();
        document.getElementById("newCategoryName").value = "";
        document.getElementById("categoryModal").classList.add("hidden");
    } else if (categories.includes(name)) {
        alert("Category already exists!");
    }
});

// Cancel modal
document.getElementById("cancelCategoryBtn").addEventListener("click", function () {
    document.getElementById("categoryModal").classList.add("hidden");
    document.getElementById("newCategoryName").value = "";
});

// === Pin Toggle in Task Box ===
document.getElementById("pinToggleBtn").addEventListener("click", function () {
    pinMode = !pinMode;
    this.textContent = pinMode ? "📍 Pinned" : "📌 Pin";
    this.style.background = pinMode ? "#9b59b6" : "#eee";
});

// === Add Task ===
document.getElementById("addTaskBtn").addEventListener("click", function () {
    const taskText = document.getElementById("taskInput").value.trim();
    const category = document.getElementById("categorySelectDisplay")
        ? document.getElementById("categorySelectDisplay").dataset.value || ""
        : "";

    if (taskText !== "") {
        tasks.push({ text: taskText, pinned: pinMode, category });
        saveData();
        renderAll();
        document.getElementById("taskInput").value = "";
    } else {
        alert("Please write something before adding!");
    }
});

// === Enter Key Shortcut ===
document.getElementById("taskInput").addEventListener("keypress", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        document.getElementById("addTaskBtn").click();
    }
});

// === More Options toggle in Task Box ===
document.getElementById("moreBtn").addEventListener("click", function () {
    const panel = document.getElementById("moreOptions");
    if (panel.style.display === "block") {
        panel.style.display = "none";
        this.textContent = "More ▾";
    } else {
        panel.style.display = "block";
        this.textContent = "Less ▴";
    }
});

// === Attachments ===
document.getElementById("fileInput").addEventListener("change", function () {
    if (this.files.length > 0) {
        const fileName = this.files[0].name;
        const category = document.getElementById("categorySelectDisplay")
            ? document.getElementById("categorySelectDisplay").dataset.value || ""
            : "";

        tasks.push({ text: `📎 <b>Attachment:</b> ${fileName}`, pinned: pinMode, category });
        saveData();
        renderAll();
    }
});

// === Formatting ===
function formatText(command) {
    const textarea = document.getElementById("taskInput");
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    if (start !== end) {
        let text = textarea.value;
        let selected = text.substring(start, end);

        if (command === "bold") {
            textarea.value = text.substring(0, start) + "<b>" + selected + "</b>" + text.substring(end);
        }
        if (command === "italic") {
            textarea.value = text.substring(0, start) + "<i>" + selected + "</i>" + text.substring(end);
        }
    } else {
        alert("Select some text first!");
    }
}

// === Links ===
document.getElementById("linkBtn").addEventListener("click", function () {
    const url = prompt("Enter a link:");
    if (url) {
        const linkHTML = `<a href="${url}" target="_blank">${url}</a>`;
        document.getElementById("taskInput").value += "\n" + linkHTML;
    }
});

// === Scan (simulated) ===
document.getElementById("scanBtn").addEventListener("click", function () {
    alert("📷 Simulated scan: Please upload a file as scanned document.");
    document.getElementById("fileInput").click();
});

// === Initial Render ===
renderAll();

// === Dark Mode Toggle ===
document.getElementById("darkModeToggle").addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        this.textContent = "☀️ Light Mode";
        localStorage.setItem("darkMode", "enabled");
    } else {
        this.textContent = "🌙 Dark Mode";
        localStorage.setItem("darkMode", "disabled");
    }
});

// === Load Dark Mode from LocalStorage ===
window.addEventListener("load", () => {
    if (localStorage.getItem("darkMode") === "enabled") {
        document.body.classList.add("dark-mode");
        document.getElementById("darkModeToggle").textContent = "☀️ Light Mode";
    }
});

// === Live Search Filter ===
document.getElementById("searchInput").addEventListener("input", function () {
    const query = this.value.toLowerCase();
    const taskItems = document.querySelectorAll(".task-item");

    taskItems.forEach(task => {
        const text = task.innerText.toLowerCase();
        task.style.display = text.includes(query) ? "block" : "none";
    });
});
