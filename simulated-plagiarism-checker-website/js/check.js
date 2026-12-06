// === ПлагиаТек — Скрипт страницы проверки ===

document.addEventListener("DOMContentLoaded", () => {
  const textarea = document.querySelector("textarea.check-input");
  const charCount = document.getElementById("char-count");
  const wordCount = document.getElementById("word-count");
  const checkBtn = document.getElementById("check-btn");
  const progressWrapper = document.querySelector(".progress-wrapper");
  const progressFill = document.querySelector(".progress-fill");
  const progressText = document.querySelector(".progress-text");
  const fileInput = document.getElementById("file-input");

  if (!textarea) return;

  // Счетчик символов и слов
  function updateCounter() {
    const text = textarea.value;
    const chars = text.length;
    const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;

    if (charCount) charCount.textContent = chars.toLocaleString();
    if (wordCount) wordCount.textContent = words.toLocaleString();
  }

  textarea.addEventListener("input", updateCounter);
  updateCounter();

  // Загрузка файла (.txt через FileReader)
  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      if (file.type !== "text/plain" && !file.name.endsWith(".txt")) {
        alert("Поддерживаются только файлы .txt");
        fileInput.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        textarea.value = event.target.result;
        updateCounter();
      };
      reader.readAsText(file, "UTF-8");
    });
  }

  // Кнопка проверить
  if (checkBtn) {
    checkBtn.addEventListener("click", () => {
      const text = textarea.value.trim();

      if (text.length === 0) {
        alert("Пожалуйста, вставьте текст для проверки");
        textarea.focus();
        return;
      }

      if (text.length < 50) {
        alert("Для корректной проверки введите минимум 50 символов");
        textarea.focus();
        return;
      }

      // Сохраняем текст в localStorage
      try {
        localStorage.setItem("plagiatek_text", text);
        localStorage.setItem("plagiatek_checked_at", new Date().toISOString());
      } catch (err) {
        console.warn("localStorage недоступен", err);
      }

      // Анимация прогресс-бара
      checkBtn.disabled = true;
      checkBtn.textContent = "Проверка...";
      progressWrapper.style.display = "flex";

      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 12;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          progressFill.style.width = "100%";
          if (progressText) progressText.textContent = "Завершено";
          setTimeout(() => {
            window.location.href = "result.html";
          }, 600);
        } else {
          progressFill.style.width = progress + "%";
          if (progressText) progressText.textContent = Math.round(progress) + "%";
        }
      }, 150);
    });
  }
});