const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldError(field, errorElement, message) {
  field.classList.toggle("invalid", Boolean(message));
  field.setAttribute("aria-invalid", Boolean(message).toString());
  errorElement.textContent = message;
}

function clearFormErrors(form) {
  form.querySelectorAll(".field-error").forEach((element) => {
    element.textContent = "";
  });
  form.querySelectorAll(".invalid").forEach((element) => {
    element.classList.remove("invalid");
    element.removeAttribute("aria-invalid");
  });
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("acmeUsers") || "[]");
  } catch {
    return [];
  }
}

document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.getAttribute("aria-controls"));
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    button.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    button.querySelector("span").textContent = showing ? "Show" : "Hide";
  });
});

const registerForm = document.getElementById("register-form");

if (registerForm) {
  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(registerForm);

    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirm-password");
    const terms = document.getElementById("terms");
    const message = document.getElementById("register-message");
    let valid = true;

    if (name.value.trim().length < 2) {
      setFieldError(name, document.getElementById("name-error"), "Enter your full name.");
      valid = false;
    }
    if (!emailPattern.test(email.value.trim())) {
      setFieldError(email, document.getElementById("email-error"), "Enter a valid email address.");
      valid = false;
    }
    if (password.value.length < 8) {
      setFieldError(password, document.getElementById("password-error"), "Password must be at least 8 characters.");
      valid = false;
    }
    if (confirmPassword.value !== password.value) {
      setFieldError(confirmPassword, document.getElementById("confirm-password-error"), "Passwords do not match.");
      valid = false;
    }
    if (!terms.checked) {
      message.textContent = "Please accept the Terms and Privacy Policy.";
      message.className = "form-message error";
      valid = false;
    }

    const users = getUsers();
    if (valid && users.some((user) => user.email.toLowerCase() === email.value.trim().toLowerCase())) {
      setFieldError(email, document.getElementById("email-error"), "An account with this email already exists.");
      valid = false;
    }

    if (!valid) return;

    users.push({
      name: name.value.trim(),
      email: email.value.trim().toLowerCase(),
      password: password.value
    });
    localStorage.setItem("acmeUsers", JSON.stringify(users));

    message.textContent = "Account created successfully. Redirecting...";
    message.className = "form-message success";
    registerForm.querySelector("button[type='submit']").disabled = true;
    window.setTimeout(() => {
      window.location.href = "index.html";
    }, 900);
  });
}

const loginForm = document.getElementById("login-form");

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(loginForm);

    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const message = document.getElementById("login-message");
    let valid = true;

    if (!emailPattern.test(email.value.trim())) {
      setFieldError(email, document.getElementById("email-error"), "Enter a valid email address.");
      valid = false;
    }
    if (!password.value) {
      setFieldError(password, document.getElementById("password-error"), "Enter your password.");
      valid = false;
    }
    if (!valid) return;

    const user = getUsers().find(
      (item) => item.email === email.value.trim().toLowerCase()
    );

    if (!user || user.password !== password.value) {
      message.textContent = "Email or password is incorrect.";
      message.className = "form-message error";
      return;
    }

    if (document.getElementById("remember").checked) {
      localStorage.setItem("acmeRememberedEmail", user.email);
    } else {
      localStorage.removeItem("acmeRememberedEmail");
    }

    message.textContent = "Signed in successfully.";
    message.className = "form-message success";
  });

  const rememberedEmail = localStorage.getItem("acmeRememberedEmail");
  if (rememberedEmail) {
    document.getElementById("email").value = rememberedEmail;
    document.getElementById("remember").checked = true;
  }

  document.getElementById("forgot-password").addEventListener("click", (event) => {
    event.preventDefault();
    const message = document.getElementById("login-message");
    message.textContent = "Password recovery is not available in this demo.";
    message.className = "form-message";
  });
}