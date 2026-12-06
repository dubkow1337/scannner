// === ПлагиаТек — Основной скрипт ===

document.addEventListener("DOMContentLoaded", () => {
  // Мобильное меню
  const navMobileBtn = document.querySelector(".nav-mobile-btn");
  const navLinks = document.querySelector(".nav-links");

  if (navMobileBtn && navLinks) {
    navMobileBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navMobileBtn.setAttribute("aria-expanded", isOpen);
    });

    // Закрыть меню при клике на ссылку
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navMobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Плавная прокрутка для якорей
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Анимация появления карточек при скролле (IntersectionObserver)
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("fade-in");
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll(".card, .pricing-card, .team-card, .stat-item").forEach((el) => {
    observer.observe(el);
  });

  // Активная ссылка в навигации в зависимости от текущей страницы
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const linkPage = link.getAttribute("href");
    if (linkPage && currentPage.includes(linkPage)) {
      link.style.color = "var(--primary)";
      link.style.fontWeight = "600";
    }
  });
});