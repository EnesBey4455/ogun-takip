const GOAL_KEY = "ogun_takip_daily_goal";
const MEALS_KEY = "ogun_takip_meals";
const DEFAULT_GOAL = 2400;

function getGoal() {
  const saved = localStorage.getItem(GOAL_KEY);
  const parsed = Number(saved);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_GOAL;
}

function setGoal(goal) {
  localStorage.setItem(GOAL_KEY, String(goal));
}

function getMeals() {
  const saved = localStorage.getItem(MEALS_KEY);
  if (!saved) return [];
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setMeals(meals) {
  localStorage.setItem(MEALS_KEY, JSON.stringify(meals));
}

function addMeal(name, calories) {
  const meals = getMeals();
  meals.push({
    id: Date.now() + Math.floor(Math.random() * 1000),
    name: String(name).trim(),
    calories: Number(calories)
  });
  setMeals(meals);
}

function deleteMeal(id) {
  const meals = getMeals().filter((meal) => meal.id !== id);
  setMeals(meals);
  renderAll();
}

function renderStats() {
  const goalEl = document.getElementById("daily-goal");
  const consumedEl = document.getElementById("consumed-calories");
  const remainingEl = document.getElementById("remaining-calories");

  if (!goalEl || !consumedEl || !remainingEl) return;

  const goal = getGoal();
  const consumed = getMeals().reduce((sum, meal) => sum + Number(meal.calories || 0), 0);
  const remaining = goal - consumed;

  goalEl.textContent = `${goal} kcal`;
  consumedEl.textContent = `${consumed} kcal`;
  remainingEl.textContent = `${remaining} kcal`;
}

function renderMealList(containerId) {
  const listEl = document.getElementById(containerId);
  if (!listEl) return;

  const meals = getMeals();
  listEl.innerHTML = "";

  if (meals.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "meal-item";
    emptyLi.textContent = "Henüz kayıtlı öğün yok.";
    listEl.appendChild(emptyLi);
    return;
  }

  meals.forEach((meal) => {
    const li = document.createElement("li");
    li.className = "meal-item";

    const infoSpan = document.createElement("span");
    infoSpan.textContent = `${meal.name} - ${meal.calories} kcal`;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-danger";
    deleteBtn.textContent = "Sil";
    deleteBtn.addEventListener("click", () => deleteMeal(meal.id));

    li.appendChild(infoSpan);
    li.appendChild(deleteBtn);
    listEl.appendChild(li);
  });
}

function renderGoalInput() {
  const goalInput = document.getElementById("goal-input");
  if (!goalInput) return;
  goalInput.value = getGoal();
}

function renderAll() {
  renderStats();
  renderMealList("meal-list");
  renderMealList("all-meal-list");
  renderGoalInput();
}

function initApp() {
  renderAll();

  const quickMealForm = document.getElementById("quick-meal-form");
  if (quickMealForm && !quickMealForm.dataset.bound) {
    quickMealForm.dataset.bound = "true";
    quickMealForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("meal-name");
      const calInput = document.getElementById("meal-calories");
      if (!nameInput || !calInput) return;

      const nameVal = nameInput.value.trim();
      const calVal = Number(calInput.value);
      if (!nameVal || !Number.isFinite(calVal) || calVal <= 0) return;

      addMeal(nameVal, calVal);
      nameInput.value = "";
      calInput.value = "";
      renderAll();
    });
  }

  const goalForm = document.getElementById("goal-form");
  if (goalForm && !goalForm.dataset.bound) {
    goalForm.dataset.bound = "true";
    goalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const goalInput = document.getElementById("goal-input");
      if (!goalInput) return;

      const newGoal = Number(goalInput.value);
      if (!Number.isFinite(newGoal) || newGoal <= 0) return;

      setGoal(newGoal);
      renderAll();
    });
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm && !contactForm.dataset.bound) {
    contactForm.dataset.bound = "true";
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const statusEl = document.getElementById("contact-status");
      if (statusEl) {
        statusEl.textContent = "Mesajın alındı.";
      }
      contactForm.reset();
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}