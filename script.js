const courses = [
  {name:"Information Technology", code:"IT", students:42, desc:"Software development, databases, networking and modern IT."},
  {name:"Computer Science", code:"CS", students:38, desc:"Programming, algorithms, systems and computer science fundamentals."},
  {name:"Electronics & Communication", code:"EC", students:31, desc:"Electronics, communication systems and embedded technologies."},
  {name:"Mechanical Engineering", code:"ME", students:27, desc:"Design, manufacturing, thermodynamics and mechanical systems."},
  {name:"Civil Engineering", code:"CE", students:24, desc:"Construction, structures, surveying and infrastructure."},
  {name:"Artificial Intelligence", code:"AI", students:29, desc:"Machine learning, data science and intelligent applications."}
];

let students = JSON.parse(localStorage.getItem("students")) || [
  {id:1,name:"Aarav Sharma",roll:"IT2026001",email:"aarav@example.com",course:"Information Technology",year:"3rd Year",phone:"9876543210"},
  {id:2,name:"Priya Verma",roll:"CS2026008",email:"priya@example.com",course:"Computer Science",year:"2nd Year",phone:"9876543211"},
  {id:3,name:"Rohan Patel",roll:"AI2026012",email:"rohan@example.com",course:"Artificial Intelligence",year:"3rd Year",phone:"9876543212"},
  {id:4,name:"Sneha Gupta",roll:"EC2026017",email:"sneha@example.com",course:"Electronics & Communication",year:"4th Year",phone:"9876543213"},
  {id:5,name:"Vivek Singh",roll:"IT2026022",email:"vivek@example.com",course:"Information Technology",year:"1st Year",phone:"9876543214"}
];

let attendance = JSON.parse(localStorage.getItem("attendance")) || {};
const today = new Date().toISOString().slice(0,10);
if(!attendance[today]) attendance[today] = Object.fromEntries(students.map(s => [s.id, Math.random() > .15]));

const $ = id => document.getElementById(id);
const initials = name => name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase();

function save(){localStorage.setItem("students",JSON.stringify(students));localStorage.setItem("attendance",JSON.stringify(attendance));}

function render(){
  $("totalStudents").textContent=students.length;
  $("totalCourses").textContent=courses.length;
  const vals=students.map(s=>attendance[today]?.[s.id] ?? true);
  const present=vals.filter(Boolean).length;
  $("presentToday").textContent=present;
  $("avgAttendance").textContent=Math.round((present/Math.max(vals.length,1))*100)+"%";
  renderRecent(); renderStudents(); renderAttendance(); renderCourses(); populateCourses();
}

function renderRecent(){
  $("recentStudents").innerHTML=students.slice(-5).reverse().map(s=>`
  <tr><td><div class="student-cell"><span class="avatar">${initials(s.name)}</span><div><b>${s.name}</b><small>${s.email}</small></div></div></td>
  <td>${s.roll}</td><td>${s.course}</td><td><span class="status active">Active</span></td></tr>`).join("");
}

function renderStudents(){
  const q=($("searchInput")?.value||"").toLowerCase(), filter=$("courseFilter")?.value||"";
  const list=students.filter(s=>(s.name+s.roll+s.course+s.email).toLowerCase().includes(q)&&(!filter||s.course===filter));
  $("studentTable").innerHTML=list.length?list.map(s=>`
  <tr><td><div class="student-cell"><span class="avatar">${initials(s.name)}</span><div><b>${s.name}</b><small>${s.phone||"No phone"}</small></div></div></td>
  <td>${s.roll}</td><td>${s.email}</td><td>${s.course}</td><td>${s.year}</td>
  <td><span class="status active">Active</span></td><td><button class="action-btn" onclick="removeStudent(${s.id})">Delete</button></td></tr>`).join(""):`<tr><td colspan="7" class="empty">No students found.</td></tr>`;
}

function renderAttendance(){
  const date=$("attendanceDate").value||today;
  if(!attendance[date]) attendance[date]=Object.fromEntries(students.map(s=>[s.id,true]));
  const data=attendance[date], present=Object.values(data).filter(Boolean).length;
  $("attPresent").textContent=present; $("attAbsent").textContent=students.length-present;
  $("attPercent").textContent=Math.round(present/Math.max(students.length,1)*100)+"%";
  $("attendanceTable").innerHTML=students.map(s=>`
  <tr><td><div class="student-cell"><span class="avatar">${initials(s.name)}</span><b>${s.name}</b></div></td>
  <td>${s.roll}</td><td>${s.course}</td><td>
  <button class="status ${data[s.id]?'present':'absent'}" onclick="toggleAttendance(${s.id})">${data[s.id]?'Present':'Absent'}</button></td></tr>`).join("");
}

function renderCourses(){
  $("courseGrid").innerHTML=courses.map(c=>`<div class="course-card"><div class="course-icon">${c.code}</div><h3>${c.name}</h3><p>${c.desc}</p><div class="course-meta"><span>👥 ${c.students} students</span><b>${c.code}</b></div></div>`).join("");
}

function populateCourses(){
  $("courseSelect").innerHTML=courses.map(c=>`<option>${c.name}</option>`).join("");
  const current=$("courseFilter").value;
  $("courseFilter").innerHTML='<option value="">All Courses</option>'+courses.map(c=>`<option>${c.name}</option>`).join("");
  $("courseFilter").value=current;
}

function showSection(id){
  document.querySelectorAll(".page-section").forEach(x=>x.classList.remove("active"));
  $(id).classList.add("active");
  document.querySelectorAll(".nav-link").forEach(x=>x.classList.toggle("active",x.dataset.section===id));
  const titles={dashboard:["Dashboard","Overview of your student management system"],students:["Students","Manage student records"],attendance:["Attendance","Mark and monitor student attendance"],courses:["Courses","Available academic programs"]};
  $("pageTitle").textContent=titles[id][0]; $("pageSubtitle").textContent=titles[id][1];
  history.replaceState(null,"","#"+id);
}

function openModal(){ $("studentModal").classList.add("open"); $("studentForm").reset(); }
function closeModal(){ $("studentModal").classList.remove("open"); }

function removeStudent(id){
  if(confirm("Delete this student record?")){students=students.filter(s=>s.id!==id);save();render();}
}
function toggleAttendance(id){
  const date=$("attendanceDate").value||today;
  attendance[date][id]=!attendance[date][id]; renderAttendance();
}

document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();showSection(a.dataset.section)}));
document.querySelectorAll("[data-goto]").forEach(a=>a.addEventListener("click",()=>showSection(a.dataset.goto)));
document.querySelectorAll("[data-action='add']").forEach(a=>a.addEventListener("click",openModal));
$("closeModal").onclick=closeModal; $("cancelModal").onclick=closeModal;
$("menuBtn").onclick=()=>document.querySelector(".sidebar").classList.toggle("open");
$("searchInput").addEventListener("input",renderStudents);
$("courseFilter").addEventListener("change",renderStudents);
$("attendanceDate").value=today; $("attendanceDate").addEventListener("change",renderAttendance);
$("saveAttendance").onclick=()=>{save();alert("Attendance saved successfully!");};

$("studentForm").addEventListener("submit",e=>{
  e.preventDefault();
  const f=new FormData(e.target);
  const student={id:Date.now(),name:f.get("name"),roll:f.get("roll"),email:f.get("email"),course:f.get("course"),year:f.get("year"),phone:f.get("phone")};
  students.push(student);
  Object.keys(attendance).forEach(d=>attendance[d][student.id]=true);
  save(); closeModal(); render(); showSection("students");
});

window.removeStudent=removeStudent; window.toggleAttendance=toggleAttendance;
render();
if(location.hash && $(location.hash.slice(1))) showSection(location.hash.slice(1));
