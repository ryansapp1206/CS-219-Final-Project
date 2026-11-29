// =========================================================
// Public booking page
// Open it like this:  booking.html?host=alex@example.com
// =========================================================

// ---------- 1. Fixed data ----------
const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// getDay() gives 0 for Sunday, so this list is in that order
const weekdayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const JUST_BOOKED_TEXT = "just booked";

// ---------- 2. Who are we booking with? Read ?host=... from the address bar ----------
const params = new URLSearchParams(window.location.search);
const hostEmail = params.get("host") || "";

// ---------- 3. Variables that change ----------
const today = new Date();
today.setHours(0, 0, 0, 0);

let shownYear = today.getFullYear();
let shownMonth = today.getMonth();
let selectedDate = null;
let selectedTime = null;
let openDays = [];     // B3: weekday names the host is available, from the server
let freeTimes = [];    // B5: free times on the selected day, from the server
let hostInfo = null;   // B7: host name, time zone and meeting link

// ---------- 4. Find the elements we need ----------
const bookingCard = document.getElementById("booking-card");
const monthLabel = document.getElementById("month-label");
const daysGrid = document.getElementById("days-grid");
const prevButton = document.getElementById("prev-month");
const nextButton = document.getElementById("next-month");
const chosenDateText = document.getElementById("chosen-date");
const timeList = document.getElementById("time-list");
const timesError = document.getElementById("times-error");
const timezoneLine = document.getElementById("timezone-line");
const summary = document.getElementById("selected-summary");
const detailsForm = document.getElementById("details-form");
const detailsError = document.getElementById("details-error");
const backButton = document.getElementById("back-button");
const pageError = document.getElementById("page-error");

// ---------- 5. Helpers ----------
function toDateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function formatTime(timeText) {
  const parts = timeText.split(":");
  let hour = Number(parts[0]);
  const amPm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12;
  if (hour === 0) {
    hour = 12;
  }
  return hour + ":" + parts[1] + " " + amPm;
}

function formatLongDate(date) {
  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

// B6: "June 18, 2025"
function formatFullDate(date) {
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

// B3: clickable only if today or later AND the host is open that weekday
function isAvailable(date) {
  return date >= today && openDays.includes(weekdayNames[date.getDay()]);
}

function getInitials(name) {
  const words = name.split(" ");
  let initials = words[0].charAt(0);
  if (words.length > 1) {
    initials = initials + words[words.length - 1].charAt(0);
  }
  return initials.toUpperCase();
}

// ---------- 6. Ask the server about the host (and free times for a date) ----------
async function getBookingInfo(dateText) {
  const url = "/api/booking-info?host=" + encodeURIComponent(hostEmail) + "&date=" + dateText;
  const response = await fetch(url);
  return await response.json();
}

async function loadHost() {
  const info = await getBookingInfo("");
  if (info.error) {
    pageError.textContent = info.error + " Check that the link ends with ?host=your-email";
    pageError.classList.remove("hidden");
    bookingCard.classList.add("hidden");
    return;
  }
  hostInfo = info;
  openDays = info.openDays || [];                       // B3
  document.getElementById("host-name").textContent = info.name;
  document.getElementById("host-avatar").textContent = getInitials(info.name);
  timezoneLine.textContent = "Time zone · " + (info.timezone || "");   // B4
  drawCalendar();                                       // B3: redraw with the open days
}

// ---------- 7. Draw the month ----------
function drawCalendar() {
  monthLabel.textContent = monthNames[shownMonth] + " " + shownYear;
  daysGrid.innerHTML = "";

  const firstWeekday = new Date(shownYear, shownMonth, 1).getDay();
  const daysInMonth = new Date(shownYear, shownMonth + 1, 0).getDate();

  for (let i = 0; i < firstWeekday; i++) {
    daysGrid.appendChild(document.createElement("div"));
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(shownYear, shownMonth, day);
    const button = document.createElement("button");
    button.textContent = day;
    button.className = "day";

    if (isAvailable(date)) {
      button.classList.add("available");
      button.addEventListener("click", function () {
        selectDate(date);
      });
    } else {
      button.disabled = true;
    }

    if (selectedDate !== null && date.getTime() === selectedDate.getTime()) {
      button.classList.add("selected");
    }
    daysGrid.appendChild(button);
  }
}

// ---------- 8. Picking a day asks the server for that day's free times ----------
async function selectDate(date) {
  selectedDate = date;
  selectedTime = null;
  freeTimes = [];
  timesError.classList.add("hidden");
  detailsForm.classList.add("hidden");
  drawCalendar();

  const info = await getBookingInfo(toDateString(date));
  if (selectedDate !== date) return;   // the guest picked another day meanwhile
  freeTimes = info.freeTimes || [];
  drawTimes();
}

// B5: one button per free time; picking one shows a "Next" button beside it
function drawTimes() {
  chosenDateText.textContent = formatLongDate(selectedDate);
  timeList.innerHTML = "";

  if (freeTimes.length === 0) {
    timeList.innerHTML = '<p class="muted">No times left on this day.</p>';
    return;
  }

  freeTimes.forEach(function (time) {
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.gap = "8px";
    row.style.alignItems = "center";

    const button = document.createElement("button");
    button.textContent = formatTime(time);
    button.className = "time-button";
    if (time === selectedTime) {
      button.classList.add("selected");
    }
    button.addEventListener("click", function () {
      selectedTime = time;
      drawTimes();
    });
    row.appendChild(button);

    if (time === selectedTime) {
      const next = document.createElement("button");
      next.type = "button";
      next.textContent = "Next";
      next.className = "primary-btn";
      next.addEventListener("click", showDetailsStep);
      row.appendChild(next);
    }
    timeList.appendChild(row);
  });
}

// ---------- 9. B6: the details step ----------
function showDetailsStep() {
  summary.textContent = formatFullDate(selectedDate) + " at " + formatTime(selectedTime);
  detailsError.classList.add("hidden");
  bookingCard.classList.add("hidden");
  detailsForm.classList.remove("hidden");
  detailsForm.scrollIntoView({ behavior: "smooth" });
}

// "← Change date or time": back to the card, keeping the picked date and time
backButton.addEventListener("click", function () {
  detailsForm.classList.add("hidden");
  bookingCard.classList.remove("hidden");
});

detailsForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  detailsError.classList.add("hidden");

  const booking = {
    hostEmail: hostEmail,
    date: toDateString(selectedDate),
    time: selectedTime,
    guestName: document.getElementById("guest-name").value.trim(),
    guestEmail: document.getElementById("guest-email").value.trim(),
    notes: document.getElementById("guest-notes").value.trim()
  };

  const response = await fetch("/api/book", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(booking)
  });
  const data = await response.json();

  if (!response.ok) {
    // B8: someone else took this time. Go back and load fresh times.
    if (data.error && data.error.toLowerCase().includes(JUST_BOOKED_TEXT)) {
      detailsForm.classList.add("hidden");
      bookingCard.classList.remove("hidden");
      await selectDate(selectedDate);
      timesError.textContent = data.error;
      timesError.classList.remove("hidden");
      return;
    }
    detailsError.textContent = data.error;
    detailsError.classList.remove("hidden");
    return;
  }

  // Success: hide the booking parts, show the confirmation
  bookingCard.classList.add("hidden");
  detailsForm.classList.add("hidden");
  document.getElementById("success-title").textContent = "You're booked, " + booking.guestName + "!";
  document.getElementById("success-details").textContent =
    formatLongDate(selectedDate) + " at " + formatTime(selectedTime) + " · 30 minutes · Online meeting";

  // B7: host name and meeting link
  document.getElementById("success-host").textContent = "With " + hostInfo.name;
  const link = document.getElementById("success-link");
  const meetingLink = hostInfo.meetingLink || "";
  link.textContent = meetingLink;
  if (/^https?:\/\//i.test(meetingLink)) {
    link.href = meetingLink;
  } else {
    link.removeAttribute("href");
  }
  document.getElementById("success-panel").classList.remove("hidden");
});

// ---------- 10. Previous / next month ----------
prevButton.addEventListener("click", function () {
  shownMonth = shownMonth - 1;
  if (shownMonth < 0) {
    shownMonth = 11;
    shownYear = shownYear - 1;
  }
  drawCalendar();
});

nextButton.addEventListener("click", function () {
  shownMonth = shownMonth + 1;
  if (shownMonth > 11) {
    shownMonth = 0;
    shownYear = shownYear + 1;
  }
  drawCalendar();
});

// ---------- 11. Start ----------
drawCalendar();
loadHost();
