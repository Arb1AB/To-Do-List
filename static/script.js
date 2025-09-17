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

// === Create Task Element (Unified) ===
function createTaskElement(task, index) {
    const taskWrapper = document.createElement("div");
    taskWrapper.classList.add("task-item");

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

// === Render Tasks ===
// === Render Tasks ===
function renderTasks() {
    const tasksSection = document.getElementById("tasksSection");
    const pinnedContainer = document.getElementById("pinnedTaskContainer");

    // Tasks heading + container
    tasksSection.innerHTML = "<h2>Tasks</h2><div class='task-list'></div>";
    const taskList = tasksSection.querySelector(".task-list");

    pinnedContainer.innerHTML = "";

    tasks.forEach((task, index) => {
        const element = createTaskElement(task, index);
        taskList.appendChild(element);

        if (task.pinned) {
            const pinnedElement = createTaskElement(task, index);
            pinnedContainer.appendChild(pinnedElement);
        }
    });
}

// === Render Categories ===
function renderCategories() {
    const container = document.getElementById("categoriesContainer");
    container.innerHTML = "";

    categories.forEach(cat => {
        const catBox = document.createElement("div");
        catBox.classList.add("category-box");

        const title = document.createElement("h3");
        title.textContent = cat;
        catBox.appendChild(title);

        tasks.filter(t => t.category === cat).forEach(t => {
            const taskItem = document.createElement("p");
            taskItem.innerHTML = t.text;
            catBox.appendChild(taskItem);
        });

        container.appendChild(catBox);
    });
}

// === Render Category Dropdown in Floating Box ===
function renderCategoryDropdown() {
    const select = document.getElementById("categorySelect");
    if (!select) return;
    select.innerHTML = '<option value="">No Category</option>';

    categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        select.appendChild(option);
    });
}

// === Combined Render ===
function renderAll() {
    renderTasks();
    renderCategories();
    renderCategoryDropdown();
}

// === Create Category ===
document.getElementById("createCategoryBtn").addEventListener("click", function () {
    const name = prompt("Enter category name:");
    if (name && !categories.includes(name)) {
        categories.push(name);
        saveData();
        renderAll();
    } else if (categories.includes(name)) {
        alert("Category already exists!");
    }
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
    const category = document.getElementById("categorySelect")
        ? document.getElementById("categorySelect").value
        : null;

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
        const category = document.getElementById("categorySelect")
            ? document.getElementById("categorySelect").value
            : null;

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
