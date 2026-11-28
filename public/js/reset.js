const form = document.getElementById("reset-form");
const emailInput = document.getElementById("email");
const errorBox = document.getElementById("error-message");
const successBox = document.getElementById("success-message");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = emailInput.value.trim();

  if (!isValidEmail(email)) {
    showError("Please enter a valid email address.");
    return;
  }

  // Valid email: hide the form and any old error, then show the confirmation.
  // No email is actually sent and no server route is needed.
  errorBox.classList.add("hidden");
  form.classList.add("hidden");
  successBox.textContent = "Reset link sent.";
  successBox.classList.remove("hidden");
});
