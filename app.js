console.log("app.js loaded");
const xpDisplay = document.getElementById("xp");

let totalXP = Number(localStorage.getItem("totalXP")) || 0;
let progress = JSON.parse(localStorage.getItem("progress")) || {};
let monthXP = Number(localStorage.getItem("monthXP")) || 0;
let stats = JSON.parse(localStorage.getItem("stats")) || { completions:  {} };
let dayLog = JSON.parse(localStorage.getItem("dayLog")) || {};
let monthDone = JSON.parse(localStorage.getItem("monthDone")) || {};
let rewards = JSON.parse(localStorage.getItem("rewards")) || [];

const oldDoneIds = localStorage.getItem("doneIds");
if (oldDoneIds) {
  JSON.parse(oldDoneIds).forEach(function (id) {
    progress[id] = 1;
  });
  localStorage.removeItem("doneIds");
  save();
}

const habits = [
  { id: "exercise", name: "Exercise", desc: "Walk or run 5 miles", xp: 50, days: [1, 2, 3, 4, 5], color: "#ff4d5a", names: ["Boots Laced", "Iron Legs", "Marathon Month", "Pathfinder", "Centurion Stride"] },
  { id: "coding", name: "Coding", desc: "Study coding exercises", xp: 30, days: [0, 1, 2, 3, 4, 5, 6], color: "#5c86ff", names: ["Hello, World", "Bug Hunter", "Commit Streak", "Full-Stack Apprentice", "Job-Ready Dev"] },
  { id: "jobs", name: "Jobs", desc: "Apply for jobs", xp: 20, days: [1, 2, 3, 4, 5], color: "#ffb020", names: ["Getting Started", "Building Momentum", "Steady Habit", "Going Strong", "Mastery"] },
  { id: "reading", name: "Reading", desc: "Read one chapter of a book", xp: 10, days: [0, 1, 2, 3, 4, 5, 6], color: "#2ee07f", names: ["Chapter One", "Bookworm", "Half a Tome", "Deep Reader", "Lorekeeper"] },
];


const MAX_LEVEL = 100;
const MILESTONES = [3, 7, 14, 21, 28];


function xpToNext(level) {
  return 100 + level * 4;
}



const titles = [
  {minLevel: 50, name: "Master"},
  {minLevel: 25, name: "Veteran"},
  {minLevel: 10, name: "Adept"},
  {minLevel: 5, name: "Apprentice"},
  {minLevel: 1, name: "Novice"}

];

const today = new Date().toDateString();
const lastDate = localStorage.getItem("lastDate");

if (lastDate !== today) {
  progress = {};
  localStorage.setItem("lastDate", today);
  save();

}


function save() {
  localStorage.setItem("totalXP", totalXP);
  localStorage.setItem("monthXP", monthXP);
  localStorage.setItem("progress", JSON.stringify(progress));
  localStorage.setItem("stats", JSON.stringify(stats));
  localStorage.setItem("dayLog", JSON.stringify(dayLog));
  localStorage.setItem("monthDone", JSON.stringify(monthDone));
  localStorage.setItem("rewards", JSON.stringify(rewards));
  
}

xpDisplay.textContent = totalXP;

const now = new Date();
const monthKey = now.getFullYear() + "-" + (now.getMonth() + 1);
const lastMonth = localStorage.getItem("lastMonth");

if (lastMonth !== monthKey) {
  monthXP = 0;
  monthDone = {};
  localStorage.setItem("lastMonth", monthKey);
  save();
}

function getLevelInfo(totalXP) {
  let level = 1;
  let xpLeft = totalXP;

  while (level < MAX_LEVEL && xpLeft >= xpToNext(level)) {
    xpLeft = xpLeft - xpToNext(level);
    level = level + 1;
  }

  return {level: level, xpIntoLevel: xpLeft, xpNeeded: xpToNext(level)};

}

function renderStats() {
  const list = document.getElementById("stats-list");
  list.innerHTML = "";
  let totalCompletions = 0;

  habits.forEach(function (habit) {
    const count = stats.completions[habit.id] || 0;
    totalCompletions = totalCompletions + count;

    const li = document.createElement("li");
    if (count === 1) {
      li.textContent = habit.name + ": " + count + " time";
    } else {
      li.textContent = habit.name + ": " + count + " times";
    }
    list.appendChild(li);
  });

  document.getElementById("total-completions").textContent = totalCompletions;
}

function getTodayXP() {
  let sum = 0;
  habits.forEach(function (habit) {
    sum = sum + (progress[habit.id] || 0) * habit.xp;
  });
  return sum;
}

function renderWeek() {
  const strip = document.getElementById("week-strip");
  strip.innerHTML = "";

  const letters = ["S", "M", "T", "W", "T", "F", "S"];
  const start = new Date();
  start.setDate(start.getDate() - start.getDay());

  for (let i = 0; i < 7; i++) {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    const ratio = dayLog[day.toDateString()] || 0;

    const box = document.createElement("div");
    box.className = "week-day";
    box.textContent = letters[i];

    if (ratio >= 1) {
      box.classList.add("full");
    } else if (ratio > 0) {
      box.classList.add("part");
    }
    if (day.toDateString() === today) {
      box.classList.add("today");
    }

    strip.appendChild(box);
  }
}

function getStreak() {
  let streak = 0;
  const day = new Date();

  if ((dayLog[day.toDateString()] || 0) < 1) {
    day.setDate(day.getDate() - 1);
  }

  while ((dayLog[day.toDateString()] || 0) >= 1) {
    streak = streak + 1;
    day.setDate(day.getDate() - 1);
  }

  return streak;
}

function renderTree() {
  const treeList = document.getElementById("tree-list");
  treeList.innerHTML = "";
  document.getElementById("tree-level").textContent = "LEVEL " + getLevelInfo(totalXP).level;
  document.getElementById("tree-count").textContent =
    "(" + habits.length + (habits.length === 1 ? " habit)" : " habits)");

  habits.forEach(function (habit) {
    const done = monthDone[habit.id] || 0;

    const column = document.createElement("div");
    column.className = "tree-column";
    column.style.setProperty("--c", habit.color);

    const name = document.createElement("h3");
    name.textContent = habit.name;
    column.appendChild(name);

    const total = document.createElement("div");
    total.className = "tree-total";
    total.textContent = Math.floor(done);
    column.appendChild(total);

    MILESTONES.slice().reverse().forEach(function (goal) {
      const step = document.createElement("div");
      step.className = "tree-step";

      const node = document.createElement("div");
      node.className = "tree-node";
      node.textContent = goal;
      node.classList.toggle("unlocked", done >= goal);
      step.appendChild(node);

      const label = document.createElement("div");
      label.className = "tree-name";
      label.textContent = habit.names[MILESTONES.indexOf(goal)];
      step.appendChild(label);

      column.appendChild(step);
    });

    const next = MILESTONES.find(function (goal) {
      return done < goal;
    });
    const togo = document.createElement("div");
    togo.className = "tree-togo";
    togo.textContent = next === undefined ? "MAXED" : (next - Math.floor(done)) + " TO GO";
    column.appendChild(togo);

    treeList.appendChild(column);
  });
}

function renderRewards() {
  const list = document.getElementById("rewards-list");
  list.innerHTML = "";
  if (rewards.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No rewards yet. Add one above!";
    list.appendChild(empty);
    return;
  }
  const currentLevel = getLevelInfo(totalXP).level;

  rewards.forEach(function (reward, index) {
    const li = document.createElement("li");
    li.className = "reward";
    li.classList.toggle("unlocked", currentLevel >= reward.level);

    const text = document.createElement("span");
    text.textContent = "Level " + reward.level + ": " + reward.text;
    li.appendChild(text);

    const remove = document.createElement("button");
    remove.textContent = "x";
    remove.addEventListener("click", function () {
      rewards.splice(index, 1);
      save();
      renderRewards();
    });
    li.appendChild(remove);

    list.appendChild(li);
  });
}


function updateDisplay() {
  const info = getLevelInfo(totalXP);
  const percent = (info.xpIntoLevel / info.xpNeeded) * 100;

  document.getElementById("title").textContent = getTitle(info.level);
  document.getElementById("level").textContent = info.level;
  document.title = "Skill Sheet - Level " + info.level;
  document.getElementById("xp-fill").style.width = percent + "%";
  document.getElementById("month-xp").textContent = monthXP;
  
   const activeToday = habits.filter(function (habit) {
    return habit.days.includes(new Date().getDay());
  });
  const clearedToday = activeToday.filter(function (habit) {
    return (progress[habit.id] || 0) >= 1;
  });
    const todayText = document.getElementById("today-progress");
  const perfect = clearedToday.length === activeToday.length;
  todayText.classList.toggle("perfect", perfect);

  if (activeToday.length > 0) {
    dayLog[today] = clearedToday.length / activeToday.length;
    save();
  }

  if (perfect) {
    todayText.textContent = "Perfect day! All " + activeToday.length + " habits cleared";
  } else {
    todayText.textContent = clearedToday.length + " of " + activeToday.length + " habits cleared today";
  }


  if (info.level >= MAX_LEVEL) {
    document.getElementById("xp-progress").textContent = "MAX LEVEL";
    document.getElementById("xp-fill").style.width = "100%";
  } else {
    document.getElementById("xp-progress").textContent = info.xpIntoLevel + " / " + info.xpNeeded + " XP to next level";
  }


  const todayXpDisplay = document.getElementById("today-xp");
  todayXpDisplay.textContent = getTodayXP();
  renderWeek();

  const streakDisplay = document.getElementById("streak");
  const streakNow = getStreak();
  streakDisplay.textContent = streakNow >= 3 ? streakNow + " 🔥" : streakNow;

  renderTree();

  renderRewards();
  renderStats();

}

updateDisplay();

const habitList = document.getElementById("habit-list");

function showLevelUp(level) {
  const banner = document.getElementById("level-up");
  banner.textContent = "LEVEL UP! You reached level " + level;
  banner.classList.add("show");

  setTimeout(function () {
    banner.classList.remove("show");
  }, 3000);
}

function setAmount(habit, newAmount) {
  const oldAmount = progress[habit.id] || 0;
  const change = newAmount - oldAmount;

  const levelBefore = getLevelInfo(totalXP).level;
  progress[habit.id] = newAmount;
  totalXP = totalXP + change * habit.xp;
  monthXP = monthXP + change * habit.xp;
  const levelAfter = getLevelInfo(totalXP).level;
  if (levelAfter > levelBefore) {
    showLevelUp(levelAfter);
  }
  stats.completions[habit.id] = Math.max((stats.completions[habit.id] || 0) + change, 0);
  monthDone[habit.id] = Math.max((monthDone[habit.id] || 0) + change, 0);

  xpDisplay.textContent = totalXP;
  save();
  renderHabits();
  updateDisplay();
}

function makeRing(fraction) {
  const svgNS = "http://www.w3.org/2000/svg";
  const radius = 24;
  const circumference = 2 * Math.PI * radius;

  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 56 56");
  svg.setAttribute("class", "ring");

  const track = document.createElementNS(svgNS, "circle");
  track.setAttribute("cx", "28");
  track.setAttribute("cy", "28");
  track.setAttribute("r", radius);
  track.setAttribute("class", "ring-track");
  svg.appendChild(track);

  const fill = document.createElementNS(svgNS, "circle");
  fill.setAttribute("cx", "28");
  fill.setAttribute("cy", "28");
  fill.setAttribute("r", radius);
  fill.setAttribute("class", "ring-fill");
  fill.setAttribute("stroke-dasharray", circumference);
  fill.setAttribute("stroke-dashoffset", circumference * (1 - Math.min(fraction, 1)));
  svg.appendChild(fill);

  const label = document.createElementNS(svgNS, "text");
  label.setAttribute("x", "28");
  label.setAttribute("y", "28");
  label.setAttribute("class", "ring-text");
  label.textContent = fraction;
  svg.appendChild(label);

  svg.classList.toggle("full", fraction >= 1);

  return svg;
}
function renderHabits() {
  habitList.innerHTML = "";
  const todayNumber = new Date().getDay();

  habits.forEach(function (habit) {
    const card = document.createElement("div");
    card.className = "card";
    card.style.setProperty("--c", habit.color);

    const title = document.createElement("h2");
    title.textContent = habit.name;
    const desc = document.createElement("p");
    desc.textContent = habit.desc;
    card.appendChild(title);
    card.appendChild(desc);
    const badge = document.createElement("span");
    badge.className = "xp-badge";
    badge.textContent = habit.xp + " XP";
    card.appendChild(badge);

        const stepper = document.createElement("div");
    stepper.className = "stepper";

    const minus = document.createElement("button");
    minus.textContent = "-";
    minus.setAttribute("aria-label", "Remove one " + habit.name);
    minus.addEventListener("click", function (event) {
      event.stopPropagation();
      setAmount(habit, Math.max((progress[habit.id] || 0) - 1, 0));
    });

    const count = document.createElement("span");
    count.textContent = progress[habit.id] || 0;

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Add one " + habit.name);
    plus.addEventListener("click", function (event) {
      event.stopPropagation();
      setAmount(habit, (progress[habit.id] || 0) + 1);
    });

    stepper.appendChild(minus);
    stepper.appendChild(count);
    stepper.appendChild(plus);
    card.appendChild(stepper);

    card.appendChild(makeRing(progress[habit.id] || 0));

    if (!habit.days.includes(todayNumber)) {
      card.classList.add("rest");
    }

    
  const amountNow = progress[habit.id] || 0;
    card.classList.toggle("done", amountNow > 0);
    card.classList.toggle("half", amountNow > 0 && amountNow < 1);

    card.addEventListener("click", function () {
      const amount = progress[habit.id] || 0;

      if (amount === 0) {
        setAmount(habit, 0.5);
      } else if (amount === 0.5) {
        setAmount(habit, 1);
      } else {
        setAmount(habit, 0);
      }
    });

    habitList.appendChild(card);
  });
}

renderHabits();

const tabButtons = document.querySelectorAll(".tab-button");
const tabPanels = document.querySelectorAll(".tab-panel");

function showTab(name) {
  localStorage.setItem("lastTab", name);
  tabPanels.forEach(function (panel) {
    panel.classList.toggle("active", panel.id === name);
  });
  tabButtons.forEach(function (button) {
    button.classList.toggle("active", button.dataset.tab === name);
  });
}

tabButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    showTab(button.dataset.tab);
  });
});

showTab(localStorage.getItem("lastTab") || "habits");

function getTitle(level) {
  for (const t of titles){
    if (level >= t.minLevel) {
      return t.name;
    }
  }
}

const dateDisplay = document.getElementById("today-date");
dateDisplay.textContent = new Date().toLocaleDateString("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

const rewardLevelInput = document.getElementById("reward-level");
const rewardTextInput = document.getElementById("reward-text");
const rewardAddButton = document.getElementById("reward-add");

rewardAddButton.addEventListener("click", function () {
  const level = Number(rewardLevelInput.value);
  const text = rewardTextInput.value.trim();

  if (level < 1 || level > MAX_LEVEL || text === "") {
    return;
  }

  rewards.push({ level: level, text: text });
  rewards.sort(function (a, b) {
    return a.level - b.level;
  });
  save();
  renderRewards();

  rewardLevelInput.value = "";
  rewardTextInput.value = "";
});

const resetButton = document.getElementById("reset-all");

resetButton.addEventListener("click", function () {
  const keys = ["totalXP", "monthXP", "progress", "stats", "dayLog", "monthDone", "rewards", "habits", "lastDate", "lastMonth", "lastTab"];

  if (confirm("Delete ALL your progress? This cannot be undone.")) {
    keys.forEach(function (key) {
      localStorage.removeItem(key);
    });
    location.reload();
  }
});

const DATA_KEYS = ["totalXP", "monthXP", "progress", "stats", "dayLog", "monthDone", "rewards", "habits", "lastDate", "lastMonth", "lastTab"];

function getBackup() {
  const backup = {};
  DATA_KEYS.forEach(function (key) {
    const value = localStorage.getItem(key);
    if (value !== null) {
      backup[key] = value;
    }
  });
  return backup;
}

const exportButton = document.getElementById("export-data");
const backupBox = document.getElementById("backup-text");

exportButton.addEventListener("click", function () {
  backupBox.value = JSON.stringify(getBackup(), null, 2);
});

const downloadButton = document.getElementById("download-data");

downloadButton.addEventListener("click", function () {
  const blob = new Blob([JSON.stringify(getBackup(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "skill-sheet-backup.json";
  link.click();

  URL.revokeObjectURL(url);
});

const importInput = document.getElementById("import-file");

importInput.addEventListener("change", function () {
  const file = importInput.files[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = function () {
    try {
      const data = JSON.parse(reader.result);
      Object.keys(data).forEach(function (key) {
        if (DATA_KEYS.includes(key)) {
          localStorage.setItem(key, data[key]);
        }
      });
      location.reload();
    } catch (error) {
      alert("That file isn't a valid backup.");
    }
  };
  reader.readAsText(file);
});