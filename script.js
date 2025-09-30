// تحميل البيانات
async function loadData() {
  const saved = localStorage.getItem("planData");
  window.planData = saved ? JSON.parse(saved) : { titles: [], tasks: [], reports: [], notes: "", weekly: "" };
  document.getElementById("weeklyContent").value = window.planData.weekly || "";
  document.getElementById("reportNotes").value = window.planData.notes || "";
  renderTitles();
  renderTasks();
  renderReports();
}

// حفظ البيانات
function saveData() {
  localStorage.setItem("planData", JSON.stringify(window.planData));
}

// 🟢 حفظ خطة النشر
function saveWeekly() {
  window.planData.weekly = document.getElementById("weeklyContent").value;
  saveData();
  alert("✅ تم الحفظ");
}

// 🟢 العناوين
function renderTitles() {
  const list = document.getElementById("titlesList");
  list.innerHTML = window.planData.titles.map((t,i)=>`
    <li contenteditable="true" onblur="editTitle(${i}, this.innerText)">
      ${t} <button onclick="deleteTitle(${i})">🗑️</button>
    </li>
  `).join("");
}
function addTitle() {
  const val = document.getElementById("newTitle").value.trim();
  if(val){
    window.planData.titles.push(val);
    saveData();
    renderTitles();
    document.getElementById("newTitle").value="";
  }
}
function editTitle(i,val){ window.planData.titles[i]=val; saveData(); }
function deleteTitle(i){ window.planData.titles.splice(i,1); saveData(); renderTitles(); }

// 🟢 المهام
function getStatusColor(status) {
  if (status === "مكتملة") return "background:#d4edda; color:#155724;";
  if (status === "قيد التنفيذ") return "background:#fff3cd; color:#856404;";
  if (status === "متأخرة") return "background:#f8d7da; color:#721c24;";
  return "";
}

function renderTasks() {
  const tbody = document.getElementById("tasksTable");
  tbody.innerHTML = window.planData.tasks.map((task,i)=>`
    <tr style="${getStatusColor(task.status)}">
      <td contenteditable="true" onblur="editTask(${i},'name',this.innerText)">${task.name}</td>
      <td contenteditable="true" onblur="editTask(${i},'desc',this.innerText)">${task.desc}</td>
      <td contenteditable="true" onblur="editTask(${i},'date',this.innerText)">${task.date}</td>
      <td>
        <select onchange="editTask(${i},'status',this.value)">
          <option value="قيد التنفيذ" ${task.status==="قيد التنفيذ"?"selected":""}>⏳ قيد التنفيذ</option>
          <option value="مكتملة" ${task.status==="مكتملة"?"selected":""}>✅ مكتملة</option>
          <option value="متأخرة" ${task.status==="متأخرة"?"selected":""}>❌ متأخرة</option>
        </select>
      </td>
      <td><button onclick="deleteTask(${i})">🗑️</button></td>
    </tr>
  `).join("");
}

document.getElementById("taskForm").onsubmit = function(e){
  e.preventDefault();
  const task = {
    name: document.getElementById("taskName").value,
    desc: document.getElementById("taskDesc").value,
    date: document.getElementById("taskDate").value,
    status: "قيد التنفيذ"
  };
  window.planData.tasks.push(task);
  saveData();
  renderTasks();
  this.reset();
};

function editTask(i,field,val){ window.planData.tasks[i][field]=val; saveData(); renderTasks(); }
function deleteTask(i){ window.planData.tasks.splice(i,1); saveData(); renderTasks(); }

// 🟢 التقارير
function renderReports() {
  const list = document.getElementById("reportsList");
  list.innerHTML = window.planData.reports.map((file,i)=>`
    <li style="margin:8px 0; padding:5px; border:1px solid #ddd; border-radius:5px;">
      📎 <a href="${file.url}" target="_blank">${file.name}</a>
      <button onclick="deleteReport(${i})">🗑️</button>
    </li>
  `).join("");
}
document.getElementById("reportUpload").addEventListener("change",function(e){
  const files = Array.from(e.target.files);
  files.forEach(file=>{
    const reader = new FileReader();
    reader.onload=function(ev){
      window.planData.reports.push({name:file.name, url:ev.target.result});
      saveData();
      renderReports();
    };
    reader.readAsDataURL(file);
  });
  this.value="";
});
function deleteReport(i){ window.planData.reports.splice(i,1); saveData(); renderReports(); }

// 🟢 ملاحظات التقارير
document.getElementById("reportNotes").addEventListener("input",function(){
  window.planData.notes=this.value;
  saveData();
});

// تشغيل عند تحميل الصفحة
loadData();