// Практична робота №9. Портфоліо фотографа. Автор: Андреєва Ганна, 21-ІСТ
// Скрипти: мобільне меню, фільтр галереї, збільшення фото, перевірка форми, темна тема.

"use strict";

// ---------- 1. Дані та змінні ----------
const photos = document.querySelectorAll(".gallery figure");
const filterButtons = document.querySelectorAll(".filter-btn");
const form = document.querySelector(".form");
const themeBtn = document.getElementById("themeBtn");

// Об'єкт із кількістю фото в кожній категорії
const stats = { nature: 0, city: 0, portrait: 0 };
photos.forEach(function (photo) {
  stats[photo.dataset.category]++;
});
console.log("Сторінку завантажено. Усього фото:", photos.length);
console.table(stats);

// ---------- 2. Фільтр галереї (події click, зміна класів) ----------
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const category = button.dataset.filter;
    let shown = 0;

    filterButtons.forEach(function (b) {
      b.classList.remove("active");
    });
    button.classList.add("active");

    photos.forEach(function (photo) {
      const visible = category === "all" || photo.dataset.category === category;
      photo.classList.toggle("hidden", !visible);
      if (visible) {
        shown++;
      }
    });

    console.log(`Фільтр: ${category}, показано фото: ${shown}`);
  });
});

// ---------- 3. Збільшення фото (динамічне створення елементів) ----------
function openLightbox(src, text) {
  const overlay = document.createElement("div");
  overlay.className = "lightbox";

  const img = document.createElement("img");
  img.src = src;
  img.alt = text;

  const caption = document.createElement("p");
  caption.textContent = text;

  const closeBtn = document.createElement("button");
  closeBtn.className = "lightbox-close";
  closeBtn.type = "button";
  closeBtn.textContent = "×";

  overlay.append(img, caption, closeBtn);
  document.body.append(overlay);

  function closeLightbox() {
    overlay.remove();
    document.removeEventListener("keydown", onKey);
  }
  function onKey(event) {
    if (event.key === "Escape") {
      closeLightbox();
    }
  }

  overlay.addEventListener("click", function (event) {
    if (event.target !== img) {
      closeLightbox();
    }
  });
  document.addEventListener("keydown", onKey);
  console.log("Відкрито фото:", text);
}

photos.forEach(function (photo) {
  photo.addEventListener("click", function () {
    const img = photo.querySelector("img");
    const text = photo.querySelector("figcaption").textContent;
    openLightbox(img.src, text);
  });
});

// ---------- 4. Перевірка форми замовлення (подія submit, input) ----------
function showError(input, message) {
  input.classList.add("invalid");
  const error = document.createElement("span");
  error.className = "error";
  error.textContent = message;
  input.parentElement.append(error);
}

function clearErrors() {
  form.querySelectorAll(".error, .success").forEach(function (el) {
    el.remove();
  });
  form.querySelectorAll(".invalid").forEach(function (el) {
    el.classList.remove("invalid");
  });
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  clearErrors();

  const nameInput = form.querySelector('[name="name"]');
  const emailInput = form.querySelector('[name="email"]');
  const typeSelect = form.querySelector('[name="type"]');
  const agreeInput = form.querySelector('[name="agree"]');
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  let isValid = true;

  if (name.length < 2) {
    showError(nameInput, "Введіть ім’я (мінімум 2 літери)");
    isValid = false;
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    showError(emailInput, "Введіть коректний email");
    isValid = false;
  }

  if (!agreeInput.checked) {
    showError(agreeInput, "Потрібна згода на обробку даних");
    isValid = false;
  }

  if (!isValid) {
    console.warn("Форму не надіслано: є помилки");
    return;
  }

  const message = document.createElement("div");
  message.className = "success";
  message.textContent = `Дякую, ${name}! Заявку на «${typeSelect.value}» зйомку отримано. Я зв’яжуся з вами за адресою ${email}.`;
  form.append(message);
  form.reset();
  console.log("Заявку прийнято від:", name);
});

// Помилка зникає, коли користувач починає вводити текст
form.addEventListener("input", function (event) {
  event.target.classList.remove("invalid");
  const error = event.target.parentElement.querySelector(".error");
  if (error) {
    error.remove();
  }
});

// ---------- 5. Темна тема (зміна стилів + localStorage) ----------
function applyTheme(isDark) {
  document.body.classList.toggle("dark", isDark);
  themeBtn.textContent = isDark ? "Світла тема" : "Темна тема";
}

themeBtn.addEventListener("click", function () {
  const isDark = !document.body.classList.contains("dark");
  applyTheme(isDark);
  try {
    localStorage.setItem("dark", isDark);
  } catch (e) {
    console.error("localStorage недоступний:", e.message);
  }
  console.log("Тема:", isDark ? "темна" : "світла");
});

try {
  applyTheme(localStorage.getItem("dark") === "true");
} catch (e) {
  console.error("localStorage недоступний:", e.message);
}

// ---------- 6. Мобільне меню-«бургер» (практична №9) ----------
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.classList.toggle("active", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
}

burger.addEventListener("click", function () {
  setMenu(!nav.classList.contains("open"));
});

// Після вибору пункту меню воно закривається
nav.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    setMenu(false);
  });
});

// Закриття клавішею Esc
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    setMenu(false);
  }
});

// Якщо екран став широким, меню повертається у звичайний вигляд
window.addEventListener("resize", function () {
  if (window.innerWidth > 767) {
    setMenu(false);
  }
});
