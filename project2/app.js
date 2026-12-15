// ================== Data ==================
const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "English", "Computer Science"];
const PASS_MARK = 40;
const MAX_MARK = 100;
const STORAGE_KEY = "studentRecords";

let students = loadStudents();
let profile = null;        // profile entered in step 1
let editingRoll = null;    // set when editing an existing student
let currentStudent = null; // student shown in step 3

// ================== DOM elements ==================
const profileForm = document.getElementById("profileForm");
const marksForm = document.getElementById("marksForm");
const marksContainer = document.getElementById("marksContainer");
const profileMsg = document.getElementById("profileMsg");
const marksMsg = document.getElementById("marksMsg");
const studentLabel = document.getElementById("studentLabel");
const resultBox = document.getElementById("resultBox");
const cardsBox = document.getElementById("cards");
const summaryBox = document.getElementById("summary");
const searchBox = document.getElementById("searchBox");
const filterBy = document.getElementById("filterBy");
const sortBy = document.getElementById("sortBy");

let markInputs = [];
let markFills = [];

// ================== Helpers ==================
function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function loadStudents() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function saveStudents() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch (e) {
        // storage not available, data stays in memory only
    }
}

function setMessage(box, text, type) {
    box.textContent = text;
    box.className = "msg " + (type || "");
}

function getGrade(percentage) {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    if (percentage >= PASS_MARK) return "E";
    return "F";
}

function calculateResult(marks) {
    let total = 0;
    for (let i = 0; i < marks.length; i++) {
        total += marks[i];
    }

    const percentage = (total / (marks.length * MAX_MARK)) * 100;
    const passed = marks.every(function (m) { return m >= PASS_MARK; });

    return {
        total: total,
        percentage: percentage,
        grade: passed ? getGrade(percentage) : "F",
        result: passed ? "Pass" : "Fail"
    };
}

function resetForms() {
    profileForm.reset();
    marksForm.reset();
    profile = null;
    editingRoll = null;
    setMessage(profileMsg, "", "");
    setMessage(marksMsg, "", "");
    updatePreview();
}

// ================== Step navigation ==================
function showStep(n) {
    for (let i = 1; i <= 3; i++) {
        document.getElementById("step" + i).classList.toggle("hidden", i !== n);

        const indicator = document.getElementById("ind" + i);
        indicator.classList.toggle("active", i === n);
        indicator.classList.toggle("done", i < n);
    }
}

// ================== Step 1: Profile ==================
profileForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const rollNo = Number(document.getElementById("rollNo").value);
    const age = Number(document.getElementById("age").value);
    const department = document.getElementById("department").value;
    const semester = Number(document.getElementById("semester").value);

    if (firstName === "" || lastName === "") {
        setMessage(profileMsg, "Name cannot be empty.", "error");
        return;
    }

    const duplicate = students.some(function (s) { return s.rollNo === rollNo; });
    if (duplicate && editingRoll !== rollNo) {
        setMessage(profileMsg, "Roll number " + rollNo + " already exists.", "error");
        return;
    }

    profile = {
        firstName: firstName,
        lastName: lastName,
        rollNo: rollNo,
        age: age,
        department: department,
        semester: semester
    };

    setMessage(profileMsg, "", "");
    studentLabel.textContent =
        firstName + " " + lastName + " | Roll " + rollNo + " | " + department + " | Semester " + semester;

    showStep(2);
    updatePreview();
    markInputs[0].focus();
});

// ================== Step 2: Marks ==================
function buildMarkInputs() {
    SUBJECTS.forEach(function (subject, i) {
        const row = el("div", "mark-row");

        const label = el("label", "", subject);
        label.htmlFor = "mark" + i;

        const input = document.createElement("input");
        input.type = "number";
        input.id = "mark" + i;
        input.min = 0;
        input.max = MAX_MARK;
        input.placeholder = "0-" + MAX_MARK;
        input.required = true;
        input.addEventListener("input", updatePreview);

        const bar = el("div", "bar");
        const fill = el("div", "fill");
        bar.appendChild(fill);

        row.appendChild(label);
        row.appendChild(input);
        row.appendChild(bar);
        marksContainer.appendChild(row);

        markInputs.push(input);
        markFills.push(fill);
    });
}

// Updates the bars and the live total / percentage / grade
function updatePreview() {
    const marks = [];
    let allFilled = true;

    markInputs.forEach(function (input, i) {
        const value = Number(input.value);
        const filled = input.value !== "";
        if (!filled) allFilled = false;

        marks.push(filled ? value : 0);

        const width = Math.min(Math.max(value, 0), MAX_MARK);
        markFills[i].style.width = width + "%";
        markFills[i].className = "fill" + (filled ? (value >= PASS_MARK ? " ok" : " bad") : "");
    });

    const result = calculateResult(marks);

    document.getElementById("pvTotal").textContent = result.total + " / " + (SUBJECTS.length * MAX_MARK);
    document.getElementById("pvPercent").textContent = result.percentage.toFixed(2) + "%";
    document.getElementById("pvGrade").textContent = allFilled ? result.grade : "-";
    document.getElementById("pvResult").textContent = allFilled ? result.result : "-";
}

document.getElementById("backBtn").addEventListener("click", function () {
    showStep(1);
});

marksForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const marks = markInputs.map(function (input) { return Number(input.value); });

    const invalid = marks.some(function (m) { return isNaN(m) || m < 0 || m > MAX_MARK; });
    if (invalid) {
        setMessage(marksMsg, "Every mark must be between 0 and " + MAX_MARK + ".", "error");
        return;
    }

    const result = calculateResult(marks);

    const student = {
        firstName: profile.firstName,
        lastName: profile.lastName,
        rollNo: profile.rollNo,
        age: profile.age,
        department: profile.department,
        semester: profile.semester,
        marks: marks,
        total: result.total,
        percentage: result.percentage,
        grade: result.grade,
        result: result.result
    };

    if (editingRoll !== null) {
        // Replace the existing record
        students = students.map(function (s) {
            return s.rollNo === editingRoll ? student : s;
        });
        editingRoll = null;
    } else {
        students.push(student);
    }

    saveStudents();
    setMessage(marksMsg, "", "");
    showResult(student);
    renderRecords();
});

// ================== Step 3: Result ==================
function showResult(student) {
    currentStudent = student;
    resultBox.innerHTML = "";

    // Header
    const head = el("div", "result-head");
    head.appendChild(el("div", "avatar", student.firstName[0].toUpperCase() + student.lastName[0].toUpperCase()));

    const info = el("div");
    info.appendChild(el("h3", "", student.firstName + " " + student.lastName));
    info.appendChild(el("p", "", "Roll " + student.rollNo + " | Age " + student.age + " | " +
        student.department + " | Semester " + student.semester));
    head.appendChild(info);

    const badges = el("div", "badges");
    badges.appendChild(el("span", "badge", "Grade " + student.grade));
    badges.appendChild(el("span", "badge " + (student.result === "Pass" ? "pass" : "fail"), student.result));
    head.appendChild(badges);
    resultBox.appendChild(head);

    // Subject-wise marks
    SUBJECTS.forEach(function (subject, i) {
        const mark = student.marks[i];
        const row = el("div", "subject-row");
        row.appendChild(el("strong", "", subject));
        row.appendChild(el("span", "", mark + "/" + MAX_MARK));

        const bar = el("div", "bar");
        const fill = el("div", "fill " + (mark >= PASS_MARK ? "ok" : "bad"));
        bar.appendChild(fill);
        row.appendChild(bar);
        resultBox.appendChild(row);

        // animate the bar after it is in the page
        setTimeout(function () { fill.style.width = mark + "%"; }, 50);
    });

    // Totals
    const totals = el("div", "totals");
    [
        ["Total", student.total + " / " + (SUBJECTS.length * MAX_MARK)],
        ["Percentage", student.percentage.toFixed(2) + "%"],
        ["Grade", student.grade],
        ["Result", student.result]
    ].forEach(function (item) {
        const box = el("div");
        box.appendChild(el("small", "", item[0]));
        box.appendChild(el("strong", "", item[1]));
        totals.appendChild(box);
    });
    resultBox.appendChild(totals);

    // Buttons
    const buttons = el("div", "btn-row");

    const editBtn = el("button", "", "Edit this student");
    editBtn.type = "button";
    editBtn.addEventListener("click", function () { startEdit(student.rollNo); });

    const newBtn = el("button", "primary", "Add another student");
    newBtn.type = "button";
    newBtn.addEventListener("click", function () {
        resetForms();
        showStep(1);
        document.getElementById("firstName").focus();
    });

    buttons.appendChild(editBtn);
    buttons.appendChild(newBtn);
    resultBox.appendChild(buttons);

    showStep(3);
}

// ================== Records ==================
function startEdit(rollNo) {
    const s = students.find(function (x) { return x.rollNo === rollNo; });
    if (!s) return;

    editingRoll = rollNo;

    document.getElementById("firstName").value = s.firstName;
    document.getElementById("lastName").value = s.lastName;
    document.getElementById("rollNo").value = s.rollNo;
    document.getElementById("age").value = s.age;
    document.getElementById("department").value = s.department;
    document.getElementById("semester").value = s.semester;

    markInputs.forEach(function (input, i) { input.value = s.marks[i]; });
    updatePreview();

    setMessage(profileMsg, "Editing roll " + rollNo + ". Change what you need and click Next.", "success");
    showStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteStudent(rollNo) {
    if (!confirm("Delete the record of roll number " + rollNo + "?")) return;

    students = students.filter(function (s) { return s.rollNo !== rollNo; });
    saveStudents();
    renderRecords();

    if (currentStudent && currentStudent.rollNo === rollNo) {
        resetForms();
        showStep(1);
    }
}

function renderRecords() {
    const query = searchBox.value.trim().toLowerCase();
    const filter = filterBy.value;
    const sort = sortBy.value;

    // Summary uses all students
    const passedCount = students.filter(function (s) { return s.result === "Pass"; }).length;
    let average = 0;
    if (students.length > 0) {
        average = students.reduce(function (sum, s) { return sum + s.percentage; }, 0) / students.length;
    }
    summaryBox.textContent = "Total: " + students.length + "  |  Passed: " + passedCount +
        "  |  Failed: " + (students.length - passedCount) + "  |  Average: " + average.toFixed(2) + "%";

    // Search + filter
    let list = students.filter(function (s) {
        const text = (s.firstName + " " + s.lastName + " " + s.rollNo).toLowerCase();
        const matchesSearch = text.indexOf(query) !== -1;
        const matchesFilter =
            filter === "all" ||
            (filter === "pass" && s.result === "Pass") ||
            (filter === "fail" && s.result === "Fail");
        return matchesSearch && matchesFilter;
    });

    // Sort
    list.sort(function (a, b) {
        if (sort === "name") return (a.firstName + a.lastName).localeCompare(b.firstName + b.lastName);
        if (sort === "high") return b.percentage - a.percentage;
        if (sort === "low") return a.percentage - b.percentage;
        return a.rollNo - b.rollNo;
    });

    // Draw cards
    cardsBox.innerHTML = "";

    if (list.length === 0) {
        cardsBox.appendChild(el("p", "empty", "No students found."));
        return;
    }

    list.forEach(function (s) {
        const card = el("div", "card " + (s.result === "Fail" ? "fail" : ""));

        card.appendChild(el("h4", "", s.firstName + " " + s.lastName));
        card.appendChild(el("p", "", "Roll: " + s.rollNo + " | Age: " + s.age));
        card.appendChild(el("p", "", s.department + " | Sem " + s.semester));
        card.appendChild(el("p", "", "Total: " + s.total + " (" + s.percentage.toFixed(2) + "%)"));
        card.appendChild(el("p", "", "Grade: " + s.grade + " | " + s.result));

        const actions = el("div", "actions");

        const viewBtn = el("button", "", "View");
        viewBtn.type = "button";
        viewBtn.addEventListener("click", function () {
            showResult(s);
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        const editBtn = el("button", "", "Edit");
        editBtn.type = "button";
        editBtn.addEventListener("click", function () { startEdit(s.rollNo); });

        const delBtn = el("button", "danger", "Delete");
        delBtn.type = "button";
        delBtn.addEventListener("click", function () { deleteStudent(s.rollNo); });

        actions.appendChild(viewBtn);
        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        card.appendChild(actions);

        cardsBox.appendChild(card);
    });
}

searchBox.addEventListener("input", renderRecords);
filterBy.addEventListener("change", renderRecords);
sortBy.addEventListener("change", renderRecords);

// ================== Start ==================
buildMarkInputs();
updatePreview();
renderRecords();
showStep(1);