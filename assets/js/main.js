/* Bonjour, France — общий скрипт сайта */
(function () {
  "use strict";

  var CONTACT_EMAIL = "hello@bonjour-france.ru";

  /* ------------------------- Шапка и меню ------------------------- */
  var header = document.querySelector(".site-header");
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Открыть меню");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
  }

  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
    var toTop = document.querySelector(".to-top");
    if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------- Появление блоков --------------------- */
  var revealItems = document.querySelectorAll(".reveal");
  if (location.search.indexOf("noreveal") !== -1) {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  } else if ("IntersectionObserver" in window && revealItems.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* ------------------------- Лайтбокс ----------------------------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var currentIndex = 0;

  function renderLightbox(index) {
    if (!galleryItems.length || !lightboxImg) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentIndex];
    lightboxImg.src = item.getAttribute("data-full") || "";
    lightboxImg.alt = item.getAttribute("data-alt") || "";
    if (lightboxCaption) lightboxCaption.textContent = item.getAttribute("data-caption") || "";
  }

  if (lightbox && typeof lightbox.showModal === "function") {
    galleryItems.forEach(function (item, index) {
      item.addEventListener("click", function () {
        renderLightbox(index);
        lightbox.showModal();
      });
    });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener("close", function () {
      if (lightboxImg) lightboxImg.src = "";
      if (document.activeElement) document.activeElement.blur();
    });

    var closeBtn = lightbox.querySelector(".lightbox-close");
    var prevBtn = lightbox.querySelector(".lightbox-prev");
    var nextBtn = lightbox.querySelector(".lightbox-next");
    if (closeBtn) closeBtn.addEventListener("click", function () { lightbox.close(); });
    if (prevBtn) prevBtn.addEventListener("click", function () { renderLightbox(currentIndex - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { renderLightbox(currentIndex + 1); });

    document.addEventListener("keydown", function (event) {
      if (!lightbox.open) return;
      if (event.key === "ArrowRight") renderLightbox(currentIndex + 1);
      if (event.key === "ArrowLeft") renderLightbox(currentIndex - 1);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeNav();
  });

  /* ------------------------- Форма отзыва ------------------------- */
  var form = document.getElementById("feedback-form");
  if (form) {
    var status = document.getElementById("form-status");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (status) {
        status.classList.remove("is-error");
        status.textContent = "";
      }

      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var topic = form.elements.topic.value;
      var message = form.elements.message.value.trim();
      var consent = form.elements.consent.checked;

      if (!name || !email || !message || !consent) {
        if (status) {
          status.classList.add("is-error");
          status.textContent = "Пожалуйста, заполните имя, e-mail, сообщение и отметьте согласие.";
        }
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        if (status) {
          status.classList.add("is-error");
          status.textContent = "Похоже, в e-mail опечатка. Проверьте адрес.";
        }
        return;
      }

      var subject = "Отзыв с сайта Bonjour, France: " + topic;
      var body = "Имя: " + name + "\n" +
        "E-mail: " + email + "\n" +
        "Тема: " + topic + "\n\n" +
        message + "\n\n" +
        "— Отправлено с сайта Bonjour, France";

      window.location.href = "mailto:" + CONTACT_EMAIL +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

      if (status) {
        status.textContent = "Открываем почтовый клиент: проверьте черновик и отправьте письмо сами. " +
          "Адрес — " + CONTACT_EMAIL + ". Ничего не уходит автоматически.";
      }
    });
  }

  /* ------------------------- Мелочи ------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });
})();
