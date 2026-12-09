const form = document.querySelector("#add-chore");
const choreInput = document.querySelector("#chore");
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

// Display
function render() {
  const choresLeft = chores.filter((chore) => !chore.done).length;
  remaining.textContent = "All caught up!";
  if (choresLeft > 0) {
    remaining.textContent = choresLeft === 1 ? "1 chore left" : `${choresLeft} chores left`;
  }
  const visible = chores.filter((chore) =>
    currentFilter === "all" || chore.done === (currentFilter === "done")
  ).sort((first, second) => Number(second.urgent === true) - Number(first.urgent === true));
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
    text.textContent = chore.text;
    label.append(tick, text);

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
  chores.push({ text, done: false });
  saveChores();
  choreInput.value = "";
  selectFilter(currentFilter === "done" ? "all" : currentFilter);
  choreInput.focus();
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (button) {
    selectFilter(button.dataset.filter);
  }
});

render();
