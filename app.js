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

// Memory
function loadChores() {
  try {
    const saved = localStorage.getItem("todo-app");
    if (saved === null) {
      return ["Wash dishes", "Do laundry", "Go shopping"].map((text) => ({ text, done: false }));
    }
    const stored = JSON.parse(saved);
    if (Array.isArray(stored) && stored.every((chore) =>
      chore && typeof chore.text === "string" && chore.text.trim() &&
      typeof chore.done === "boolean"
    )) {
      return stored;
    }
  } catch {
    // An unreadable list starts empty.
  }
  return [];
}

function saveChores() {
  try {
    localStorage.setItem("todo-app", JSON.stringify(chores));
    memoryMessage.textContent = "";
  } catch {
    memoryMessage.textContent = "This browser couldn’t save your chores.";
  }
}

// Data
const chores = loadChores();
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
  const choresLeft = chores.filter((chore) => !chore.done).length;
  remaining.textContent = "All caught up!";
  if (choresLeft > 0) {
    remaining.textContent = choresLeft === 1 ? "1 chore left" : `${choresLeft} chores left`;
  }
  const visible = chores.filter((chore) =>
    currentFilter === "all" || chore.done === (currentFilter === "done")
  ).sort(compareChores);
  const emptyMessages = {
    all: "No chores yet. Add your first one above.",
    active: "",
    done: "Finished chores will show up here.",
  };
  empty.hidden = visible.length > 0;
  empty.textContent = emptyMessages[currentFilter];
  list.replaceChildren();

  for (const chore of visible) {
    const item = document.createElement("li");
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
      saveChores();
      const position = visible.indexOf(chore);
      render();
      focusChoreControl(position, "input");
    });
    urgent.addEventListener("click", () => {
      chore.urgent = chore.urgent !== true;
      saveChores();
      const updated = render();
      focusChoreControl(updated.indexOf(chore), ".urgent-toggle");
    });
    remove.addEventListener("click", () => {
      const index = chores.indexOf(chore);
      lastDeletion = { chore, index };
      chores.splice(index, 1);
      saveChores();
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
  saveChores();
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
  saveChores();
  choreInput.value = "";
  deadlineInput.value = "";
  hourInput.value = "08";
  minuteInput.value = "00";
  periodInput.value = "AM";
  showTimeStep(false);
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
render();
