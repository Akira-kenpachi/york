const storageKey = "meu-futuro-yoke";

const elements = {
  age: document.querySelector("#age"),
  contributionYears: document.querySelector("#contribution-years"),
  monthlyIncome: document.querySelector("#monthly-income"),
  annualRate: document.querySelector("#annual-rate"),
  profileForm: document.querySelector("#profile-form"),
  continueProfile: document.querySelector("#continue-profile"),
  finishPlan: document.querySelector("#finish-plan"),
  summaryAge: document.querySelector("#summary-age"),
  summaryIncome: document.querySelector("#summary-income"),
  summaryRate: document.querySelector("#summary-rate")
};

function readSavedPlan() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

function savePlan(plan) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(plan));
  } catch {
    // The planner remains usable when storage is unavailable.
  }
}

function parseCurrency(value) {
  return Number(
    String(value)
      .replace(/\s/g, "")
      .replace("R$", "")
      .replace(/\./g, "")
      .replace(",", ".")
  );
}

function formatCurrency(value) {
  if (!Number.isFinite(value)) return "Não informado";
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0
  });
}

function setInvalid(input, invalid) {
  const shell = input.closest(".input-shell");
  if (shell) shell.classList.toggle("invalid", invalid);
  input.setAttribute("aria-invalid", String(invalid));
}

function validateProfile() {
  const age = Number(elements.age.value);
  const income = parseCurrency(elements.monthlyIncome.value);
  const contributionYears = elements.contributionYears.value === ""
    ? 0
    : Number(elements.contributionYears.value);
  let valid = true;

  const ageValid = Number.isInteger(age) && age >= 18 && age <= 100;
  setInvalid(elements.age, !ageValid);
  valid &&= ageValid;

  const incomeValid = Number.isFinite(income) && income > 0;
  setInvalid(elements.monthlyIncome, !incomeValid);
  valid &&= incomeValid;

  const contributionValid =
    Number.isInteger(contributionYears) &&
    contributionYears >= 0 &&
    contributionYears <= 80 &&
    (!ageValid || contributionYears <= age);
  setInvalid(elements.contributionYears, !contributionValid);
  valid &&= contributionValid;

  if (!valid) {
    const firstInvalid = elements.profileForm.querySelector('[aria-invalid="true"]');
    firstInvalid?.focus();
  }
  return valid;
}

function validateAnnualRate() {
  const rate = Number(elements.annualRate.value);
  const valid = Number.isFinite(rate) && rate >= 0 && rate <= 100;
  setInvalid(elements.annualRate, !valid);
  if (!valid) elements.annualRate.focus();
  return valid;
}

function getPlan() {
  const objective = document.querySelector('input[name="objective"]:checked')?.value || "renda";
  return {
    age: Number(elements.age.value),
    contributionYears: Number(elements.contributionYears.value) || 0,
    monthlyIncome: parseCurrency(elements.monthlyIncome.value),
    objective,
    annualRate: Number(elements.annualRate.value) || 0
  };
}

function updateSummary() {
  const plan = getPlan();
  elements.summaryAge.textContent = plan.age ? `${plan.age} anos` : "—";
  elements.summaryIncome.textContent = formatCurrency(plan.monthlyIncome);
  elements.summaryRate.textContent = `${plan.annualRate}% ao ano`;
  savePlan(plan);
}

elements.continueProfile.addEventListener("click", () => {
  if (!validateProfile()) return;
  savePlan({ ...readSavedPlan(), ...getPlan() });
  document.querySelector("#screen-two").checked = true;
  document.querySelector(".step-two").scrollIntoView({ behavior: "smooth", block: "nearest" });
});

elements.profileForm.addEventListener("submit", event => {
  event.preventDefault();
  elements.continueProfile.click();
});

elements.finishPlan.addEventListener("click", () => {
  if (!validateProfile()) {
    document.querySelector("#screen-one").checked = true;
    return;
  }
  if (!validateAnnualRate()) return;
  updateSummary();
  document.querySelector("#screen-success").checked = true;
  document.querySelector(".step-success").scrollIntoView({ behavior: "smooth", block: "nearest" });
});

[elements.age, elements.contributionYears, elements.monthlyIncome].forEach(input => {
  input.addEventListener("input", () => setInvalid(input, false));
});

elements.annualRate.addEventListener("input", () => setInvalid(elements.annualRate, false));

elements.monthlyIncome.addEventListener("blur", event => {
  const value = parseCurrency(event.target.value);
  if (Number.isFinite(value) && value > 0) {
    event.target.value = value.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
});

document.querySelectorAll('input[name="screen"]').forEach(control => {
  control.addEventListener("change", () => {
    if (control.id === "screen-success") updateSummary();
  });
});

document.querySelectorAll(".benefit[data-objective]").forEach(card => {
  card.addEventListener("click", () => {
    const objective = card.dataset.objective;
    const objectiveInput = document.querySelector(`input[name="objective"][value="${objective}"]`);
    if (objectiveInput) objectiveInput.checked = true;

    document.querySelectorAll(".benefit").forEach(item => item.classList.remove("active"));
    card.classList.add("active");
    savePlan({ ...readSavedPlan(), objective });

    if (document.querySelector("#screen-one").checked) {
      document.querySelector("#age")?.focus();
    } else {
      document.querySelector(".step-two")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
});

document.querySelectorAll('input[name="objective"]').forEach(option => {
  option.addEventListener("change", () => {
    document.querySelectorAll(".benefit").forEach(card => {
      card.classList.toggle("active", card.dataset.objective === option.value);
    });
  });
});

const saved = readSavedPlan();
if (saved.age) elements.age.value = saved.age;
if (saved.contributionYears) elements.contributionYears.value = saved.contributionYears;
if (saved.monthlyIncome) elements.monthlyIncome.value = saved.monthlyIncome.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
if (saved.annualRate !== undefined) elements.annualRate.value = saved.annualRate;
if (saved.objective) {
  const objective = document.querySelector(`input[name="objective"][value="${saved.objective}"]`);
  if (objective) {
    objective.checked = true;
    document.querySelectorAll(".benefit").forEach(card => {
      card.classList.toggle("active", card.dataset.objective === saved.objective);
    });
  }
}
