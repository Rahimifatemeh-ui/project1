const days = ["شنبه","یک شنبه", "دوشنبه","سه شنبه", "چهارشنبه", "پنچشنبه", "جمعه"];

let habits = JSON.parse(localStorage.getItem("habits")) || [];

const form = document.getElementById("habit-form");
const input = document.getElementById("habit-input");
const list = document.getElementById("habit-list");

function saveHabits() {
    localStorage.setItem("habits", JSON.stringify(habits));
}

function getToday() {
    return (new Date().getDay() + 1) % 7;
}

function completion(checks) {
    let count = 0;

    for (let i = 0; i < 7; i++) {
        if (checks[i]) {
            count++;
        }
    }

    return Math.round(count / 7 * 100);
}

function getBestStreak() {
    let best = 0;

    for (let i = 0; i < habits.length; i++) {
        let count = 0;

        for (let j = 0; j < 7; j++) {
            if (habits[i].checks[j]) {
                count++;

                if (count > best) {
                    best = count;
                }
            } else {
                count = 0;
            }
        }
    }

    return best;
}

function updateStats() {
    let total = habits.length * 7;
    let done = 0;
    let todayCount = 0;

    for (let i = 0; i < habits.length; i++) {
        for (let j = 0; j < 7; j++) {
            if (habits[i].checks[j]) {
                done++;
            }
        }

        if (habits[i].checks[getToday()]) {
            todayCount++;
        }
    }

    let percent = 0;

    if (total > 0) {
        percent = Math.round(done / total * 100);
    }

    document.getElementById("overall-percent").textContent =
        percent + "٪";

    document.getElementById("overall-detail").textContent =
        done + " از " + total + " روز انجام‌شده";

    document.getElementById("overall-progress-fill").style.width =
        percent + "%";

    document.getElementById("best-streak").textContent =
        getBestStreak();

    document.getElementById("today-count").textContent =
        todayCount + " / " + habits.length;

    let today = new Date();
    let saturday = new Date(today);
    saturday.setDate(today.getDate() - getToday());

    let friday = new Date(saturday);
    friday.setDate(saturday.getDate() + 6);

    document.getElementById("week-range").textContent =
        saturday.toLocaleDateString("fa-IR") +
        " تا " +
        friday.toLocaleDateString("fa-IR");
}

function render() {
    list.innerHTML = "";

    let today = getToday();

    for (let i = 0; i < habits.length; i++) {
        let habit = habits[i];

        let row = document.createElement("article");
        row.className = "habit-row";

        let heading = document.createElement("div");
        heading.className = "habit-heading";

        let info = document.createElement("div");

        let title = document.createElement("h2");
        title.className = "habit-title";
        title.textContent = habit.title;

        let done = 0;

        for (let j = 0; j < 7; j++) {
            if (habit.checks[j]) {
                done++;
            }
        }

        let meta = document.createElement("p");
        meta.className = "habit-meta";
        meta.textContent = done + " از ۷ روز این هفته";

        info.append(title, meta);

        let actions = document.createElement("div");
        actions.className = "habit-actions";

        let percent = document.createElement("span");
        percent.className = "habit-percent";
        percent.textContent = completion(habit.checks) + "٪";

        let deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "حذف";

        deleteButton.addEventListener("click", function() {
            habits.splice(i, 1);
            saveHabits();
            render();
        });

        actions.append(percent, deleteButton);
        heading.append(info, actions);

        let daysGrid = document.createElement("div");
        daysGrid.className = "days-grid";

        for (let j = 0; j < 7; j++) {
            let cell = document.createElement("div");
            cell.className = "day-cell";
            let label = document.createElement("span");
            label.className = "day-label";
            label.textContent = days[j];

            if (j === today) {
                label.classList.add("today");
            }

            let button = document.createElement("button");
            button.className = "day-stamp";

            if (habit.checks[j]) {
                button.classList.add("done");
            }

            if (j === today) {
                button.classList.add("today-stamp");
            }

            button.addEventListener("click", function() {
                habit.checks[j] = !habit.checks[j];
                saveHabits();
                render();
            });

            cell.append(label, button);
            daysGrid.appendChild(cell);
        }

        row.append(heading, daysGrid);
        list.appendChild(row);
    }

    if (habits.length === 0) {
        document.getElementById("empty-state").hidden = false;
    } else {
        document.getElementById("empty-state").hidden = true;
    }

    updateStats();
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    let title = input.value.trim();

    if (title === "") {
        document.getElementById("form-message").textContent =
            "لطفاً نام عادت را وارد کن.";
        return;
    }

    let newHabit = {
        id: Date.now(),
        title: title,
        checks: [false, false, false, false, false, false, false]
    };

    habits.push(newHabit);

    input.value = "";

    document.getElementById("form-message").textContent = "";

    saveHabits();
    render();
});

document.getElementById("reset-button").addEventListener("click", function() {
    if (habits.length === 0) {
        return;
    }

    let answer = confirm("آیا می‌خواهی روزهای هفته پاک شوند؟");

    if (answer) {
        for (let i = 0; i < habits.length; i++) {
            habits[i].checks = [
                false, false, false, false, false, false, false
            ];
        }

        saveHabits();
        render();
    }
});

render();