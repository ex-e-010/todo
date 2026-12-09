const form = document.querySelector("#add-chore");
const choreInput = document.querySelector("#chore");
const deadlineInput = document.querySelector("#deadline");
const dateStep = document.querySelector("#date-step");
const timeStep = document.querySelector("#time-step");
const nextTime = document.querySelector("#next-time");
const backDate = document.querySelector("#back-date");
const hourInput = document.querySelector("#due-hour");
const minuteInput = document.querySelector("#due-minute");
const periodInput = document.querySelector("#due-period");
const dial = document.querySelector("#clock-dial");
const hand = document.querySelector("#clock-hand");
const timeError = document.querySelector("#time-error");
const addButton = document.querySelector("#add-button");
const filters = document.querySelector("#filters");
const remaining = document.querySelector("#remaining");
const empty = document.querySelector("#empty");
const list = document.querySelector("#chores");
const undoNotice = document.querySelector("#undo-delete");
const undoButton = document.querySelector("#undo");
const memoryMessage = document.querySelector("#memory-message");
const categoryList = document.querySelector("#categories");
const addCategory = document.querySelector("#add-category");
const categoryForm = document.querySelector("#category-form");
const categoryName = document.querySelector("#category-name");
const newCategoryColour = document.querySelector("#new-category-colour");
const categoryError = document.querySelector("#category-error");
const editCategory = document.querySelector("#edit-category");
const categoryColour = document.querySelector("#category-colour");
const choreCategoryField = document.querySelector("#chore-category-field");
const choreCategory = document.querySelector("#chore-category");

// Memory
function loadData() {
  try {
    const saved = localStorage.getItem("todo-app");
    if (saved === null) {
      const chores = ["Wash dishes", "Do laundry", "Go shopping"].map((text) => ({ text, done: false }));
      return { chores, categories: [] };
    }
    const stored = JSON.parse(saved);
    const chores = Array.isArray(stored) ? stored : stored?.chores;
    const categories = Array.isArray(stored?.categories) ? stored.categories : [];
    if (Array.isArray(chores) && chores.every((chore) =>
      chore && typeof chore.text === "string" && chore.text.trim() &&
      typeof chore.done === "boolean"
    )) {
      return {
        chores,
        categories: categories.filter((category) =>
          typeof category?.name === "string" && category.name.trim() &&
          /^#[\da-f]{6}$/i.test(category.colour)
        ),
      };
    }
  } catch {
    // An unreadable list starts empty.
  }
  return { chores: [], categories: [] };
}

function saveData() {
  try {
    localStorage.setItem("todo-app", JSON.stringify({ chores, categories }));
    memoryMessage.textContent = "";
  } catch {
    memoryMessage.textContent = "This browser couldn’t save your chores or tabs.";
  }
}

// Data
const { chores, categories } = loadData();
let currentCategory = "";
let currentFilter = "all";
let lastDeletion = null;

function deadlineTimestamp(chore) {
  // Read the saved date and time as written, regardless of the device’s time zone.
  return typeof chore.deadline === "string" ? Date.parse(chore.deadline + "Z") : NaN;
}

function compareChores(first, second) {
  const urgencyOrder = Number(second.urgent === true) - Number(first.urgent === true);
  if (urgencyOrder !== 0 || first.urgent === true) {
    return urgencyOrder;
  }
  const firstDue = deadlineTimestamp(first);
  const secondDue = deadlineTimestamp(second);
  const noDeadline = Number.MAX_SAFE_INTEGER;
  return (Number.isFinite(firstDue) ? firstDue : noDeadline) -
    (Number.isFinite(secondDue) ? secondDue : noDeadline);
}

// Display
function tabTextColour(colour) {
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(colour.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  return luminance > 0.179 ? "#000000" : "#ffffff";
}

function renderCategories() {
  categoryList.replaceChildren();
  choreCategory.replaceChildren(new Option("No category", ""));
  for (const category of [{ name: "All chores", colour: "" }, ...categories]) {
    const name = category.colour ? category.name : "";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = category.name;
    button.setAttribute("aria-pressed", String(name === currentCategory));
    if (category.colour) {
      button.style.setProperty("--tab-colour", category.colour);
      button.style.setProperty("--tab-text", tabTextColour(category.colour));
      choreCategory.append(new Option(name, name));
    }
    button.addEventListener("click", () => selectCategory(name).focus());
    categoryList.append(button);
  }
  choreCategoryField.hidden = categories.length === 0;
  choreCategory.value = currentCategory;
  const selected = categories.find((category) => category.name === currentCategory);
  editCategory.hidden = !selected;
  if (selected) {
    categoryColour.value = selected.colour;
  }
}

function selectCategory(name) {
  currentCategory = name;
  renderCategories();
  render();
  return categoryList.querySelector('[aria-pressed="true"]');
}

const deadlineFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

const clockNumbers = [];
let clockUnit = "hour";
const twoDigits = (value) => String(value).padStart(2, "0");

function updateClock() {
  const choosingHour = clockUnit === "hour";
  const field = choosingHour ? hourInput : minuteInput;
  const value = Number(field.value);
  const valid = /^\d{1,2}$/.test(field.value) &&
    (choosingHour ? value >= 1 && value <= 12 : value <= 59);
  dial.setAttribute("aria-label", choosingHour ? "Choose an hour" : "Choose minutes");
  hand.hidden = !valid;
  hand.style.setProperty("--hand-angle", `${value * (choosingHour ? 30 : 6)}deg`);
  clockNumbers.forEach((button, index) => {
    const number = choosingHour ? index || 12 : index * 5;
    button.textContent = choosingHour ? String(number) : twoDigits(number);
    button.value = number;
    button.setAttribute("aria-pressed", String(valid && value === number));
  });
}

function showTimeStep(showTime) {
  dateStep.hidden = showTime;
  timeStep.hidden = !showTime;
  nextTime.hidden = !deadlineInput.value;
  addButton.hidden = Boolean(deadlineInput.value);
  timeError.textContent = "";
}

function render() {
  const categoryChores = currentCategory
    ? chores.filter((chore) => chore.category === currentCategory)
    : chores;
  const choresLeft = categoryChores.filter((chore) => !chore.done).length;
  remaining.textContent = "All caught up!";
  if (choresLeft > 0) {
    remaining.textContent = choresLeft === 1 ? "1 chore left" : `${choresLeft} chores left`;
  }
  const visible = categoryChores.filter((chore) =>
    currentFilter === "all" || chore.done === (currentFilter === "done")
  ).sort(compareChores);
  const emptyMessages = {
    all: "No chores yet. Add your first one above.",
    active: "",
    done: "Finished chores will show up here.",
  };
  empty.hidden = visible.length > 0;
  empty.textContent = currentCategory && categoryChores.length === 0
    ? `No chores in ${currentCategory} yet. Add one above.`
    : emptyMessages[currentFilter];
  list.replaceChildren();

  for (const chore of visible) {
    const item = document.createElement("li");
    const category = categories.find(({ name }) => name === chore.category);
    if (category) {
      item.className = "category-chore";
      item.style.setProperty("--tab-colour", category.colour);
      item.style.setProperty("--tab-text", tabTextColour(category.colour));
    }
    if (chore.urgent === true) {
      const banner = document.createElement("strong");
      banner.className = "urgent-banner";
      banner.textContent = "Urgent";
      item.append(banner);
    }
    const label = document.createElement("label");
    const tick = document.createElement("input");
    tick.type = "checkbox";
    tick.checked = chore.done;
    const text = document.createElement("span");
    text.className = "chore-name";
    text.textContent = chore.text;
    const details = document.createElement("span");
    const due = deadlineTimestamp(chore);
    if (Number.isFinite(due)) {
      const deadline = document.createElement("time");
      deadline.className = "chore-deadline";
      deadline.dateTime = chore.deadline;
      deadline.textContent = `Due ${deadlineFormat.format(due)}`;
      details.append(deadline);
    }
    details.append(text);
    if (category && !currentCategory) {
      const categoryLabel = document.createElement("span");
      categoryLabel.className = "chore-category-label";
      categoryLabel.textContent = category.name;
      details.append(categoryLabel);
    }
    label.append(tick, details);

    const actions = document.createElement("div");
    actions.className = "chore-actions";
    const urgent = document.createElement("button");
    urgent.type = "button";
    urgent.className = "urgent-toggle";
    urgent.textContent = "Urgent";
    urgent.setAttribute("aria-label", `Urgent: ${chore.text}`);
    urgent.setAttribute("aria-pressed", String(chore.urgent === true));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${chore.text}`);
    actions.append(urgent, remove);
    item.append(label, actions);
    list.append(item);

    tick.addEventListener("change", () => {
      chore.done = tick.checked;
      saveData();
      const position = visible.indexOf(chore);
      render();
      focusChoreControl(position, "input");
    });
    urgent.addEventListener("click", () => {
      chore.urgent = chore.urgent !== true;
      saveData();
      const updated = render();
      focusChoreControl(updated.indexOf(chore), ".urgent-toggle");
    });
    remove.addEventListener("click", () => {
      const index = chores.indexOf(chore);
      lastDeletion = { chore, index };
      chores.splice(index, 1);
      saveData();
      render();
      undoNotice.hidden = false;
      undoButton.focus();
    });
  }
  return visible;
}

function focusChoreControl(position, selector) {
  const item = list.children[Math.min(position, list.children.length - 1)];
  (item?.querySelector(selector) ?? choreInput).focus();
}

// Actions
addCategory.addEventListener("click", () => {
  categoryForm.hidden = !categoryForm.hidden;
  addCategory.setAttribute("aria-expanded", String(!categoryForm.hidden));
  if (!categoryForm.hidden) {
    categoryName.focus();
  }
});

categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = categoryName.value.trim();
  if (!name || ["All chores", ...categories.map((category) => category.name)]
    .some((used) => used.toLowerCase() === name.toLowerCase())) {
    categoryError.textContent = "Enter a new tab name.";
    categoryName.focus();
    return;
  }
  categories.push({ name, colour: newCategoryColour.value });
  saveData();
  categoryForm.reset();
  categoryForm.hidden = true;
  addCategory.setAttribute("aria-expanded", "false");
  categoryError.textContent = "";
  selectCategory(name).focus();
});

categoryColour.addEventListener("change", () => {
  const selected = categories.find((category) => category.name === currentCategory);
  selected.colour = categoryColour.value;
  saveData();
  renderCategories();
  render();
});

for (let index = 0; index < 12; index += 1) {
  const angle = index * Math.PI / 6;
  const button = document.createElement("button");
  button.type = "button";
  button.style.left = `${50 + 39 * Math.sin(angle)}%`;
  button.style.top = `${50 - 39 * Math.cos(angle)}%`;
  button.addEventListener("click", () => {
    if (clockUnit === "hour") {
      hourInput.value = twoDigits(button.value);
      clockUnit = "minute";
      minuteInput.focus();
    } else {
      minuteInput.value = twoDigits(button.value);
    }
    timeError.textContent = "";
    updateClock();
  });
  clockNumbers.push(button);
  dial.append(button);
}

for (const [field, unit] of [[hourInput, "hour"], [minuteInput, "minute"]]) {
  field.addEventListener("focus", () => {
    clockUnit = unit;
    updateClock();
  });
  field.addEventListener("input", () => {
    timeError.textContent = "";
    updateClock();
  });
}

deadlineInput.addEventListener("input", () => showTimeStep(false));
nextTime.addEventListener("click", () => {
  showTimeStep(true);
  clockUnit = "hour";
  updateClock();
  backDate.focus();
});
backDate.addEventListener("click", () => {
  showTimeStep(false);
  deadlineInput.focus();
});

undoButton.addEventListener("click", () => {
  const { chore, index } = lastDeletion;
  chores.splice(index, 0, chore);
  lastDeletion = null;
  undoNotice.hidden = true;
  saveData();
  if (currentCategory && chore.category !== currentCategory) {
    selectCategory("");
  }
  const visible = selectFilter("all");
  focusChoreControl(visible.indexOf(chore), "input");
});

function selectFilter(filter) {
  currentFilter = filter;
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
  return render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = choreInput.value.trim();
  if (!text) {
    choreInput.value = "";
    choreInput.reportValidity();
    return;
  }
  const chore = { text, done: false };
  if (choreCategory.value) {
    chore.category = choreCategory.value;
  }
  if (deadlineInput.value) {
    if (timeStep.hidden) {
      nextTime.click();
      return;
    }
    const hour = Number(hourInput.value);
    const minute = Number(minuteInput.value);
    if (!/^\d{1,2}$/.test(hourInput.value) || hour < 1 || hour > 12) {
      timeError.textContent = "Choose an hour from 1 to 12.";
      hourInput.focus();
      return;
    }
    if (!/^\d{1,2}$/.test(minuteInput.value) || minute > 59) {
      timeError.textContent = "Choose minutes from 00 to 59.";
      minuteInput.focus();
      return;
    }
    const hour24 = hour % 12 + (periodInput.value === "PM" ? 12 : 0);
    chore.deadline = `${deadlineInput.value}T${twoDigits(hour24)}:${twoDigits(minute)}`;
  }
  chores.push(chore);
  saveData();
  choreInput.value = "";
  deadlineInput.value = "";
  hourInput.value = "08";
  minuteInput.value = "00";
  periodInput.value = "AM";
  showTimeStep(false);
  if (currentCategory && chore.category !== currentCategory) {
    selectCategory(chore.category || "");
  }
  selectFilter(currentFilter === "done" ? "all" : currentFilter);
  choreInput.focus();
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (button) {
    selectFilter(button.dataset.filter);
  }
});

showTimeStep(false);
renderCategories();
render();
