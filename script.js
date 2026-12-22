// Helper: shortcut for selecting an element
const $ = (s) => document.querySelector(s);

// Sample food listings
const foods = [
  { name: "Curry with greens", image: "images/curry.jpg", qty: "About 40 servings", location: "Kumbalgodu, Bengaluru", until: "Today, 3:00 PM" },
  { name: "Steamed rice", image: "images/rice.jpg", qty: "About 60 servings", location: "Kumbalgodu, Bengaluru", until: "Today, 3:00 PM" },
  { name: "Community food parcels", image: "images/food-parcels.jpg", qty: "8 parcels", location: "Near VKIT College", until: "Today, 4:00 PM" }
];

// Show a short message at the bottom of the screen
let timer;
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").style.display = "block";
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").style.display = "none"), 3500);
}

// Create one food card (textContent keeps user input safe)
function addCard(food) {
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = '<img><div><h3></h3><p class="q"></p><p class="l"></p><p class="u"></p><button class="btn">Request Food</button></div>';
  const img = card.querySelector("img");
  img.src = food.image;
  img.alt = food.name;
  card.querySelector("h3").textContent = food.name;
  card.querySelector(".q").textContent = "🍽️ " + food.qty;
  card.querySelector(".l").textContent = "📍 " + food.location;
  card.querySelector(".u").textContent = "⏰ Available until " + food.until;
  const button = card.querySelector("button");
  button.onclick = () => {
    $("#item").value = food.name;
    $("#request").scrollIntoView();
  };
  $("#item").add(new Option(food.name, food.name));
  $("#cards").appendChild(card);
}
foods.forEach(addCard);

// Mobile menu
$("#menuBtn").onclick = () => {
  const open = $("#nav").classList.toggle("open");
  $("#menuBtn").setAttribute("aria-expanded", open);
};
$("#nav").onclick = () => {
  $("#nav").classList.remove("open");
  $("#menuBtn").setAttribute("aria-expanded", false);
};

// Photo preview
let photoURL = "";
const donateForm = $("#donateForm");
donateForm.elements.photo.onchange = (e) => {
  const file = e.target.files[0];
  photoURL = file && file.type.startsWith("image/") ? URL.createObjectURL(file) : "";
  $("#preview").src = photoURL;
  $("#preview").hidden = !photoURL;
};

// Show or clear an error below a field
function setError(field, message) {
  field.parentElement.querySelector(".error")?.remove();
  field.classList.toggle("invalid", message !== "");
  if (message) {
    const span = document.createElement("span");
    span.className = "error";
    span.textContent = message;
    field.after(span);
  }
}

// Check every field; rules returns an error message or ""
function validate(form, rules) {
  let valid = true;
  form.querySelectorAll("input, select, textarea").forEach((field) => {
    const value = field.value.trim();
    const message = value === "" ? "Please fill in this field." : rules(field.name, value, field);
    setError(field, message);
    if (message) valid = false;
  });
  return valid;
}

donateForm.onsubmit = (e) => {
  e.preventDefault();
  const f = donateForm.elements;
  const ok = validate(donateForm, (name, value, field) => {
    if (name === "phone" && !/^[6-9]\d{9}$/.test(value)) return "Enter a valid 10-digit mobile number.";
    if (name === "prepared" && new Date(value) > new Date()) return "Preparation time cannot be in the future.";
    if (name === "until" && new Date(value) <= new Date()) return "Choose a future time.";
    if (name === "until" && new Date(value) <= new Date(f.prepared.value)) return "Must be after preparation time.";
    if (name === "photo" && !field.files[0].type.startsWith("image/")) return "Choose an image file.";
    return "";
  });
  if (!ok) return;

  addCard({
    name: f.food.value.trim(),
    image: photoURL,
    qty: f.quantity.value.trim(),
    location: f.location.value.trim(),
    until: new Date(f.until.value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
  });
  donateForm.reset();
  $("#preview").hidden = true;
  toast("Thank you! Your food is now listed for pickup.");
  $("#available").scrollIntoView();
};

$("#requestForm").onsubmit = (e) => {
  e.preventDefault();
  const ok = validate(e.target, (name, value) => {
    if (name === "phone" && !/^[6-9]\d{9}$/.test(value)) return "Enter a valid 10-digit mobile number.";
    if (name === "people" && !(Number(value) >= 1)) return "Enter at least 1.";
    if (name === "date" && new Date(value) <= new Date()) return "Choose a future time.";
    return "";
  });
  if (!ok) return;
  e.target.reset();
  toast("Booking noted. This demo does not send it to volunteers yet.");
};

$("#contactForm").onsubmit = (e) => {
  e.preventDefault();
  const ok = validate(e.target, (name, value) =>
    name === "email" && !/^\S+@\S+\.\S+$/.test(value) ? "Enter a valid email address." : "");
  if (!ok) return;
  e.target.reset();
  toast("Message checked. This demo does not send it anywhere.");
};
