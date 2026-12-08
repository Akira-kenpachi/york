// Guarda as respostas entre as páginas usando o armazenamento do navegador.
const readPlan = () => {
  try { return JSON.parse(localStorage.getItem("aj1Plan") || "{}"); }
  catch { return {}; }
};
const savePlan = (data) => localStorage.setItem("aj1Plan", JSON.stringify(data));

const dreamButtons = document.querySelectorAll(".dream-card");
if (dreamButtons.length) {
  const current = readPlan();
  let selectedDream = current.dream || "Meu Futuro Tranquilo";
  dreamButtons.forEach(button => {
    button.classList.toggle("selected", button.dataset.dream === selectedDream);
    button.addEventListener("click", () => {
      selectedDream = button.dataset.dream;
      dreamButtons.forEach(item => item.classList.toggle("selected", item === button));
    });
  });

  document.getElementById("step1Form").addEventListener("submit", (event) => {
    event.preventDefault();
    const age = Number(document.getElementById("age").value);
    const contribution = Number(document.getElementById("contribution").value);
    const goal = Number(document.getElementById("goal").value);
    const error = document.getElementById("error1");
    if (age < 1 || age > 100 || contribution < 0 || contribution > age || goal <= 0) {
      error.textContent = "Confira os dados. A contribuição não pode ser maior que sua idade.";
      return;
    }
    savePlan({ ...readPlan(), dream: selectedDream, age, contribution, goal });
    window.location.href = "planejamento.html";
  });

  if (current.age) document.getElementById("age").value = current.age;
  if (current.contribution !== undefined) document.getElementById("contribution").value = current.contribution;
  if (current.goal) document.getElementById("goal").value = current.goal;
}

const nextButton = document.getElementById("goResults");
if (nextButton) {
  const plan = readPlan();
  const frequency = document.getElementById("frequency");
  if (plan.frequency) frequency.value = plan.frequency;
  nextButton.addEventListener("click", () => {
    const error = document.getElementById("error2");
    if (!frequency.value) {
      error.textContent = "Selecione uma frequência antes de continuar.";
      return;
    }
    savePlan({ ...readPlan(), frequency: frequency.value });
    window.location.href = "resultados.html";
  });
}

const results = document.getElementById("results");
if (results) {
  const plan = readPlan();
  if (!plan.age) {
    results.innerHTML = '<p class="muted">Não encontramos suas respostas. Volte ao início e preencha as etapas.</p>';
  } else {
    const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(plan.goal);
    const items = [
      ["Seu objetivo", plan.dream],
      ["Sua idade atual", `${plan.age} anos`],
      ["Tempo de contribuição", `${plan.contribution} anos`],
      ["Valor mensal desejado", `${money} por mês`],
      ["Frequência escolhida", plan.frequency || "Não informado"]
    ];
    results.innerHTML = items.map(([label, value]) =>
      `<article class="result-card"><small>${label}</small><strong>${value}</strong></article>`
    ).join("");
  }
}
