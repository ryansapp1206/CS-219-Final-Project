// =========================================================
// Dashboard page: the booking link card (and, after step 14, the
// stat cards and today's list).
// The signed-in check, apiRequest(), getInitials(), the sidebar
// name and Sign out live in app.js, which loads first.
// =========================================================



// ---------- 1. Fill the booking link ----------
// (app.js fills the sidebar; this needs the same /api/me data.)

async function loadUser() {
  const user = await apiRequest("GET", "/api/me");
  if (user.error) {
    return;
  }

  // The link guests use to book with this user
  const bookingLink = "booking.html?host=" + encodeURIComponent(user.email);
  const shareLink = document.getElementById("share-link");
  shareLink.href = bookingLink;
  shareLink.textContent = window.location.origin + "/" + bookingLink;
}

// ---------- 2. Start ----------
loadUser();
