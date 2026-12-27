const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
  siteNav.classList.toggle("is-open", isOpen);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

const reservationForm = document.querySelector("#reservation-form");
const nameInput = document.querySelector("#guest-name");
const dateInput = document.querySelector("#booking-date");
const guestsInput = document.querySelector("#guest-count");
const formFeedback = document.querySelector("#form-feedback");
const today = new Date();
const todayString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

dateInput.min = todayString;

const fields = [
  { input: nameInput, error: document.querySelector("#name-error") },
  { input: dateInput, error: document.querySelector("#date-error") },
  { input: guestsInput, error: document.querySelector("#guests-error") }
];

function showFieldError(field, message) {
  field.error.textContent = message;
  field.input.setAttribute("aria-invalid", String(Boolean(message)));
}

reservationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formFeedback.textContent = "";

  const name = nameInput.value.trim();
  const bookingDate = dateInput.value;
  const guestCount = guestsInput.value.trim();
  const guestNumber = Number(guestCount);

  showFieldError(fields[0], name ? "" : "Veuillez indiquer votre nom.");
  showFieldError(
    fields[1],
    !bookingDate
      ? "Veuillez choisir une date."
      : bookingDate < todayString
        ? "La date ne peut pas être dans le passé."
        : ""
  );
  showFieldError(
    fields[2],
    !guestCount || !Number.isInteger(guestNumber) || guestNumber <= 0
      ? "Indiquez un nombre entier supérieur à zéro."
      : ""
  );

  const firstInvalidField = fields.find((field) => field.input.getAttribute("aria-invalid") === "true");
  if (firstInvalidField) {
    firstInvalidField.input.focus();
    return;
  }

  const formattedDate = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeZone: "UTC"
  }).format(new Date(`${bookingDate}T00:00:00Z`));
  formFeedback.textContent = `Merci ${name} ! Votre demande de démonstration pour ${guestNumber} personne${guestNumber > 1 ? "s" : ""}, le ${formattedDate}, est prête.`;
  reservationForm.reset();
  dateInput.min = todayString;
});

fields.forEach((field) => {
  field.input.addEventListener("input", () => {
    if (field.input.getAttribute("aria-invalid") === "true") {
      showFieldError(field, "");
    }
    formFeedback.textContent = "";
  });
});
