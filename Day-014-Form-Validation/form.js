// 1. Select the form and inputs
const form = document.getElementById("register-form");
const fullNameInput = document.getElementById("full-name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm-password");
const termsInput = document.getElementById("terms");

const nameError = document.getElementById("name-error");
const emailError = document.getElementById("email-error");
const phoneError = document.getElementById("phone-error");
const passwordError = document.getElementById("password-error");
const confirmError = document.getElementById("confirm-error");
const termsError = document.getElementById("terms-error");

const successBox = document.getElementById("success-box");
const registeredName = document.getElementById("registered-name");

// Helper to show or clear an error message and highlight the input border
function setFieldError(inputEl, errorEl, message) {
  if (message) {
    errorEl.textContent = message;
    errorEl.classList.remove("hidden");
    inputEl.classList.remove("border-slate-300");
    inputEl.classList.add("border-rose-500");
    return false;
  } else {
    errorEl.textContent = "";
    errorEl.classList.add("hidden");
    inputEl.classList.remove("border-rose-500");
    inputEl.classList.add("border-slate-300");
    return true;
  }
}

// 2. Individual field validation rules (easy to read with if/else)
function validateName() {
  const value = fullNameInput.value.trim();
  if (value === "") {
    return setFieldError(fullNameInput, nameError, "Please enter your full name.");
  }
  if (value.length < 3) {
    return setFieldError(fullNameInput, nameError, "Name should be at least 3 characters long.");
  }
  return setFieldError(fullNameInput, nameError, "");
}

function validateEmail() {
  const value = emailInput.value.trim();
  if (value === "") {
    return setFieldError(emailInput, emailError, "Email address is required.");
  }
  if (!value.includes("@") || !value.includes(".")) {
    return setFieldError(emailInput, emailError, "Enter a valid email like name@example.com.");
  }
  return setFieldError(emailInput, emailError, "");
}

function validatePhone() {
  const digitsOnly = phoneInput.value.replace(/\D/g, "");
  if (digitsOnly === "") {
    return setFieldError(phoneInput, phoneError, "Please enter your phone number.");
  }
  if (digitsOnly.length < 10 || digitsOnly.length > 14) {
    return setFieldError(phoneInput, phoneError, "Enter a valid phone number (10 to 14 digits, e.g., 08012345678).");
  }
  return setFieldError(phoneInput, phoneError, "");
}

function validatePassword() {
  const value = passwordInput.value;
  if (value === "") {
    return setFieldError(passwordInput, passwordError, "Please create a password.");
  }
  if (value.length < 6) {
    return setFieldError(passwordInput, passwordError, "Password must be at least 6 characters.");
  }
  return setFieldError(passwordInput, passwordError, "");
}

function validateConfirmPassword() {
  const value = confirmInput.value;
  if (value === "") {
    return setFieldError(confirmInput, confirmError, "Please confirm your password.");
  }
  if (value !== passwordInput.value) {
    return setFieldError(confirmInput, confirmError, "Passwords do not match.");
  }
  return setFieldError(confirmInput, confirmError, "");
}

function validateTerms() {
  if (!termsInput.checked) {
    termsError.textContent = "You must accept the terms before registering.";
    termsError.classList.remove("hidden");
    return false;
  }
  termsError.textContent = "";
  termsError.classList.add("hidden");
  return true;
}

// 3. Browser Events: check when user leaves a field (`blur`) or types to fix an error (`input`)
fullNameInput.addEventListener("blur", validateName);
fullNameInput.addEventListener("input", validateName);

emailInput.addEventListener("blur", validateEmail);
emailInput.addEventListener("input", validateEmail);

phoneInput.addEventListener("blur", validatePhone);
phoneInput.addEventListener("input", validatePhone);

passwordInput.addEventListener("blur", () => {
  validatePassword();
  if (confirmInput.value !== "") {
    validateConfirmPassword();
  }
});
passwordInput.addEventListener("input", validatePassword);

confirmInput.addEventListener("blur", validateConfirmPassword);
confirmInput.addEventListener("input", validateConfirmPassword);

termsInput.addEventListener("change", validateTerms);

// 4. Submit Event: validate everything before accepting the form
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const isNameValid = validateName();
  const isEmailValid = validateEmail();
  const isPhoneValid = validatePhone();
  const isPasswordValid = validatePassword();
  const isConfirmValid = validateConfirmPassword();
  const isTermsValid = validateTerms();

  const allValid =
    isNameValid &&
    isEmailValid &&
    isPhoneValid &&
    isPasswordValid &&
    isConfirmValid &&
    isTermsValid;

  if (allValid) {
    registeredName.textContent = fullNameInput.value.trim();
    successBox.classList.remove("hidden");
    form.reset();
  } else {
    successBox.classList.add("hidden");
  }
});
