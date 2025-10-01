// login.js

const storedUser = localStorage.getItem("activeUser");
if (storedUser) {
    window.location.href = "index.html"; 
}

document.addEventListener("DOMContentLoaded", () => {
    const usernameInput = document.getElementById("username-input");
    const passwordInput = document.getElementById("password-input");
    const loginBtn = document.getElementById("login-btn");
    const signupBtn = document.getElementById("signup-btn");
    const errorMessage = document.getElementById("error-message");
    loginBtn.addEventListener("click", loginUser);
    signupBtn.addEventListener("click", signUpUser);
    usernameInput.addEventListener("keypress", (e) => {
        if (e.key === 'Enter') loginUser();
    });
    passwordInput.addEventListener("keypress", (e) => {
        if (e.key === 'Enter') loginUser();
    });

    function getUsers() {
        return JSON.parse(localStorage.getItem("usersDB")) || {};
    }

    function signUpUser() {
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();
        const users = getUsers();
        errorMessage.textContent = '';
        if (username.length < 3 || password.length < 3) {
            errorMessage.textContent = "Username and Password must be at least 3 characters.";
            return;
        }
        if (users[username]) {
            errorMessage.textContent = "Username already exists. Please log in or choose another.";
            return;
        }
        users[username] = { password: password }; 
        localStorage.setItem("usersDB", JSON.stringify(users)); 
        localStorage.setItem("activeUser", username); 
        window.location.href = "index.html";
    }

    function loginUser() {
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();
        const users = getUsers();
        errorMessage.textContent = '';
        if (!users[username] || users[username].password !== password) {
            errorMessage.textContent = "Invalid Username or Password.";
            return;
        }
        localStorage.setItem("activeUser", username); 
        window.location.href = "index.html";
    }
});