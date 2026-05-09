/*
Program name: HW4.js
Name: Mikhail Maredia
Date Created: May 8, 2026
Version: 4.4
Description: JS for HW4 — adds Fetch API (states), Cookies, and localStorage
*/

function setCookie(name, value, hours) {
    let expires = "";
    if (hours) {
        const d = new Date();
        d.setTime(d.getTime() + hours * 3600 * 1000);
        expires = "; expires=" + d.toUTCString();
    }
    document.cookie = name + "=" + encodeURIComponent(value) + expires + "; path=/";
}

function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let c of ca) {
        c = c.trim();
        if (c.indexOf(nameEQ) === 0)
            return decodeURIComponent(c.substring(nameEQ.length));
    }
    return null;
}

function deleteCookie(name) {
    document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/";
}


const LS_PREFIX = "cougarcare_";

const LS_FIELDS = [
    "email", "fname", "mi", "lname", "dob",
    "phone", "addr1", "addr2", "city", "state", "zip",
    "uid", "symptoms", "pain"
];

function saveFieldToLS(fieldId) {
    const el = document.getElementById(fieldId);
    if (!el) return;
    localStorage.setItem(LS_PREFIX + fieldId, el.value);
}

function loadFieldFromLS(fieldId) {
    const val = localStorage.getItem(LS_PREFIX + fieldId);
    if (val === null) return;
    const el = document.getElementById(fieldId);
    if (!el) return;
    el.value = val;
    
    if (fieldId === "pain") {
        const display = document.getElementById("pain-val");
        if (display) display.innerText = val;
    }
}

function saveCheckboxGroupToLS(name) {
    const checked = [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(c => c.value);
    localStorage.setItem(LS_PREFIX + name, JSON.stringify(checked));
}

function loadCheckboxGroupFromLS(name) {
    const raw = localStorage.getItem(LS_PREFIX + name);
    if (!raw) return;
    try {
        const vals = JSON.parse(raw);
        document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
            cb.checked = vals.includes(cb.value);
        });
    } catch (e) { /* ignore */ }
}

function saveRadioGroupToLS(name) {
    const checked = document.querySelector(`input[name="${name}"]:checked`);
    if (checked) localStorage.setItem(LS_PREFIX + name, checked.value);
}

function loadRadioGroupFromLS(name) {
    const val = localStorage.getItem(LS_PREFIX + name);
    if (!val) return;
    const el = document.querySelector(`input[name="${name}"][value="${val}"]`);
    if (el) el.checked = true;
}

function clearAllLocalStorage() {
    LS_FIELDS.forEach(f => localStorage.removeItem(LS_PREFIX + f));
    ["history", "gender", "vax"].forEach(n => localStorage.removeItem(LS_PREFIX + n));
}

function loadAllFromLocalStorage() {
    LS_FIELDS.forEach(f => loadFieldFromLS(f));
    loadCheckboxGroupFromLS("history");
    loadRadioGroupFromLS("gender");
    loadRadioGroupFromLS("vax");
}


async function loadStates() {
    const select = document.getElementById("state");
    if (!select) return;

    const previousVal = select.value;

    try {
        const response = await fetch("states.json");
        if (!response.ok) throw new Error("Network response was not ok: " + response.status);
        const states = await response.json();

        select.innerHTML = '<option value="">Select State</option>';

        states.forEach(s => {
            const opt = document.createElement("option");
            opt.value = s.value;
            opt.textContent = s.label;
            select.appendChild(opt);
        });

        if (previousVal) select.value = previousVal;

        console.log("States loaded via Fetch API ✓");
    } catch (err) {
        console.error("Fetch API error loading states:", err);
    
        const errSpan = document.getElementById("err-state");
        if (errSpan) errSpan.innerText = "Could not load states dynamically.";
    }
}


document.addEventListener("DOMContentLoaded", function () {

   
    const d = new Date();
    const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    document.getElementById("date-display").innerHTML =
        "Today is: " + days[d.getDay()] + ", " + months[d.getMonth()] + " " +
        d.getDate() + ", " + d.getFullYear();

    const dobInput = document.getElementById("dob");
    const todayDate = new Date();
    dobInput.max = todayDate.toISOString().split("T")[0];
    const minDateObj = new Date();
    minDateObj.setFullYear(todayDate.getFullYear() - 120);
    dobInput.min = minDateObj.toISOString().split("T")[0];

    const painSlider = document.getElementById("pain");
    const painValDisplay = document.getElementById("pain-val");
    painSlider.addEventListener("input", function () {
        painValDisplay.innerText = this.value;
    });

    
    loadStates().then(() => {
        handleCookieAndStorage();
    });

  
    function handleCookieAndStorage() {
        const existingName = getCookie("fname");
        const welcomeMsg = document.getElementById("welcome-msg");
        const newUserLine = document.getElementById("new-user-link");
        const rememberMe = document.getElementById("rememberMe");

        if (existingName) {
            welcomeMsg.innerText = "Welcome back, " + existingName + "!";

            document.getElementById("fname").value = existingName;

            loadAllFromLocalStorage();

            newUserLine.style.display = "block";
            newUserLine.innerHTML =
                'Not <strong>' + existingName + '</strong>? ' +
                '<a id="start-new-user-btn">Click HERE to start as a NEW USER.</a>';

            document.getElementById("start-new-user-btn").addEventListener("click", function () {
                deleteCookie("fname");
                clearAllLocalStorage();
                document.getElementById("single-line-form").reset();
                document.querySelectorAll(".error-msg").forEach(el => el.innerText = "");
                document.getElementById("global-error").innerText = "";
                document.getElementById("submitBtn").style.display = "none";
                document.getElementById("validateBtn").style.display = "inline-block";
                document.getElementById("review-area").style.display = "none";
                welcomeMsg.innerText = "Welcome, New User!";
                newUserLine.style.display = "none";
                painValDisplay.innerText = "5";
            });

        } else {
            welcomeMsg.innerText = "Welcome, New User!";
        }
    }

   
    const rememberMeCheckbox = document.getElementById("rememberMe");
    rememberMeCheckbox.addEventListener("change", function () {
        if (!this.checked) {
            deleteCookie("fname");
            clearAllLocalStorage();
        } else {
            const fnameVal = document.getElementById("fname").value.trim();
            if (fnameVal) setCookie("fname", fnameVal, 48);
            LS_FIELDS.forEach(f => saveFieldToLS(f));
            saveCheckboxGroupToLS("history");
            saveRadioGroupToLS("gender");
            saveRadioGroupToLS("vax");
        }
    });

    
    function showError(inputId, msg) {
        const el = document.getElementById("err-" + inputId);
        if (el) el.innerText = msg;
    }
    function clearError(inputId) {
        const el = document.getElementById("err-" + inputId);
        if (el) el.innerText = "";
    }

    const patterns = {
        name: /^[A-Za-z'\-]{1,30}$/,
        mi: /^[A-Za-z]?$/,
        email: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/,
        zip: /^\d{5}$/,
        phone: /^\d{3}-\d{3}-\d{4}$/,
        uid: /^[A-Za-z][A-Za-z0-9_\-]{4,19}$/,
        pwd: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,30}$/
    };

    const ssnInput = document.getElementById("ssn");
    ssnInput.addEventListener("input", function () {
        let val = this.value.replace(/\D/g, "");
        if (val.length > 9) val = val.slice(0, 9);
        let formatted = val;
        if (val.length > 3) formatted = val.slice(0, 3) + "-" + val.slice(3);
        if (val.length > 5) formatted = val.slice(0, 3) + "-" + val.slice(3, 5) + "-" + val.slice(5);
        this.value = formatted;
        validateField(this);
    });

    ["uid", "email"].forEach(id => {
        document.getElementById(id).addEventListener("input", function () {
            this.value = this.value.toLowerCase();
            validateField(this);
        });
    });

    function validateField(field) {
        const val = field.value.trim();
        const id = field.id;
        let isValid = true;

        if (field.required && val === "") {
            showError(id, "This field is required.");
            return false;
        }

        switch (id) {
            case "uid":
                if (!patterns.uid.test(val)) { showError(id, "5-20 chars. Must start with a letter. No spaces/special chars."); isValid = false; }
                else clearError(id);
                break;
            case "email":
                if (!patterns.email.test(val)) { showError(id, "Invalid email format (name@domain.tld)."); isValid = false; }
                else clearError(id);
                break;
            case "pwd1":
                if (!patterns.pwd.test(val)) { showError(id, "Min 8 chars, 1 uppercase, 1 lowercase, 1 number required."); isValid = false; }
                else if (val === document.getElementById("uid").value) { showError(id, "Password cannot equal User ID."); isValid = false; }
                else clearError(id);
                if (document.getElementById("pwd2").value) validateField(document.getElementById("pwd2"));
                break;
            case "pwd2":
                if (val !== document.getElementById("pwd1").value) { showError(id, "Passwords do not match."); isValid = false; }
                else clearError(id);
                break;
            case "fname":
            case "lname":
                if (!patterns.name.test(val)) { showError(id, "Letters, apostrophes, and dashes only."); isValid = false; }
                else clearError(id);
                break;
            case "mi":
                if (val && !patterns.mi.test(val)) { showError(id, "1 letter only."); isValid = false; }
                else clearError(id);
                break;
            case "dob":
                const dobDate = new Date(val);
                if (dobDate > todayDate || dobDate < minDateObj) { showError(id, "Invalid date range."); isValid = false; }
                else clearError(id);
                break;
            case "ssn":
                if (val.length !== 11) { showError(id, "Must be 9 digits."); isValid = false; }
                else clearError(id);
                break;
            case "phone":
                if (!patterns.phone.test(val)) { showError(id, "Format must be 000-000-0000."); isValid = false; }
                else clearError(id);
                break;
            case "addr1":
            case "city":
                if (val.length < 2) { showError(id, "Minimum 2 characters required."); isValid = false; }
                else clearError(id);
                break;
            case "addr2":
                if (val.length > 0 && val.length < 2) { showError(id, "If provided, minimum 2 characters required."); isValid = false; }
                else clearError(id);
                break;
            case "state":
                if (val === "") { showError(id, "Please select a state."); isValid = false; }
                else clearError(id);
                break;
            case "zip":
                if (!patterns.zip.test(val)) { showError(id, "Must be exactly 5 digits."); isValid = false; }
                else clearError(id);
                break;
            case "symptoms":
                if (val.includes('"')) { showError(id, 'Double quotes (") are not allowed.'); isValid = false; }
                else clearError(id);
                break;
        }

        return isValid;
    }

    
    const inputs = document.querySelectorAll("#single-line-form input, #single-line-form select, #single-line-form textarea");
    inputs.forEach(input => {
        input.addEventListener("blur", function () {
            validateField(this);
            if (rememberMeCheckbox.checked) {
                if (LS_FIELDS.includes(this.id)) saveFieldToLS(this.id);
                if (this.name === "history") saveCheckboxGroupToLS("history");
                if (this.name === "gender") saveRadioGroupToLS("gender");
                if (this.name === "vax") saveRadioGroupToLS("vax");

                if (this.id === "fname" && this.value.trim()) {
                    setCookie("fname", this.value.trim(), 48);
                    document.getElementById("welcome-msg").innerText =
                        "Welcome back, " + this.value.trim() + "!";
                }
            }
        });

        input.addEventListener("input", function () {
            const errEl = document.getElementById("err-" + this.id);
            if (errEl && errEl.innerText !== "") validateField(this);
        });
    });

    document.querySelectorAll('input[name="history"]').forEach(cb => {
        cb.addEventListener("change", () => {
            if (rememberMeCheckbox.checked) saveCheckboxGroupToLS("history");
        });
    });
    ["gender", "vax"].forEach(name => {
        document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
            r.addEventListener("change", () => {
                if (rememberMeCheckbox.checked) saveRadioGroupToLS(name);
            });
        });
    });

    painSlider.addEventListener("change", function () {
        if (rememberMeCheckbox.checked) saveFieldToLS("pain");
    });

   
    const validateBtn = document.getElementById("validateBtn");
    const submitBtn = document.getElementById("submitBtn");
    const globalErr = document.getElementById("global-error");

    validateBtn.addEventListener("click", function () {
        let allValid = true;
        inputs.forEach(input => {
            if (input.id && document.getElementById("err-" + input.id)) {
                if (!validateField(input)) allValid = false;
            }
        });

        if (!document.querySelector('input[name="gender"]:checked') ||
            !document.querySelector('input[name="vax"]:checked')) {
            allValid = false;
        }

        if (allValid) {
            globalErr.innerText = "All fields look good! You may now submit.";
            globalErr.style.color = "green";
            validateBtn.style.display = "none";
            submitBtn.style.display = "inline-block";
        } else {
            globalErr.innerText = "Please fix the errors above before submitting.";
            globalErr.style.color = "#c8102e";
        }
    });

  
    document.querySelector('input[type="reset"]').addEventListener("click", function () {
        document.querySelectorAll(".error-msg").forEach(el => el.innerText = "");
        globalErr.innerText = "";
        submitBtn.style.display = "none";
        validateBtn.style.display = "inline-block";
        document.getElementById("review-area").style.display = "none";
        painValDisplay.innerText = "5";

        if (!rememberMeCheckbox.checked) {
            deleteCookie("fname");
            clearAllLocalStorage();
        }
    });

});
