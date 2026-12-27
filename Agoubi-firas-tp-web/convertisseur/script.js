"use strict";

const unitsByCategory = {
  length: {
    label: "Longueur",
    units: [
      { id: "mm", label: "Millimètre (mm)", factor: 0.001 },
      { id: "cm", label: "Centimètre (cm)", factor: 0.01 },
      { id: "m", label: "Mètre (m)", factor: 1 },
      { id: "km", label: "Kilomètre (km)", factor: 1000 },
      { id: "in", label: "Pouce (in)", factor: 0.0254 },
      { id: "ft", label: "Pied (ft)", factor: 0.3048 }
    ],
    defaults: ["cm", "m"]
  },
  mass: {
    label: "Masse",
    units: [
      { id: "mg", label: "Milligramme (mg)", factor: 0.001 },
      { id: "g", label: "Gramme (g)", factor: 1 },
      { id: "kg", label: "Kilogramme (kg)", factor: 1000 },
      { id: "t", label: "Tonne (t)", factor: 1000000 },
      { id: "lb", label: "Livre (lb)", factor: 453.59237 }
    ],
    defaults: ["g", "kg"]
  },
  temperature: {
    label: "Température",
    units: [
      { id: "C", label: "Celsius (°C)" },
      { id: "F", label: "Fahrenheit (°F)" },
      { id: "K", label: "Kelvin (K)" }
    ],
    defaults: ["C", "F"]
  }
};

const categorySelect = document.getElementById("category");
const inputValue = document.getElementById("inputValue");
const fromUnit = document.getElementById("fromUnit");
const toUnit = document.getElementById("toUnit");
const inputUnit = document.getElementById("inputUnit");
const resultValue = document.getElementById("resultValue");
const resultUnit = document.getElementById("resultUnit");
const resultFormula = document.getElementById("resultFormula");
const inputError = document.getElementById("inputError");
const swapButton = document.getElementById("swapButton");
const clearButton = document.getElementById("clearButton");

function getUnit(category, unitId) {
  return unitsByCategory[category].units.find((unit) => unit.id === unitId);
}

function populateUnits(category, selectedUnits) {
  const units = unitsByCategory[category].units;

  [fromUnit, toUnit].forEach((select, index) => {
    select.replaceChildren();
    units.forEach((unit) => {
      const option = document.createElement("option");
      option.value = unit.id;
      option.textContent = unit.label;
      select.append(option);
    });
    select.value = selectedUnits[index];
  });
}

function formatNumber(value) {
  return new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 4,
    useGrouping: false
  }).format(value);
}

function parseInputValue(rawValue) {
  const normalized = rawValue.trim().replace(",", ".");
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(normalized)) {
    return null;
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

function toKelvin(value, unit) {
  switch (unit) {
    case "C":
      return value + 273.15;
    case "F":
      return (value + 459.67) * 5 / 9;
    case "K":
      return value;
    default:
      throw new Error(`Unité de température inconnue : ${unit}`);
  }
}

function fromKelvin(value, unit) {
  switch (unit) {
    case "C":
      return value - 273.15;
    case "F":
      return value * 9 / 5 - 459.67;
    case "K":
      return value;
    default:
      throw new Error(`Unité de température inconnue : ${unit}`);
  }
}

function convert(value, category, sourceId, targetId) {
  if (!Number.isFinite(value)) {
    throw new TypeError("La valeur doit être un nombre fini.");
  }

  if (category === "temperature") {
    const kelvin = toKelvin(value, sourceId);
    if (kelvin < 0) {
      throw new RangeError("La température ne peut pas être inférieure au zéro absolu.");
    }
    return fromKelvin(kelvin, targetId);
  }

  const source = getUnit(category, sourceId);
  const target = getUnit(category, targetId);
  if (!source || !target) {
    throw new Error("Unité de conversion inconnue.");
  }

  return value * source.factor / target.factor;
}

function clearError() {
  inputError.textContent = "";
  inputValue.removeAttribute("aria-invalid");
}

function showError(message) {
  inputError.textContent = message;
  inputValue.setAttribute("aria-invalid", "true");
  resultValue.textContent = "—";
  resultUnit.textContent = "";
  resultFormula.textContent = "";
}

function updateConversion() {
  clearError();

  const category = categorySelect.value;
  const sourceId = fromUnit.value;
  const targetId = toUnit.value;
  inputUnit.textContent = category === "temperature" ? `°${sourceId}` : sourceId;

  if (inputValue.value.trim() === "") {
    resultValue.textContent = "—";
    resultUnit.textContent = "";
    resultFormula.textContent = "Saisissez une valeur pour commencer.";
    return;
  }

  const value = parseInputValue(inputValue.value);
  if (value === null) {
    showError("Entrez un nombre valide, avec un point ou une virgule pour les décimales.");
    return;
  }

  try {
    const converted = convert(value, category, sourceId, targetId);
    if (!Number.isFinite(converted)) {
      showError("Cette conversion dépasse les limites numériques prises en charge.");
      return;
    }

    const sourceLabel = category === "temperature" ? `°${sourceId}` : sourceId;
    const targetLabel = category === "temperature" ? `°${targetId}` : targetId;
    const formattedValue = formatNumber(value);
    const formattedResult = formatNumber(converted);

    resultValue.textContent = formattedResult;
    resultUnit.textContent = targetLabel;
    resultFormula.textContent = `${formattedValue} ${sourceLabel} = ${formattedResult} ${targetLabel}`;
  } catch (error) {
    if (error instanceof RangeError) {
      showError(error.message);
      return;
    }
    throw error;
  }
}

function changeCategory() {
  const category = categorySelect.value;
  populateUnits(category, unitsByCategory[category].defaults);
  inputValue.value = "";
  updateConversion();
}

function swapUnits() {
  const previousSource = fromUnit.value;
  fromUnit.value = toUnit.value;
  toUnit.value = previousSource;
  updateConversion();
}

function clearForm() {
  inputValue.value = "";
  clearError();
  updateConversion();
  inputValue.focus();
}

function runConversionTests() {
  const checks = [
    ["same unit", convert(12.5, "length", "cm", "cm"), 12.5],
    ["length", convert(100, "length", "cm", "m"), 1],
    ["mass", convert(1000, "mass", "g", "kg"), 1],
    ["Celsius to Fahrenheit", convert(0, "temperature", "C", "F"), 32],
    ["Fahrenheit to Celsius", convert(32, "temperature", "F", "C"), 0]
  ];

  checks.forEach(([name, actual, expected]) => {
    if (Math.abs(actual - expected) > 1e-10) {
      throw new Error(`Échec du test « ${name} » : attendu ${expected}, obtenu ${actual}.`);
    }
  });

  let rejectedAbsoluteZero;
  try {
    convert(-273.16, "temperature", "C", "F");
  } catch (error) {
    rejectedAbsoluteZero = error instanceof RangeError;
  }
  if (!rejectedAbsoluteZero) {
    throw new Error("Échec du test du zéro absolu : une température invalide doit être refusée.");
  }

  console.info("Tests de conversion réussis.");
}

categorySelect.addEventListener("change", changeCategory);
inputValue.addEventListener("input", updateConversion);
fromUnit.addEventListener("change", updateConversion);
toUnit.addEventListener("change", updateConversion);
swapButton.addEventListener("click", swapUnits);
clearButton.addEventListener("click", clearForm);

populateUnits(categorySelect.value, unitsByCategory[categorySelect.value].defaults);
updateConversion();

if (new URLSearchParams(window.location.search).has("test")) {
  runConversionTests();
}
