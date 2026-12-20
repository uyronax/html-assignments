// Student Management System – Fetch API + async/await with a Mock REST API
// Start the API first:  python3 mock_server.py   then open http://localhost:3000

const API_URL = "http://localhost:3000/students";

let students = [];   // copy of the data loaded from the API
let editingId = null; // id of the student being edited (null = add mode)

// ---------- DOM elements ----------
const form = document.getElementById("studentForm");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const courseInput = document.getElementById("course");
const ageInput = document.getElementById("age");
const tableBody = document.getElementById("studentTable");
const totalEl = document.getElementById("total");
const messageEl = document.getElementById("message");
const searchInput = document.getElementById("search");
const courseFilter = document.getElementById("courseFilter");
const sortAge = document.getElementById("sortAge");

// ---------- API calls (async/await + try...catch) ----------

// GET – load every student
async function getStudents() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("HTTP " + response.status);
    students = await response.json();
    renderStudents();
  } catch (error) {
    students = [];
    renderStudents();
    showMessage("Could not load students. Make sure the Mock API server is running. (" + error.message + ")", "error");
  }
}

// POST – add a new student
async function addStudent(student) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const created = await response.json();
    showMessage('Student "' + created.name + '" added successfully.', "success");
    await getStudents();
  } catch (error) {
    showMessage("Could not add student. (" + error.message + ")", "error");
  }
}

// PUT – update an existing student
async function updateStudent(id, student) {
  try {
    const response = await fetch(API_URL + "/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const updated = await response.json();
    showMessage('Student "' + updated.name + '" updated successfully.', "success");
    await getStudents();
  } catch (error) {
    showMessage("Could not update student. (" + error.message + ")", "error");
  }
}

// DELETE – remove a student
async function deleteStudent(id) {
  const student = students.find((s) => s.id === id);
  if (!confirm('Delete "' + student.name + '"?')) return;

  try {
    const response = await fetch(API_URL + "/" + id, { method: "DELETE" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    showMessage('Student "' + student.name + '" deleted.', "success");
    if (editingId === id) resetForm();
    await getStudents();
  } catch (error) {
    showMessage("Could not delete student. (" + error.message + ")", "error");
  }
}

// ---------- Rendering ----------

function renderStudents() {
  updateCourseFilter();

  const query = searchInput.value.trim().toLowerCase();
  const course = courseFilter.value;

  // filter() for search + course, then sort() a copy by age if asked
  let list = students.filter((s) =>
    (s.name.toLowerCase().includes(query) || s.course.toLowerCase().includes(query)) &&
    (course === "" || s.course === course)
  );

  if (sortAge.value === "asc") list = [...list].sort((a, b) => a.age - b.age);
  if (sortAge.value === "desc") list = [...list].sort((a, b) => b.age - a.age);

  totalEl.textContent = students.length;

  if (list.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="6" class="empty">No students yet. Add one using the form.</td></tr>';
    return;
  }

  tableBody.innerHTML = "";
  list.forEach((s) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${s.id}</td>
      <td>${escapeHtml(s.name)}</td>
      <td>${escapeHtml(s.email)}</td>
      <td>${escapeHtml(s.course)}</td>
      <td>${s.age}</td>
      <td>
        <button class="btn btn-edit">Edit</button>
        <button class="btn btn-delete">Delete</button>
      </td>`;
    row.querySelector(".btn-edit").addEventListener("click", () => startEdit(s.id));
    row.querySelector(".btn-delete").addEventListener("click", () => deleteStudent(s.id));
    tableBody.appendChild(row);
  });
}

// Fills the course dropdown with the unique course names
function updateCourseFilter() {
  const selected = courseFilter.value;
  const courses = [...new Set(students.map((s) => s.course))].sort();
  courseFilter.innerHTML = '<option value="">All Courses</option>' +
    courses.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  if (courses.includes(selected)) courseFilter.value = selected;
}

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = "message " + type;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ---------- Form: validation, add / edit ----------

function setError(input, message) {
  const errorEl = document.getElementById(input.id + "Error");
  errorEl.textContent = message;
  input.classList.toggle("invalid", message !== "");
}

function validateForm() {
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const course = courseInput.value.trim();
  const age = ageInput.value.trim();
  let valid = true;

  if (name === "") { setError(nameInput, "Name is required."); valid = false; }
  else if (!/^[A-Za-z ]{3,50}$/.test(name)) { setError(nameInput, "Use 3–50 letters and spaces only."); valid = false; }
  else setError(nameInput, "");

  if (email === "") { setError(emailInput, "Email is required."); valid = false; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError(emailInput, "Enter a valid email address."); valid = false; }
  else setError(emailInput, "");

  if (course.length < 2) { setError(courseInput, "Course is required (at least 2 characters)."); valid = false; }
  else setError(courseInput, "");

  const ageNumber = Number(age);
  if (age === "") { setError(ageInput, "Age is required."); valid = false; }
  else if (!Number.isInteger(ageNumber) || ageNumber < 16 || ageNumber > 60) {
    setError(ageInput, "Age must be a whole number from 16 to 60."); valid = false;
  }
  else setError(ageInput, "");

  return valid;
}

function startEdit(id) {
  const s = students.find((student) => student.id === id);
  editingId = id;
  formTitle.textContent = "Edit Student (ID " + id + ")";
  submitBtn.textContent = "Update Student";
  cancelBtn.classList.remove("hidden");
  nameInput.value = s.name;
  emailInput.value = s.email;
  courseInput.value = s.course;
  ageInput.value = s.age;
  nameInput.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  [nameInput, emailInput, courseInput, ageInput].forEach((input) => setError(input, ""));
  formTitle.textContent = "Add Student";
  submitBtn.textContent = "Add Student";
  cancelBtn.classList.add("hidden");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateForm()) return;

  const student = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    course: courseInput.value.trim(),
    age: Number(ageInput.value)
  };

  if (editingId) {
    await updateStudent(editingId, student);
  } else {
    await addStudent(student);
  }
  resetForm();
});

cancelBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderStudents);
courseFilter.addEventListener("change", renderStudents);
sortAge.addEventListener("change", renderStudents);

// Load the students when the page opens
getStudents();
