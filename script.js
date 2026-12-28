// North Star Bakery: pre-order list, form validation and browser storage

// Data: the products visitors can save (array of objects)
const products = [
  { id: "loaf", name: "Signature Loaf", price: "$7 to $10" },
  { id: "rolls", name: "Sandwich Breads and Rolls", price: "$4 to $12" },
  { id: "croissants", name: "Croissants and Danishes", price: "$3 to $6" },
  { id: "cookies", name: "Cookies", price: "$2 to $4" },
  { id: "muffins", name: "Muffins and Scones", price: "$3 to $5" },
  { id: "cake", name: "Celebration Cakes", price: "$30 to $85" },
  { id: "cupcakes", name: "Cupcakes", price: "$18 to $40" }
];
const STORAGE_KEY = "northStarPreorderList";

/* ---------- Storage ---------- */
function loadList() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function saveList(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    // The page still works if the browser blocks storage
  }
}

function findProduct(id) {
  return products.find((product) => product.id === id);
}

/* ---------- Pre-order list (products page) ---------- */
let selected = loadList().filter(findProduct);

function toggleProduct(id) {
  selected = selected.includes(id)
    ? selected.filter((item) => item !== id)
    : [...selected, id];
  saveList(selected);
  renderList();
}

function createAddButton(heading) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "add-button";
  button.dataset.id = heading.dataset.product;
  button.addEventListener("click", () => toggleProduct(button.dataset.id));
  heading.after(button);
}

function updateButtons() {
  document.querySelectorAll(".add-button").forEach((button) => {
    const isSaved = selected.includes(button.dataset.id);
    const name = findProduct(button.dataset.id).name;
    button.textContent = isSaved ? "Added (click to remove)" : "Add to my list";
    button.setAttribute("aria-pressed", String(isSaved));
    button.setAttribute("aria-label", (isSaved ? "Remove " : "Add ") + name);
  });
}

function createListItem(id) {
  const product = findProduct(id);
  const item = document.createElement("li");
  const remove = document.createElement("button");
  item.textContent = product.name + " (" + product.price + ")";
  remove.type = "button";
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", "Remove " + product.name);
  remove.addEventListener("click", () => toggleProduct(id));
  item.append(remove);
  return item;
}

function renderList() {
  const count = selected.length;
  document.getElementById("list-items").replaceChildren(...selected.map(createListItem));
  document.getElementById("list-status").textContent = count
    ? "You have " + count + (count === 1 ? " item" : " items") + " saved."
    : 'Your list is empty. Use the "Add to my list" buttons below.';
  document.getElementById("clear-list").hidden = count === 0;
  updateButtons();
}

function setUpList() {
  document.querySelectorAll("[data-product]").forEach(createAddButton);
  document.getElementById("clear-list").addEventListener("click", () => {
    selected = [];
    saveList(selected);
    renderList();
  });
  renderList();
}

/* ---------- Form validation (contact page) ---------- */
function getValue(id) {
  return document.getElementById(id).value.trim();
}

function todayString() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

// Each rule returns an error message, or "" when the value is fine
const rules = [
  { id: "name", check: (v) => v.length < 2 ? "Please enter your name (at least 2 characters)." : "" },
  { id: "email", check: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Please enter an email like name@example.com." },
  { id: "phone", check: (v) => v && !/^\d{3}-\d{3}-\d{4}$/.test(v) ? "Use the format 555-123-4567, or leave it blank." : "" },
  { id: "request-type", check: (v) => v ? "" : "Please choose a request type." },
  { id: "pickup-date", check: checkPickupDate },
  { id: "item-details", check: (v) => v.length < 10 ? "Please tell us a little more (at least 10 characters)." : "" }
];

function checkPickupDate(value) {
  const needsDate = ["pre-order", "event"].includes(getValue("request-type"));
  if (needsDate && !value) return "Please choose a pickup date for your order.";
  if (value && value < todayString()) return "The pickup date cannot be in the past.";
  return "";
}

function showError(field, message) {
  const errorId = field.id + "-error";
  let error = document.getElementById(errorId);
  if (!error) {
    error = document.createElement("span");
    error.id = errorId;
    error.className = "error-message";
    field.after(error);
    field.setAttribute("aria-describedby", errorId);
  }
  error.textContent = message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
}

function validateField(rule) {
  const message = rule.check(getValue(rule.id));
  showError(document.getElementById(rule.id), message);
  return message === "";
}

// Recheck a field while the visitor fixes it
function watchField(rule) {
  const field = document.getElementById(rule.id);
  const recheck = () => {
    if (field.getAttribute("aria-invalid") === "true") validateField(rule);
  };
  field.addEventListener("input", recheck);
  field.addEventListener("change", recheck);
}

function fillFromList() {
  const details = document.getElementById("item-details");
  if (selected.length === 0 || details.value) return;
  const names = selected.map((id) => findProduct(id).name);
  details.value = "I would like to pre-order: " + names.join(", ") + ".";
  document.getElementById("request-type").value = "pre-order";
}

function handleSubmit(event) {
  event.preventDefault();
  const results = rules.map(validateField);
  const result = document.getElementById("form-result");
  if (results.includes(false)) {
    result.textContent = "Please fix the highlighted fields.";
    document.getElementById(rules[results.indexOf(false)].id).focus();
    return;
  }
  result.textContent = "Thank you, " + getValue("name") +
    "! Your request passed all checks. (This is a class project, so nothing is actually sent.)";
  event.target.reset();
  selected = [];
  saveList(selected);
  result.scrollIntoView({ block: "center" });
}

function setUpForm(form) {
  form.noValidate = true; // show our own messages instead of the browser pop-ups
  document.getElementById("pickup-date").min = todayString();
  rules.forEach(watchField);
  form.addEventListener("submit", handleSubmit);
  fillFromList();
}

/* ---------- Start ---------- */
if (document.getElementById("preorder-list")) setUpList();
const orderForm = document.getElementById("order-form");
if (orderForm) setUpForm(orderForm);
