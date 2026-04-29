// DOM Elements
const form = document.getElementById("form");
const resultContainer = document.getElementById("result");
const loadingContainer = document.getElementById("loading");
const resultIcon = document.getElementById("resultIcon");
const resultMessage = document.getElementById("resultMessage");
const resultDetails = document.getElementById("resultDetails");
const newAnalysisBtn = document.getElementById("newAnalysisBtn");
const submitBtn = form?.querySelector(".submit-btn");

// Form submit handler
form?.addEventListener("submit", async function(e) {
  e.preventDefault();

  // Validate inputs
  if (!validateForm()) {
    showError("Please fill in all fields with valid numbers");
    return;
  }

  // Show loading state
  showLoading(true);
  if (submitBtn) submitBtn.disabled = true;

  try {
    let data = {};
    
    data['time'] = parseFloat(document.getElementById('time').value);
    data['amount'] = parseFloat(document.getElementById('amount').value);
    data['pcaComposite'] = parseFloat(document.getElementById('pcaComposite').value);

    // Check if V values are stored (from sample transactions)
    if (form.dataset.vValues) {
      const vValues = JSON.parse(form.dataset.vValues);
      for (let i = 0; i < vValues.length; i++) {
        data[`v${i + 1}`] = vValues[i];
      }
    }

    let response = await fetch("/predict", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error("Failed to analyze transaction");
    }

    let result = await response.json();

    if (result.error) {
      showError(result.error);
      return;
    }

    displayResult(result);
  } catch (error) {
    showError("An error occurred: " + error.message);
    console.error("Error:", error);
  } finally {
    showLoading(false);
    if (submitBtn) submitBtn.disabled = false;
  }
});

// Validate form inputs
function validateForm() {
  const inputs = form.querySelectorAll("input[type='number']");
  for (let input of inputs) {
    if (!input.value || isNaN(input.value)) {
      return false;
    }
  }
  return true;
}

// Display results
function displayResult(result) {
  const isFraud = result.prediction === 1;
  
  // Set icon and message
  resultIcon.textContent = isFraud ? "⚠️" : "✅";
  resultMessage.textContent = result.status;
  resultMessage.className = isFraud ? "result-message result-fraud" : "result-message result-safe";
  
  // Set details
  const confidence = (result.confidence * 100).toFixed(2);
  resultDetails.innerHTML = `
    <div style="margin-bottom: 10px;">
      <strong>Status:</strong> ${isFraud ? "FRAUD ALERT" : "TRANSACTION SAFE"}
    </div>
    <div>
      <strong>Confidence Level:</strong> ${confidence}%
    </div>
  `;
  
  // Show result container
  resultContainer.classList.remove("hidden");
  
  // Scroll to result
  resultContainer.scrollIntoView({ behavior: "smooth", block: "center" });

  // Trigger celebratory particle effect if safe
  if (!isFraud) {
    resultContainer.classList.remove("fraud-alert");
    resultContainer.classList.add("safe-alert");
    createSafeParticles();
  } else {
    resultContainer.classList.remove("safe-alert");
    resultContainer.classList.add("fraud-alert");
  }
}


// Generate glowing floating particles for safe transactions
function createSafeParticles() {
  const particleCount = 40; // Number of particles to spawn
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.classList.add("safe-particle");
    
    // Randomize properties for an organic feel
    const size = Math.random() * 8 + 4; // Between 4px and 12px
    const left = Math.random() * 100; // Random horizontal position (vw)
    const duration = Math.random() * 2 + 2; // Between 2s and 4s
    const delay = Math.random() * 0.5; // Slight staggered start
    
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${left}vw`;
    particle.style.animationDuration = `${duration}s`;
    particle.style.animationDelay = `${delay}s`;
    
    document.body.appendChild(particle);
    
    // Clean up particles from the DOM after they finish animating
    setTimeout(() => particle.remove(), (duration + delay) * 1000);
  }
}

// Show/hide loading state
function showLoading(show) {
  if (show) {
    loadingContainer.classList.remove("hidden");
    resultContainer.classList.add("hidden");
  } else {
    loadingContainer.classList.add("hidden");
  }
}

// Show error message
function showError(message) {
  resultMessage.textContent = "Error";
  resultMessage.className = "result-message result-fraud";
  resultIcon.textContent = "❌";
  resultDetails.innerHTML = `<strong>${message}</strong>`;
  resultContainer.classList.remove("fraud-alert");
  resultContainer.classList.remove("safe-alert");
  resultContainer.classList.remove("hidden");
  loadingContainer.classList.add("hidden");
  resultContainer.scrollIntoView({ behavior: "smooth", block: "center" });
}

// New analysis button
newAnalysisBtn?.addEventListener("click", function() {
  form.reset();
  delete form.dataset.vValues;
  resultContainer.classList.add("hidden");
  resultContainer.classList.remove("fraud-alert");
  resultContainer.classList.remove("safe-alert");
  form.scrollIntoView({ behavior: "smooth", block: "start" });
});

// Account Info Modal Functionality
const accountBtn = document.getElementById("accountBtn");
const accountInfo = document.getElementById("accountInfo");
const closeAccountBtn = document.getElementById("closeAccountBtn");
const changePasswordBtn = document.getElementById("changePasswordBtn");
const oldPasswordInput = document.getElementById("oldPasswordInput");
const newPasswordInput = document.getElementById("newPasswordInput");
const confirmNewPasswordInput = document.getElementById("confirmNewPasswordInput");
const changePasswordMsg = document.getElementById("changePasswordMsg");
const openChangePasswordBtn = document.getElementById("openChangePasswordBtn");
const changePasswordModal = document.getElementById("changePasswordModal");
const cancelChangePasswordBtn = document.getElementById("cancelChangePasswordBtn");

// Helper function to close modals with an animation
function closeSmoothly(modal, callback) {
  if (modal.classList.contains("modal-closing")) return;
  modal.classList.add("modal-closing");
  setTimeout(() => {
    modal.classList.add("hidden");
    modal.classList.remove("modal-closing");
    if (callback) callback();
  }, 280); // slightly less than the 300ms CSS animation to prevent flicker
}

// Open account info modal
accountBtn?.addEventListener("click", function() {
  accountInfo.classList.remove("hidden");
});

// Close account info modal
closeAccountBtn?.addEventListener("click", function() {
  closeSmoothly(accountInfo);
});

// Close modal when clicking outside of it
accountInfo?.addEventListener("click", function(e) {
  if (e.target === accountInfo) {
    closeSmoothly(accountInfo);
  }
});

// Open change password modal
openChangePasswordBtn?.addEventListener("click", function(e) {
  e.preventDefault();
  closeSmoothly(accountInfo, () => {
    changePasswordModal.classList.remove("hidden");
    oldPasswordInput.value = "";
    newPasswordInput.value = "";
    confirmNewPasswordInput.value = "";
    changePasswordMsg.style.display = "none";
    [oldPasswordInput, newPasswordInput, confirmNewPasswordInput].forEach(input => input.classList.remove("input-error"));
    changePasswordModal.querySelector('.change-password-content').classList.remove("shake");
  });
});

// Cancel change password
cancelChangePasswordBtn?.addEventListener("click", function() {
  closeSmoothly(changePasswordModal, () => {
    accountInfo.classList.remove("hidden");
  });
});

// Change password functionality
changePasswordBtn?.addEventListener("click", async function(e) {
  e.preventDefault();
  
  const oldPassword = oldPasswordInput.value;
  const newPassword = newPasswordInput.value;
  const confirmNewPassword = confirmNewPasswordInput.value;
  const modalCard = changePasswordModal.querySelector('.change-password-content');
  
  const showMsg = (msg, isError = true) => {
    changePasswordMsg.textContent = msg;
    changePasswordMsg.style.display = "block";
    changePasswordMsg.style.color = isError ? "#ff6b6b" : "#80d700";
    if (isError) {
      modalCard.classList.remove("shake");
      void modalCard.offsetWidth;
      modalCard.classList.add("shake");
    }
  };
  
  if (!oldPassword || !newPassword || !confirmNewPassword) {
    showMsg("Please fill in all password fields.");
    return;
  }
  
  if (newPassword !== confirmNewPassword) {
    showMsg("New passwords do not match.");
    return;
  }
  
  try {
    const response = await fetch("/change-password", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ oldPassword: oldPassword, newPassword: newPassword })
    });
    
    const result = await response.json();
    
    if (response.ok) {
      closeSmoothly(changePasswordModal, () => {
        accountInfo.classList.remove("hidden");
        showNotification(result.message, "success");
        oldPasswordInput.value = "";
        newPasswordInput.value = "";
        confirmNewPasswordInput.value = "";
      });
    } else {
      showMsg(result.error);
    }
  } catch (error) {
    showMsg("Error updating password: " + error.message);
  }
});

[oldPasswordInput, newPasswordInput, confirmNewPasswordInput].forEach(input => {
  input?.addEventListener("input", () => {
    if (changePasswordMsg) changePasswordMsg.style.display = "none";
  });
});

// Delete account functionality
const deleteAccountBtn = document.getElementById("deleteAccountBtn");
const deleteConfirmModal = document.getElementById("deleteConfirmModal");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
const deletePasswordInput = document.getElementById("deletePasswordInput");
const deleteErrorMsg = document.getElementById("deleteErrorMsg");
const deletePasswordToggleBtn = document.getElementById("deletePasswordToggleBtn");

deleteAccountBtn?.addEventListener("click", function(e) {
  e.preventDefault();

  // Hide the account info modal first, then open deletion modal
  closeSmoothly(accountInfo, () => {
    deleteConfirmModal.classList.remove("hidden");
    deletePasswordInput.value = "";
    deleteErrorMsg.style.display = "none";
    deletePasswordInput.classList.remove("input-error");
    deletePasswordInput.type = "password";
    deletePasswordToggleBtn.textContent = "👁️";
    deleteConfirmModal.querySelector('.delete-confirm-content').classList.remove("shake");
  });
});

cancelDeleteBtn?.addEventListener("click", function() {
  closeSmoothly(deleteConfirmModal, () => {
    accountInfo.classList.remove("hidden");
  });
});

deletePasswordInput?.addEventListener("input", function() {
  this.classList.remove("input-error");
  deleteErrorMsg.style.display = "none";
});

deletePasswordToggleBtn?.addEventListener("click", function() {
  if (deletePasswordInput.type === "password") {
    deletePasswordInput.type = "text";
    this.textContent = "👁️‍🗨️";
  } else {
    deletePasswordInput.type = "password";
    this.textContent = "👁️";
  }
});

confirmDeleteBtn?.addEventListener("click", async function(e) {
  e.preventDefault();
  
  const password = deletePasswordInput.value;
  const modalContent = deleteConfirmModal.querySelector('.delete-confirm-content');
  
  const showErrorFeedback = (msg) => {
    deleteErrorMsg.textContent = msg;
    deleteErrorMsg.style.display = "block";
    deletePasswordInput.classList.add("input-error");
    
    // Trigger shake animation
    modalContent.classList.remove("shake");
    void modalContent.offsetWidth; // Trigger reflow to restart animation
    modalContent.classList.add("shake");
  };
  
  if (!password) {
    showErrorFeedback("Please enter your password.");
    return;
  }
  
  try {
    const response = await fetch("/delete-account", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ password: password })
    });
    
    const result = await response.json();
    
    if (response.ok) {
      closeSmoothly(deleteConfirmModal, () => {
        showNotification("Account deleted successfully. Redirecting to login...", "success");
        setTimeout(() => {
          window.location.href = "/login";
        }, 2000);
      });
    } else {
      showErrorFeedback("Error: " + result.error);
    }
  } catch (error) {
    showErrorFeedback("Error deleting account: " + error.message);
    console.error("Error:", error);
  }
});

// Load Sample Transactions
const testSamplesBtn = document.getElementById("testSamplesBtn");
const samplesModal = document.getElementById("samplesModal");
const closeSamplesModal = document.getElementById("closeSamplesModal");
const loadSafeSample = document.getElementById("loadSafeSample");
const loadFraudSample = document.getElementById("loadFraudSample");

// Open samples modal
testSamplesBtn?.addEventListener("click", function() {
  samplesModal.classList.remove("hidden");
});

// Close samples modal
closeSamplesModal?.addEventListener("click", function() {
  closeSmoothly(samplesModal);
});

// Close modal when clicking outside
samplesModal?.addEventListener("click", function(e) {
  if (e.target === samplesModal) {
    closeSmoothly(samplesModal);
  }
});

loadSafeSample?.addEventListener("click", async function(e) {
  e.preventDefault();
  try {
    const response = await fetch("/get-samples");
    const samples = await response.json();
    const safe = samples.safe;
    
    // Populate form with safe transaction
    document.getElementById("time").value = safe.time;
    document.getElementById("amount").value = safe.amount;
    document.getElementById("pcaComposite").value = 1;  // Default normal value
    
    // Store V values for submission
    form.dataset.vValues = JSON.stringify(safe.v_values);
    
    // Close modal and show message
    closeSmoothly(samplesModal, () => {
      showNotification("Safe transaction loaded! Click Analyze to test.", "success");
    });
  } catch (error) {
    showNotification("Error loading sample: " + error.message, "error");
  }
});

loadFraudSample?.addEventListener("click", async function(e) {
  e.preventDefault();
  try {
    const response = await fetch("/get-samples");
    const samples = await response.json();
    const fraud = samples.fraud;
    
    // Populate form with fraudulent transaction
    document.getElementById("time").value = fraud.time;
    document.getElementById("amount").value = fraud.amount;
    document.getElementById("pcaComposite").value = -8;  // Strong fraud indicator
    
    // Store V values for submission
    form.dataset.vValues = JSON.stringify(fraud.v_values);
    
    // Close modal and show message
    closeSmoothly(samplesModal, () => {
      showNotification("Fraudulent transaction loaded! Click Analyze to test.", "fraud");
    });
  } catch (error) {
    showNotification("Error loading sample: " + error.message, "error");
  }
});

function showNotification(message, type) {
  const notification = document.createElement("div");
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 25px;
    border-radius: 8px;
    font-weight: 600;
    z-index: 10000;
    animation: slideInRight 0.3s ease;
  `;
  
  if (type === "success") {
    notification.style.background = "rgba(0, 0, 0, 0.85)";
    notification.style.color = "#FFD700";
    notification.style.border = "2px solid rgba(255, 215, 0, 0.5)";
  } else if (type === "fraud") {
    notification.style.background = "rgba(255, 107, 107, 0.9)";
    notification.style.color = "#fff";
  } else {
    notification.style.background = "rgba(255, 100, 100, 0.9)";
    notification.style.color = "#fff";
  }
  
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transition = "opacity 0.3s ease";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Report Issue Modal Functionality
const helpBtn = document.getElementById("helpBtn");
const reportIssueModal = document.getElementById("reportIssueModal");
const closeReportBtn = document.getElementById("closeReportBtn");
const cancelReportBtn = document.getElementById("cancelReportBtn");
const submitReportBtn = document.getElementById("submitReportBtn");
const reportSubject = document.getElementById("reportSubject");
const reportDescription = document.getElementById("reportDescription");
const reportMsg = document.getElementById("reportMsg");

if (helpBtn) {
  helpBtn.addEventListener("click", function() {
    reportIssueModal.classList.remove("hidden");
    reportSubject.value = "";
    reportDescription.value = "";
    reportMsg.style.display = "none";
  });
}

if (closeReportBtn) {
  closeReportBtn.addEventListener("click", () => closeSmoothly(reportIssueModal));
}

if (cancelReportBtn) {
  cancelReportBtn.addEventListener("click", () => closeSmoothly(reportIssueModal));
}

if (reportIssueModal) {
  reportIssueModal.addEventListener("click", function(e) {
    if (e.target === reportIssueModal) {
      closeSmoothly(reportIssueModal);
    }
  });
}

if (submitReportBtn) {
  submitReportBtn.addEventListener("click", async function(e) {
    e.preventDefault();
    
    const subject = reportSubject.value.trim();
    const description = reportDescription.value.trim();
    
    if (!subject || !description) {
      reportMsg.textContent = "Please fill in all fields.";
      reportMsg.style.display = "block";
      reportMsg.style.color = "#ff6b6b";
      return;
    }
    
    submitReportBtn.disabled = true;
    submitReportBtn.innerHTML = '<span class="button-spinner"></span> Sending...';
    
    try {
      const response = await fetch("/report-issue", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ subject: subject, description: description })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        closeSmoothly(reportIssueModal, () => {
          showNotification("Issue reported successfully!", "success");
        });
      } else {
        reportMsg.textContent = result.error || "Failed to send report.";
        reportMsg.style.display = "block";
        reportMsg.style.color = "#ff6b6b";
      }
    } catch (error) {
      reportMsg.textContent = "An error occurred: " + error.message;
      reportMsg.style.display = "block";
      reportMsg.style.color = "#ff6b6b";
    } finally {
      submitReportBtn.disabled = false;
      submitReportBtn.textContent = "Submit Report";
    }
  });
}