const STORAGE_KEY = "eduresult_students_v1";
let students = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
const $ = id => document.getElementById(id);
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(students));

function getResult(marks) {
  const total = marks.reduce((a,b)=>a+b,0);
  const percentage = total / 5;
  const passed = marks.every(mark => mark >= 35);
  let grade = "F";
  if (passed) {
    if (percentage >= 90) grade = "O";
    else if (percentage >= 80) grade = "A+";
    else if (percentage >= 70) grade = "A";
    else if (percentage >= 60) grade = "B+";
    else if (percentage >= 50) grade = "B";
    else grade = "C";
  }
  return {total, percentage, passed, grade};
}
function render() {
  const passed = students.filter(s => getResult(s.marks).passed).length;
  $("totalStudents").textContent = students.length;
  $("passedStudents").textContent = passed;
  $("failedStudents").textContent = students.length - passed;
  $("passRate").textContent = students.length ? Math.round(passed/students.length*100)+"%" : "0%";
  const query = $("search").value.trim().toLowerCase();
  const filter = $("filter").value;
  const shown = students.filter(s => {
    const result = getResult(s.marks);
    return (s.name.toLowerCase().includes(query) || s.regNo.toLowerCase().includes(query)) &&
      (filter === "all" || (filter === "Pass" ? result.passed : !result.passed));
  });
  $("studentRows").innerHTML = shown.length ? shown.map(s => {
    const r = getResult(s.marks);
    return `<tr><td>${escapeHTML(s.name)}</td><td>${escapeHTML(s.regNo)}</td><td>${escapeHTML(s.department)}</td><td>${r.total} / 500</td><td>${r.percentage.toFixed(1)}%</td><td class="grade">${r.grade}</td><td><span class="status ${r.passed?'pass':'fail'}">${r.passed?'PASS':'FAIL'}</span></td><td><button class="delete" data-delete="${s.id}">Delete</button></td></tr>`;
  }).join("") : '<tr><td colspan="8" class="empty">No matching student records found.</td></tr>';
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
$("studentForm").addEventListener("submit", event => {
  event.preventDefault();
  const marks = [1,2,3,4,5].map(n => Number($("m"+n).value));
  if (marks.some(mark => !Number.isFinite(mark) || mark < 0 || mark > 100)) {
    alert("Enter marks between 0 and 100 for all five subjects."); return;
  }
  const regNo = $("regNo").value.trim();
  if (students.some(s => s.regNo.toLowerCase() === regNo.toLowerCase())) {
    alert("This register number already exists."); return;
  }
  students.unshift({id:Date.now().toString(), name:$("name").value.trim(), regNo,
    department:$("department").value.trim(), semester:$("semester").value.trim(), marks});
  save(); render(); event.target.reset();
  alert("Student result saved successfully!");
});
$("studentRows").addEventListener("click", event => {
  const id = event.target.dataset.delete;
  if (!id) return;
  if (confirm("Are you sure you want to delete this student record?")) {
    students = students.filter(s => s.id !== id); save(); render();
  }
});
$("search").addEventListener("input", render);
$("filter").addEventListener("change", render);
render();
