const PASSWORD = "rojkjlp12";

const items = JSON.parse(localStorage.getItem("items")) || [
  { name: "เงินเขียว", img: "https://raw.githubusercontent.com/Rungroj124/FiveM2/refs/heads/main/Picture/1.PNG" },
  { name: "เงินแดง", img: "https://raw.githubusercontent.com/Rungroj124/FiveM2/refs/heads/main/Picture/2.PNG" },
  { name: "Painkiller Pack", img: "https://raw.githubusercontent.com/Rungroj124/FiveM2/refs/heads/main/Picture/3.PNG" },
  { name: "AED Pack", img: "https://raw.githubusercontent.com/Rungroj124/FiveM2/refs/heads/main/Picture/4.PNG" },
  { name: "Armor Pack", img: "https://raw.githubusercontent.com/Rungroj124/FiveM2/refs/heads/main/Picture/5.PNG" }
];

let personList = [
  "1.Pree Sunfyre",
  "2.MOOAUAN Sunfyre",
  "3.Jacob Sunfyre",
  "4.Nathan Marinette",
  "5.Stom Marinette",
  "6.Zeenus Marinette",
  "7.Where Marinette",
  "8.Copper Boy",
  "9.Teehit Marinette"
];

let history = JSON.parse(localStorage.getItem("history")) || [];
let currentItemIndex = null;
let canEdit = false;

window.addEventListener("DOMContentLoaded", () => {
  populatePersonSelect();
  renderItems();
  renderSummary();
  setupEventListeners();
});

function setupEventListeners() {
  document.querySelectorAll(".closeBtn").forEach(btn => {
    btn.addEventListener("click", closeAllModals);
  });
  document.getElementById("overlay").addEventListener("click", closeAllModals);

  document.getElementById("historyBtn").addEventListener("click", openHistoryModal);
  document.getElementById("checkPassword").addEventListener("click", verifyEditPassword);
  document.getElementById("adminConfirm").addEventListener("click", verifyAdminPassword);

  document.getElementById("saveBtn").addEventListener("click", handleSave);
  document.getElementById("addPersonBtn").addEventListener("click", addPerson);
  document.getElementById("manageAddPersonBtn").addEventListener("click", addPerson); // for manage modal
  document.getElementById("addItemBtn").addEventListener("click", openAddItemModal);
  document.getElementById("removeItemBtn").addEventListener("click", openRemoveItemModal);
  document.getElementById("saveNewItem").addEventListener("click", handleAddNewItem);
  document.getElementById("deleteItem").addEventListener("click", handleRemoveItem);
  document.getElementById("newItemImage").addEventListener("change", previewImage);
}

function populatePersonSelect() {
  const sel = document.getElementById("person");
  sel.innerHTML = "";
  personList.forEach(name => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.text = name;
    sel.appendChild(opt);
  });
}

function addPerson() {
  const newName = document.getElementById("newPersonName").value.trim() || document.getElementById("manageNewPersonName").value.trim();
  if (newName) {
    personList.push(newName);
    document.getElementById("newPersonName").value = "";
    document.getElementById("manageNewPersonName").value = "";
    populatePersonSelect();
    populateEditPersonList();
    populateManagePersonList();
  }
}

function populateEditPersonList() {
  const ul = document.getElementById("personList");
  ul.innerHTML = "";
  personList.forEach((name, idx) => {
    const li = document.createElement("li");
    li.innerText = name + " ";
    const editBtn = document.createElement("button");
    editBtn.innerText = "✏️";
    editBtn.onclick = () => {
      const newNm = prompt("แก้ชื่อคน:", personList[idx]);
      if (newNm && newNm.trim()) {
        personList[idx] = newNm.trim();
        populatePersonSelect();
        populateEditPersonList();
        populateManagePersonList();
      }
    };
    const delBtn = document.createElement("button");
    delBtn.innerText = "🗑";
    delBtn.onclick = () => {
      if (confirm(`ลบ ${personList[idx]} ใช่หรือไม่?`)) {
        personList.splice(idx, 1);
        populatePersonSelect();
        populateEditPersonList();
        populateManagePersonList();
      }
    };
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    ul.appendChild(li);
  });
}

function populateManagePersonList() {
  const ul = document.getElementById("managePersonList");
  ul.innerHTML = "";
  personList.forEach((name, idx) => {
    const li = document.createElement("li");
    li.innerText = name + " ";
    const editBtn = document.createElement("button");
    editBtn.innerText = "✏️";
    editBtn.onclick = () => {
      const newNm = prompt("แก้ชื่อคน:", personList[idx]);
      if (newNm && newNm.trim()) {
        personList[idx] = newNm.trim();
        populatePersonSelect();
        populateEditPersonList();
        populateManagePersonList();
      }
    };
    const delBtn = document.createElement("button");
    delBtn.innerText = "🗑";
    delBtn.onclick = () => {
      if (confirm(`ลบ ${personList[idx]} ใช่หรือไม่?`)) {
        personList.splice(idx, 1);
        populatePersonSelect();
        populateEditPersonList();
        populateManagePersonList();
      }
    };
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    ul.appendChild(li);
  });
}

function renderItems() {
  const container = document.getElementById("items");
  container.innerHTML = "";
  items.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "item";
    div.innerHTML = `<img src="${item.img}" alt="${item.name}"><br>${item.name}`;
    div.addEventListener("click", () => openActionModal(index));
    container.appendChild(div);
  });
}

function openActionModal(index) {
  currentItemIndex = index;
  document.getElementById("modalTitle").innerText = items[index].name;
  showModal("modal");
}

function showModal(modalId) {
  closeAllModals();
  document.getElementById("overlay").style.display = "block";
  document.getElementById(modalId).style.display = "block";
}

function closeAllModals() {
  document.getElementById("overlay").style.display = "none";
  document.querySelectorAll(".modal").forEach(m => m.style.display = "none");
}

function handleSave() {
  const type = document.getElementById("actionType").value;
  const qty = parseInt(document.getElementById("quantity").value, 10);
  const person = document.getElementById("person").value;
  if (!qty || qty < 1) {
    alert("กรุณาใส่จำนวนที่ถูกต้อง");
    return;
  }
  const record = {
    item: items[currentItemIndex].name,
    type,
    qty,
    person,
    time: new Date().toLocaleString()
  };
  history.push(record);
  localStorage.setItem("history", JSON.stringify(history));
  closeAllModals();
  renderSummary();
}

function renderSummary() {
  const container = document.getElementById("summaryList");
  container.innerHTML = "";
  const summary = {};
  history.forEach(h => {
    if (!summary[h.item]) summary[h.item] = 0;
    summary[h.item] += (h.type === "ส่งของ" ? h.qty : -h.qty);
  });
  const title = document.createElement("h3");
  title.innerText = "จำนวนรวมของแต่ละรายการ";
  container.appendChild(title);
  const ul = document.createElement("ul");
  items.forEach(item => {
    const li = document.createElement("li");
    li.innerText = `${item.name}: ${summary[item.name] || 0}`;
    ul.appendChild(li);
  });
  container.appendChild(ul);
}

function openHistoryModal() {
  canEdit = false;
  const editInput = document.getElementById("editPassword");
  editInput.value = "";
  editInput.focus();

  document.getElementById("passwordSection").style.display = "block";
  document.getElementById("actionHeader").style.display = "none";
  document.getElementById("editPersonSection").style.display = "none";
  renderHistoryTable();
  showModal("historyModal");
}

function verifyEditPassword() {
  const inputField = document.getElementById("editPassword");
  const input = inputField.value.trim();
  console.log("รหัสที่ป้อน:", input, "รหัสตั้งไว้:", PASSWORD);

  if (input === PASSWORD) {
    alert("รหัสถูกต้อง! สามารถแก้ไขได้");
    canEdit = true;
    document.getElementById("passwordSection").style.display = "none";
    document.getElementById("actionHeader").style.display = "table-cell";
    document.getElementById("editPersonSection").style.display = "block";
    populateEditPersonList();
    renderHistoryTable();
  } else {
    alert("รหัสไม่ถูกต้อง! กรุณาลองอีกครั้ง");
    inputField.value = "";
    inputField.focus();
  }
}

function renderHistoryTable() {
  const tbody = document.getElementById("historyTableBody");
  tbody.innerHTML = "";
  const balance = {};
  history.forEach((h, idx) => {
    if (!balance[h.item]) balance[h.item] = 0;
    balance[h.item] += (h.type === "ส่งของ" ? h.qty : -h.qty);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${h.time}</td>
      <td>${h.person}</td>
      <td>${h.type}</td>
      <td>${h.item}</td>
      <td>${h.qty}</td>
      <td>${balance[h.item]}</td>
      ${canEdit ? `<td><button onclick="editRecord(${idx})">🖊</button><button onclick="deleteRecord(${idx})">🗑</button></td>` : ""}
    `;
    tbody.appendChild(tr);
  });
}

function editRecord(i) {
  const current = history[i];
  const newQty = prompt("แก้ไขจำนวน:", current.qty);
  const newPerson = prompt("แก้ชื่อคน:", current.person);
  if (newQty !== null && !isNaN(newQty) && newPerson !== null && newPerson.trim() !== "") {
    current.qty = parseInt(newQty, 10);
    current.person = newPerson.trim();
    localStorage.setItem("history", JSON.stringify(history));
    renderHistoryTable();
    renderSummary();
  }
}

function deleteRecord(i) {
  if (confirm("ต้องการลบข้อมูลนี้ใช่หรือไม่?")) {
    history.splice(i, 1);
    localStorage.setItem("history", JSON.stringify(history));
    renderHistoryTable();
    renderSummary();
  }
}

function verifyAdminPassword() {
  const input = document.getElementById("adminPass").value;
  if (input === PASSWORD) {
    showModal("manageModal");
    document.getElementById("managePersonSection").style.display = "block";
    populateManagePersonList();
  } else {
    alert("รหัสไม่ถูกต้อง!");
  }
}

function openAddItemModal() {
  showModal("addItemModal");
}

function openRemoveItemModal() {
  const select = document.getElementById("removeSelect");
  select.innerHTML = "";
  items.forEach((item, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.text = item.name;
    select.appendChild(opt);
  });
  showModal("removeItemModal");
}

function previewImage(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = e => {
      const img = document.getElementById("preview");
      img.src = e.target.result;
      img.style.display = "block";
    };
    reader.readAsDataURL(file);
  }
}

function handleAddNewItem() {
  const name = document.getElementById("newItemName").value.trim();
  const file = document.getElementById("newItemImage").files[0];
  if (!name || !file) {
    alert("กรุณาใส่ชื่อและเลือกรูป");
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    items.push({ name, img: e.target.result });
    localStorage.setItem("items", JSON.stringify(items));
    renderItems();
    closeAllModals();
    alert("เพิ่มสิ่งของสำเร็จ!");
  };
  reader.readAsDataURL(file);
}

function handleRemoveItem() {
  const i = parseInt(document.getElementById("removeSelect").value, 10);
  if (confirm(`ต้องการลบ ${items[i].name} ใช่หรือไม่?`)) {
    items.splice(i, 1);
    localStorage.setItem("items", JSON.stringify(items));
    renderItems();
    closeAllModals();
  }
}
