const form = document.querySelector("#add-chore");
const choreInput = document.querySelector("#chore");
const filters = document.querySelector("#filters");
const remaining = document.querySelector("#remaining");
const empty = document.querySelector("#empty");
const list = document.querySelector("#chores");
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

// Display
function render() {
  const choresLeft = chores.filter((chore) => !chore.done).length;
  remaining.textContent = choresLeft === 1 ? "1 chore left" : `${choresLeft} chores left`;
  const visible = chores.filter((chore) =>
    currentFilter === "all" || chore.done === (currentFilter === "done")
  );
  const emptyMessages = {
    all: "No chores yet.",
    active: "No active chores.",
    done: "No done chores yet.",
  };
  empty.hidden = visible.length > 0;
  empty.textContent = emptyMessages[currentFilter];
  list.replaceChildren();

  for (const chore of visible) {
    const item = document.createElement("li");
    const label = document.createElement("label");
    const tick = document.createElement("input");
    tick.type = "checkbox";
    tick.checked = chore.done;
    const text = document.createElement("span");
    text.textContent = chore.text;
    label.append(tick, text);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${chore.text}`);
    item.append(label, remove);
    list.append(item);

    tick.addEventListener("change", () => {
      chore.done = tick.checked;
      saveChores();
      const position = visible.indexOf(chore);
      render();
      focusChoreControl(position, "input");
    });
    remove.addEventListener("click", () => {
      const position = visible.indexOf(chore);
      chores.splice(chores.indexOf(chore), 1);
      saveChores();
      render();
      focusChoreControl(position, "button");
    });
  }
}

function focusChoreControl(position, selector) {
  const item = list.children[Math.min(position, list.children.length - 1)];
  (item?.querySelector(selector) ?? choreInput).focus();
}

// Actions
function selectFilter(filter) {
  currentFilter = filter;
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
  render();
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
