console.log("✅ script.js is loaded and working");

function toggleDashboard() {
    const dash = document.getElementById("dashboard");
    dash.classList.toggle("open");

    const taskBox = document.getElementById("taskBox");
    const pinned = document.getElementById("pinnedTaskContainer");

    if (dash.classList.contains("open")) {
        // Dashboard open → hide front page stuff
        taskBox.style.display = "none";
        pinned.style.display = "none";
    } else {
        // Dashboard closed → show front page stuff
        taskBox.style.display = "block";
        pinned.style.display = "flex"; // flex so tasks line up
    }
}

// Load from localStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let categories = JSON.parse(localStorage.getItem("categories")) || [];
let pinMode = false;

// Save data
function saveData() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("categories", JSON.stringify(categories));
}

// === Render Tasks (dashboard + pinned row) ===
function renderTasks() {
    const tasksSection = document.getElementById("tasksSection");
    const pinnedContainer = document.getElementById("pinnedTaskContainer");

    tasksSection.innerHTML = "<h2>Tasks</h2>";
    pinnedContainer.innerHTML = "";

    tasks.forEach((task, index) => {
        function createTaskElement() {
            const taskWrapper = document.createElement("div");
            taskWrapper.classList.add("task-item");

            const taskContent = document.createElement("p");
            taskContent.innerHTML = task.text;

            const btnContainer = document.createElement("div");
            btnContainer.classList.add("task-buttons");

            // Pin button
            const pinBtn = document.createElement("button");
            pinBtn.textContent = task.pinned
                ? `${task.category ? task.category + " " : ""}📍 Pinned`
                : "📌 Pin";
            pinBtn.classList.add("pin-btn");
            pinBtn.addEventListener("click", function () {
                tasks[index].pinned = !tasks[index].pinned;
                saveData();
                renderAll();
            });

            // Delete button
            const delBtn = document.createElement("button");
            delBtn.textContent = "🗑 Delete";
            delBtn.classList.add("del-btn");
            delBtn.addEventListener("click", function () {
                tasks.splice(index, 1); // remove task
                saveData();
                renderAll();
            });

            btnContainer.appendChild(pinBtn);
            btnContainer.appendChild(delBtn);

            taskWrapper.appendChild(taskContent);
            taskWrapper.appendChild(btnContainer);

            return taskWrapper;
        }

        // Dashboard
        tasksSection.appendChild(createTaskElement());

        // Pinned row
        if (task.pinned) {
            pinnedContainer.appendChild(createTaskElement());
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

        const title = document.createElement("h3");
        title.textContent = cat;
        catBox.appendChild(title);

        // Tasks inside this category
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

// === Pin toggle in task box ===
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

// === Enter key shortcut ===
document.getElementById("taskInput").addEventListener("keypress", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {  
        e.preventDefault();
        document.getElementById("addTaskBtn").click();
    }
});

// === More Options toggle ===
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

// === Load everything on startup ===
renderAll();
