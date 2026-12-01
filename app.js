(() => {
  const cfg = window.LOGICSTAGE_CONFIG || { provider: "demo", links: {} };

  // Wire configurable social URLs
  const setLink = (id, url) => {
    const el = document.getElementById(id);
    if (el && url) el.href = url;
  };
  setLink("link-instagram", cfg.links?.instagram);
  setLink("link-youtube", cfg.links?.youtube);
  setLink("link-tiktok", cfg.links?.tiktok);
  setLink("link-linkedin", cfg.links?.linkedin);

  // Waitlist form handling
  const form = document.getElementById("waitlist-form");
  const emailInput = document.getElementById("email-input");
  const submitBtn = document.getElementById("submit-btn");
  const btnLabel = submitBtn?.querySelector(".btn-label");
  const statusEl = document.getElementById("form-status");

  const setStatus = (msg, type) => {
    statusEl.textContent = msg;
    statusEl.className = `form-status ${type || ""}`;
    if (emailInput) {
      if (type === "error") {
        emailInput.setAttribute("aria-invalid", "true");
      } else {
        emailInput.removeAttribute("aria-invalid");
      }
    }
  };

  emailInput?.addEventListener("input", () => {
    if (emailInput.getAttribute("aria-invalid") === "true") {
      emailInput.removeAttribute("aria-invalid");
      setStatus("", "");
    }
  });

  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

  const saveLocalLead = (email) => {
    try {
      const key = "logicstage_waitlist_emails";
      const existing = JSON.parse(localStorage.getItem(key) || "[]");
      if (!existing.includes(email)) {
        existing.push(email);
        localStorage.setItem(key, JSON.stringify(existing));
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }
  };

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Honeypot bot guard
    const hp = form.querySelector(".hp-field");
    if (hp && hp.value.trim() !== "") return;

    const email = emailInput.value.trim();
    if (!isValidEmail(email)) {
      setStatus("Please enter a valid email address.", "error");
      emailInput.focus();
      return;
    }

    submitBtn.disabled = true;
    if (btnLabel) btnLabel.textContent = "Joining...";
    setStatus("", "");

    try {
      if (cfg.provider === "formspree" && cfg.endpoint) {
        const res = await fetch(cfg.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email,
            _subject: "New LogicStage Founding Waitlist Signup",
            source: "logicstage-waitlist",
            offer: "$49 Founding Launch (3 seats)",
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          const detail = Array.isArray(data?.errors)
            ? data.errors.map((x) => x.message).join(", ")
            : "Formspree rejected submission.";
          throw new Error(detail);
        }
      } else if (cfg.provider === "web3forms" && cfg.web3formsKey) {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: cfg.web3formsKey,
            subject: "New LogicStage Founding Waitlist Signup",
            email,
            message: `Founding waitlist signup: ${email}`,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error("Web3Forms error.");
      } else if (cfg.provider === "webhook" && cfg.endpoint) {
        const res = await fetch(cfg.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, createdAt: new Date().toISOString() }),
        });
        if (!res.ok) throw new Error("Webhook rejected submission.");
      } else {
        // Local preview mode before live endpoint is wired in config.js
        await new Promise((r) => setTimeout(r, 420));
        console.info(
          "[LogicStage Waitlist] Preview mode active — connect Formspree or Web3Forms in waitlist/config.js to receive real emails."
        );
      }

      saveLocalLead(email);
      emailInput.value = "";
      if (btnLabel) btnLabel.textContent = "You're In";
      setStatus(
        "✓ You're on the founding list — we'll notify you for the $49 launch!",
        "success"
      );

      setTimeout(() => {
        submitBtn.disabled = false;
        if (btnLabel) btnLabel.textContent = "Join Waitlist";
      }, 2800);
    } catch (err) {
      console.error(err);
      submitBtn.disabled = false;
      if (btnLabel) btnLabel.textContent = "Join Waitlist";
      setStatus(
        err?.message && err.message !== "Failed to fetch"
          ? err.message
          : "Something went wrong sending your signup. Please try again.",
        "error"
      );
    }
  });

  // 20s Teaser Modal controller
  const modal = document.getElementById("teaser-modal");
  const trigger = document.getElementById("teaser-trigger");
  const closeBtn = document.getElementById("modal-close");
  const video = document.getElementById("teaser-video");

  const openModal = () => {
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    closeBtn?.focus();
    video?.play().catch(() => {});
  };

  const closeModal = () => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    trigger?.focus();
  };

  trigger?.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
})();
