const form = document.querySelector("form");
const emailInput = document.querySelector("#email");   // match the id in your HTML
const message = document.querySelector("#message");     // match whatever login.js uses for errors

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = emailInput.value.trim();

  if (!email.includes("@") || !email.includes(".")) {
    message.textContent = "Please enter a valid email address.";
    return;
  }

  form.style.display = "none";
  message.textContent = "Reset link sent.";
});
