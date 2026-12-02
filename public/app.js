const $ = (id) => document.getElementById(id);
const themeButton = $("theme-toggle");
const themeKey = "pocket-ledger.theme";

function applyTheme(theme) {
  const light = theme === "light";
  document.documentElement.dataset.theme = light ? "light" : "dark";
  themeButton.setAttribute("aria-pressed", String(light));
  themeButton.firstElementChild.textContent = light ? "☾" : "☀";
  themeButton.lastElementChild.textContent = light ? "شب" : "روز";
}

applyTheme(localStorage.getItem(themeKey));
themeButton.onclick = () => {
  const theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyTheme(theme);
  localStorage.setItem(themeKey, theme);
};
const categories = {
  FOOD: ["خوراک", "#dfb4ff"],
  SHOPPING: ["خرید", "#9ab9fe"],
  TRANSPORTATION: ["حمل‌ونقل", "#83d9cd"],
  SERVICES: ["خدمات", "#f7c68d"],
  OTHER: ["متفرقه", "#d8a1b6"],
};
const format = new Intl.NumberFormat("fa-IR");
const calendar = new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeZone: "UTC" });
const persianParts = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  timeZone: "UTC",
});
const months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

function readPersianDate(date) {
  const parts = {};
  for (const { type, value } of persianParts.formatToParts(date)) {
    if (type !== "literal") parts[type] = Number(value);
  }
  return parts;
}

function toGregorianDate(year, month, day) {
  const dayMs = 86400000;
  const target = year * 10000 + month * 100 + day;
  // One Persian year spans parts of two Gregorian years.
  let start = Date.UTC(year + 621, 0, 1) / dayMs;
  let end = Date.UTC(year + 622, 11, 31) / dayMs;
  while (start <= end) {
    const middle = Math.floor((start + end) / 2);
    const date = new Date(middle * dayMs);
    const parts = readPersianDate(date);
    const value = parts.year * 10000 + parts.month * 100 + parts.day;
    if (value === target) {
      return date.getUTCFullYear() <= 9999 ? date.toISOString().slice(0, 10) : null;
    }
    if (value < target) start = middle + 1;
    else end = middle - 1;
  }
  return null;
}

function todayForPicker() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

function createDatePicker(id) {
  const fieldset = $(id);
  fieldset.append($("date-parts").content.cloneNode(true));
  const [day, month, year] = fieldset.querySelectorAll("select, input");
  for (let value = 1; value <= 31; value++) day.add(new Option(format.format(value), value));
  months.forEach((name, index) => month.add(new Option(name, index + 1)));
  return {
    read(required = false) {
      const yearText = year.value.trim().replace(/[۰-۹٠-٩]/g, (digit) => {
        const code = digit.charCodeAt(0);
        return String(code - (code >= 0x06f0 ? 0x06f0 : 0x0660));
      });
      if (!required && !day.value) return "";
      const date = /^\d{1,4}$/.test(yearText) && Number(yearText) > 0 && month.value && day.value
        ? toGregorianDate(Number(yearText), Number(month.value), Number(day.value))
        : null;
      if (date) return date;
      throw new Error(fieldset.querySelector("legend").textContent + " را کامل و معتبر وارد کن.");
    },
    set(gregorianDate, includeDay = true) {
      const date = readPersianDate(new Date(gregorianDate));
      day.value = includeDay ? String(date.day) : "";
      month.value = String(date.month);
      year.value = date.year.toLocaleString("fa-IR", { useGrouping: false });
    },
  };
}

const fromDate = createDatePicker("from-date");
const toDate = createDatePicker("to-date");
const expenseDate = createDatePicker("expense-date");
function resetFilterDates() {
  const today = todayForPicker();
  fromDate.set(today, false);
  toDate.set(today, false);
}
const filters = $("filters"),
  entry = $("entry"),
  editor = $("editor");
const api = "/api/expense";
let editingId = null,
  activeQuery = "",
  revision = 0;
$("today").textContent = new Intl.DateTimeFormat("fa-IR", { dateStyle: "long" }).format(
  new Date(),
);
for (const [key, [name]] of Object.entries(categories)) {
  filters.elements.category.add(new Option(name, key));
  entry.elements.category.add(new Option(name, key));
}
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
const tokenKey = "pocket-ledger.access-token";
let accessToken = sessionStorage.getItem(tokenKey);
let signingUp = false;
const credentials = $("credentials");

function setAccountMode(register) {
  signingUp = register;
  $("account-title").textContent = register ? "ساخت حساب" : "ورود به دفتر هزینه‌ها";
  $("submit-account").textContent = register ? "ثبت‌نام" : "ورود";
  $("switch-account").textContent = register ? "ورود با حساب موجود" : "ساخت حساب جدید";
  credentials.elements.password.autocomplete = register ? "new-password" : "current-password";
  $("password-hint").hidden = !register;
  $("account-message").textContent = "";
}

function signOut(message = "") {
  accessToken = null;
  sessionStorage.removeItem(tokenKey);
  revision++;
  $("dashboard").hidden = true;
  editor.close();
  entry.reset();
  filters.reset();
  render([]);
  $("profile-name").textContent = "";
  $("message").textContent = "";
  credentials.reset();
  setAccountMode(false);
  $("account").hidden = false;
  $("account-message").textContent = message;
}

async function request(path, options = {}) {
  const token = accessToken;
  const headers = new Headers(options.headers);
  headers.set("Authorization", "Bearer " + token);
  const response = await fetch(path, { ...options, headers });
  if (token !== accessToken) throw new Error("نشست تغییر کرده است.");
  if (response.status === 401) {
    signOut("نشست شما پایان یافته است. دوباره وارد شوید.");
    throw new Error("ورود مجدد لازم است.");
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "درخواست انجام نشد.");
  return result.data;
}
function showEditor(item) {
  editingId = item?.id ?? null;
  entry.reset();
  $("entry-error").textContent = "";
  $("editor-title").textContent = item ? "ویرایش هزینه" : "ثبت هزینه";
  if (item) {
    for (const name of ["amount", "category", "description"])
      entry.elements[name].value = item[name];
  }
  expenseDate.set(item?.date ?? todayForPicker());
  editor.showModal();
}
function render(items) {
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  $("sum").textContent = format.format(total) + " تومان";
  $("count").textContent = format.format(items.length) + " هزینه در فهرست";
  $("split").replaceChildren();
  $("legend").replaceChildren();
  $("records").replaceChildren();
  const totals = {};
  for (const item of items)
    totals[item.category] = (totals[item.category] || 0) + item.amount;
  for (const [key, amount] of Object.entries(totals).sort((a, b) => b[1] - a[1])) {
    const [name, color] = categories[key];
    const share = (amount / total) * 100;
    const bar = element("span");
    bar.style.width = share + "%";
    bar.style.background = color;
    const caption = element(
      "span",
      name + " " + format.format(Math.round(share)) + "٪",
      "key",
    );
    caption.style.setProperty("--key", color);
    $("split").append(bar);
    $("legend").append(caption);
  }
  if (!items.length) {
    $("legend").textContent = "داده‌ای برای نمایش سهم دسته‌ها وجود ندارد.";
    $("records").append(
      element(
        "p",
        activeQuery ? "هزینه‌ای با این فیلترها پیدا نشد." : "هنوز هزینه‌ای ثبت نشده است.",
        "empty",
      ),
    );
  }
  for (const item of items) {
    const row = element("article", undefined, "record"),
      info = element("div");
    info.append(
      element("strong", item.description),
      element(
        "small",
        categories[item.category][0] + " · " + calendar.format(new Date(item.date)),
      ),
    );
    const buttons = element("div", undefined, "row-actions");
    const edit = element("button", "ویرایش"),
      remove = element("button", "حذف");
    edit.onclick = () => showEditor(item);
    remove.onclick = async () => {
      if (!confirm("هزینهٔ «" + item.description + "» حذف شود؟")) return;
      remove.disabled = true;
      try {
        await request(api + "/" + item.id, { method: "DELETE" });
        await load();
      } catch (err) {
        $("message").textContent = err.message;
      } finally {
        remove.disabled = false;
      }
    };
    buttons.append(edit, remove);
    row.append(info, element("b", format.format(item.amount) + " تومان"), buttons);
    $("records").append(row);
  }
}
async function load() {
  if (!accessToken) return;
  const version = ++revision;
  $("message").textContent = "در حال دریافت هزینه‌ها…";
  try {
    const items = await request(api + "?" + activeQuery);
    if (version !== revision) return;
    render(items);
    $("message").textContent = "";
  } catch (err) {
    if (version === revision)
      $("message").textContent = "دریافت هزینه‌ها انجام نشد. " + err.message;
  }
}
filters.onsubmit = (event) => {
  event.preventDefault();
  const values = new URLSearchParams(new FormData(filters));
  if (!values.get("category")) values.delete("category");
  try {
    const from = fromDate.read();
    const to = toDate.read();
    if (from) values.set("from", from);
    if (to) values.set("to", to);
  } catch (err) {
    $("message").textContent = err.message;
    return;
  }
  if (values.has("from") && values.has("to") && values.get("from") > values.get("to")) {
    $("message").textContent = "تاریخ پایان باید بعد از تاریخ شروع یا برابر آن باشد.";
    return;
  }
  activeQuery = values.toString();
  load();
};
filters.onreset = (event) => {
  event.preventDefault();
  filters.elements.category.value = "";
  resetFilterDates();
  activeQuery = "";
  load();
};
$("add").onclick = () => showEditor(null);
$("cancel").onclick = () => editor.close();
entry.onsubmit = async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(entry));
  try {
    data.date = expenseDate.read(true);
  } catch (err) {
    $("entry-error").textContent = err.message;
    return;
  }
  data.amount = Number(data.amount);
  data.description = data.description.trim();
  if (data.description.length < 5) {
    $("entry-error").textContent = "توضیحات باید دست‌کم پنج نویسه داشته باشد.";
    return;
  }
  const save = entry.querySelector("[type=submit]");
  save.disabled = true;
  $("cancel").disabled = true;
  try {
    await request(editingId ? api + "/" + editingId : api, {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    editor.close();
    await load();
  } catch (err) {
    $("entry-error").textContent = err.message;
  } finally {
    save.disabled = false;
    $("cancel").disabled = false;
  }
};
editor.oncancel = (event) => {
  if ($("cancel").disabled) event.preventDefault();
};
async function openDashboard() {
  const token = accessToken;
  try {
    const profile = await request("/api/user/profile");
    if (token !== accessToken) return;
    $("profile-name").textContent = profile.userName;
    resetFilterDates();
    render(profile.expenses);
    $("account").hidden = true;
    $("dashboard").hidden = false;
  } catch (err) {
    if (token === accessToken) signOut("دریافت پروفایل انجام نشد. دوباره وارد شوید.");
  }
}

$("switch-account").onclick = () => setAccountMode(!signingUp);
$("logout").onclick = () => signOut();
credentials.onsubmit = async (event) => {
  event.preventDefault();
  const username = credentials.elements.username.value.trim();
  const password = credentials.elements.password.value;
  $("account-message").textContent = "";
  $("submit-account").disabled = $("switch-account").disabled = true;
  try {
    const response = await fetch("/api/user/" + (signingUp ? "signup" : "login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const result = await response.json();
    if (!response.ok) {
      const messages = {
        400: "نام کاربری و رمز عبور را بررسی کن.",
        401: "نام کاربری یا رمز عبور درست نیست.",
        409: "این نام کاربری قبلاً ثبت شده است.",
      };
      throw new Error(messages[response.status] || "درخواست انجام نشد. دوباره تلاش کن.");
    }
    credentials.elements.password.value = "";
    if (signingUp) {
      setAccountMode(false);
      $("account-message").textContent = "حساب ساخته شد. با رمز عبورت وارد شو.";
      credentials.elements.password.focus();
    } else {
      accessToken = result.accessToken;
      sessionStorage.setItem(tokenKey, accessToken);
      await openDashboard();
    }
  } catch (err) {
    $("account-message").textContent = err.message;
  } finally {
    $("submit-account").disabled = $("switch-account").disabled = false;
  }
};

if (accessToken) {
  $("account").hidden = true;
  openDashboard();
}
