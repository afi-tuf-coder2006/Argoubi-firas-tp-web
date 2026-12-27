const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = themeToggle.querySelector(".theme-icon");
const themeLabel = themeToggle.querySelector(".theme-label");
const backToTopButton = document.querySelector("#back-to-top");
const contactForm = document.querySelector("#contact-form");

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-theme");
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeIcon.textContent = isDark ? "☀" : "☾";
  themeLabel.textContent = isDark ? "Mode clair" : "Mode sombre";
});

function updateBackToTopVisibility() {
  backToTopButton.classList.toggle("is-visible", window.scrollY > 400);
}

window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
updateBackToTopVisibility();

backToTopButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const fieldRules = {
  name: {
    input: document.querySelector("#name"),
    error: document.querySelector("#name-error"),
    message: "Veuillez saisir votre nom."
  },
  email: {
    input: document.querySelector("#email"),
    error: document.querySelector("#email-error"),
    message: "Veuillez saisir une adresse e-mail valide."
  },
  message: {
    input: document.querySelector("#message"),
    error: document.querySelector("#message-error"),
    message: "Veuillez saisir un message."
  }
};

function showFieldError(field, message) {
  field.error.textContent = message;
  field.input.setAttribute("aria-invalid", String(Boolean(message)));
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = fieldRules.name.input.value.trim();
  const email = fieldRules.email.input.value.trim();
  const message = fieldRules.message.input.value.trim();
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  showFieldError(fieldRules.name, name ? "" : fieldRules.name.message);
  showFieldError(fieldRules.email, isEmailValid ? "" : fieldRules.email.message);
  showFieldError(fieldRules.message, message ? "" : fieldRules.message.message);

  const isFormValid = Boolean(name && isEmailValid && message);
  const formSuccess = document.querySelector("#form-success");
  formSuccess.textContent = isFormValid
    ? "Formulaire valide."
    : "";

  if (!isFormValid) {
    const firstInvalidField = contactForm.querySelector('[aria-invalid="true"]');
    firstInvalidField.focus();
  }
});

Object.values(fieldRules).forEach((field) => {
  field.input.addEventListener("input", () => {
    if (field.input.value.trim()) {
      showFieldError(field, "");
    }
    document.querySelector("#form-success").textContent = "";
  });
});
