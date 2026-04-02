let items = JSON.parse(localStorage.getItem("items")) || [];
let notifications = [];
let editIndex = -1;
let notifiedItems = new Set();

function saveData() {
  localStorage.setItem("items", JSON.stringify(items));
}

function showPopup(msg) {
  let p = document.getElementById("popup");
  p.innerText = msg;
  p.style.display = "block";
  setTimeout(() => p.style.display = "none", 3000);
}

function addNotification(msg) {
  notifications.push(msg);
  document.getElementById("count").innerText = notifications.length;

  let box = document.getElementById("notifications");
  box.innerHTML += `<p>${msg}</p>`;
}

function toggleNotifications() {
  let box = document.getElementById("notifications");
  box.style.display = box.style.display === "none" ? "block" : "none";
}

function addItem() {
  let name = document.getElementById("name").value;
  let qty = document.getElementById("qty").value;
  let expiry = document.getElementById("expiry").value;
  let category = document.getElementById("category").value;

  if (!name || !qty || !expiry) {
    showPopup("Fill all fields");
    return;
  }

  if (editIndex === -1) {
    items.push({ name, qty, expiry, category });
  } else {
    items[editIndex] = { name, qty, expiry, category };
    editIndex = -1;
  }

  saveData();
  displayItems();
  showPopup("Item Saved");

  // clear inputs
  document.getElementById("name").value = "";
  document.getElementById("qty").value = "";
  document.getElementById("expiry").value = "";
}

function displayItems(filtered = items) {
  let list = document.getElementById("list");
  list.innerHTML = "";

  if (filtered.length === 0) {
    list.innerHTML = "<p>No items available</p>";
    return;
  }

  // SORT BY EXPIRY
  filtered.sort((a, b) => new Date(a.expiry) - new Date(b.expiry));

  filtered.forEach((item, index) => {
    let today = new Date();
    let diff = (new Date(item.expiry) - today) / (1000*60*60*24);

    let style = diff <= 2 && diff >= 0 ? "background:#ffcccc;" : "";

    list.innerHTML += `
      <li style="${style}">
        <b>${item.name}</b> (${item.category})<br>
        Qty: ${item.qty}<br>
        Expiry: ${item.expiry}
        <br><br>
        <button onclick="deleteItem(${index})">Delete</button>
        <button onclick="editItem(${index})">Update</button>
      </li>
    `;
  });

  updateStats();
  checkExpiry();
}

function deleteItem(index) {
  items.splice(index, 1);
  saveData();
  displayItems();
  showPopup("Deleted");
}

function editItem(index) {
  let item = items[index];

  document.getElementById("name").value = item.name;
  document.getElementById("qty").value = item.qty;
  document.getElementById("expiry").value = item.expiry;
  document.getElementById("category").value = item.category;

  editIndex = index;
}

function searchItem() {
  let val = document.getElementById("search").value.toLowerCase();

  if (val === "") {
    displayItems();
    return;
  }

  let filtered = items.filter(i =>
    i.name.toLowerCase().includes(val)
  );

  displayItems(filtered);
}

function updateStats() {
  document.getElementById("total").innerText = items.length;

  let count = 0;
  let today = new Date();

  items.forEach(item => {
    let diff = (new Date(item.expiry) - today) / (1000*60*60*24);
    if (diff <= 2 && diff >= 0) count++;
  });

  document.getElementById("expiring").innerText = count;
}

function checkExpiry() {
  let today = new Date();

  items.forEach(item => {
    let diff = (new Date(item.expiry) - today) / (1000*60*60*24);

    if (diff <= 2 && diff >= 0 && !notifiedItems.has(item.name)) {
      addNotification(item.name + " expiring soon!");
      notifiedItems.add(item.name);
    }
  });
}

displayItems();