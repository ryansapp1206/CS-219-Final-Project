// =========================================================
// Dashboard page: the stat cards, today's appointments list and the
// booking link card.
// The signed-in check, apiRequest(), getInitials(), the sidebar
// name and Sign out live in app.js, which loads first.
// =========================================================

// ---------- 1. Date and time helpers ----------
// (Moved here from appointments.js.)

function toDateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function daysFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

function formatTime(timeText) {
  const parts = timeText.split(":");
  let hour = Number(parts[0]);
  const minutes = parts[1];
  const amPm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12;
  if (hour === 0) {
    hour = 12;
  }
  return hour + ":" + minutes + " " + amPm;
}

// ---------- 2. Draw the stat cards and today's list ----------

let appointments = [];

function renderDashboard() {
  const todayText = toDateString(new Date());
  const weekEndText = daysFromToday(6); // "this week" = today + the next 6 days

 
  const upcoming = appointments.filter(function (a) {
    return a.status === "upcoming";
  });
  const todays = upcoming.filter(function (a) {
    return a.date === todayText;
  });
  // Dates like "2026-12-03" can be compared as text: "2026-12-03" < "2026-12-10"
  const thisWeek = upcoming.filter(function (a) {
    return a.date >= todayText && a.date <= weekEndText;
  });

  document.getElementById("stat-today").textContent = todays.length;
  document.getElementById("stat-week").textContent = thisWeek.length;
  document.getElementById("stat-hours").textContent = thisWeek.length * 0.5; // each meeting = 30 min

  // Today's list
  const todayList = document.getElementById("today-list");
  todayList.innerHTML = "";
  if (todays.length === 0) {
    todayList.innerHTML = '<p class="empty-state">No appointments today.</p>';
    return;
  }
  todays.forEach(function (appointment, index) {
  const row = document.createElement("div");
  row.className = "appointment-row";
  row.innerHTML = `
    <div class="avatar"></div>
    <div class="appointment-info">
      <p class="appointment-name"></p>
      <p class="appointment-meta"></p>
    </div>
    <div class="time-block">
      <span class="time-tag"></span>
      <span class="time-duration">30 min</span>
    </div>
  `;
  const avatar = row.querySelector(".avatar");
  avatar.textContent = getInitials(appointment.guestName);
  avatar.classList.add("avatar-color-" + (index % 4));
  row.querySelector(".appointment-name").textContent = appointment.guestName;
  row.querySelector(".appointment-meta").textContent = appointment.type;
  row.querySelector(".time-tag").textContent = formatTime(appointment.time);
  todayList.appendChild(row);
});
}

// ---------- 3. Get the appointments from the server ----------

async function loadAppointments() {
  const result = await apiRequest("GET", "/api/appointments");
  if (result.error) {
    return;
  }
  appointments = result;
  renderDashboard();
}

// ---------- 4. Fill the booking link ----------
// (app.js fills the sidebar; this needs the same /api/me data.)
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) {
    return "Good morning";
  }
  if (hour < 17) {
    return "Good afternoon";
  }
  return "Good evening";
}

async function loadUser() {
  const user = await apiRequest("GET", "/api/me");
  if (user.error) {
    return;
  }
  
  const firstName = user.name.trim().split(" ")[0];
  document.getElementById("page-title").textContent = getGreeting() + ", " + firstName;

  // The link guests use to book with this user
  const bookingLink = "booking.html?host=" + encodeURIComponent(user.email);
  const shareLink = document.getElementById("share-link");
  shareLink.href = bookingLink;
  shareLink.textContent = window.location.origin + "/" + bookingLink;
}

function showTodayDate() {
  const options = { weekday: "long", month: "long", day: "numeric" };
  document.getElementById("today-date").textContent =
    new Date().toLocaleDateString("en-US", options);
}
// ---------- 5. Start ----------
showTodayDate();
loadUser();
loadAppointments();
