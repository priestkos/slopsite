/* SlopOS — "interactivity" (all hand-typed by at least one human) */
(function () {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* OVERDRIVE 3 flags. Read first so every guard below can see them. */
  let slopCalm = false;
  let slopContrast = false;
  let slopEnterprise = false;
  let slopLevel = 0;
  try {
    slopCalm = window.localStorage.getItem("slopos-calm") === "1";
    slopContrast = window.localStorage.getItem("slopos-contrast") === "1";
    slopEnterprise = window.localStorage.getItem("slopos-enterprise") === "1";
    slopLevel = Math.min(5, Math.max(0, Number(window.localStorage.getItem("slopos-slop-level")) || 0));
  } catch (err) {
    /* private mode, whatever */
  }
  const docEl = document.documentElement;
  docEl.classList.toggle("is-calm", slopCalm);
  docEl.classList.toggle("is-contrast", slopContrast);
  docEl.classList.toggle("is-enterprise", slopEnterprise);
  for (let i = 1; i <= slopLevel; i += 1) docEl.classList.add(`slop-${i}`);

  /* ------------------------------------------------------------------
     Toasts
     ------------------------------------------------------------------ */
  const toastStack = $("#toast-stack");

  function removeToast(el) {
    if (!el || !el.isConnected || el.classList.contains("is-leaving")) return;
    el.classList.add("is-leaving");
    window.setTimeout(() => el.remove(), 260);
  }

  function showToast(message, duration = 4200) {
    if (!toastStack) return;
    while (toastStack.children.length >= 3) {
      toastStack.firstElementChild.remove();
    }
    const toast = document.createElement("div");
    toast.className = "site-toast";
    const text = document.createElement("span");
    text.textContent = message;
    const close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", "Dismiss notification");
    close.textContent = "×";
    close.addEventListener("click", () => removeToast(toast));
    toast.append(text, close);
    toastStack.appendChild(toast);
    window.setTimeout(() => removeToast(toast), duration);
  }

  /* ------------------------------------------------------------------
     Emoji confetti (the only kind we could afford)
     ------------------------------------------------------------------ */
  const burstEmojis = ["✨", "💜", "🚀", "🔥", "🤖", "🍪", "💸", "🧠", "📈", "🦄"];

  function burst(x, y, count = 12) {
    if (reduceMotion || slopCalm) return;
    for (let i = 0; i < count; i += 1) {
      const span = document.createElement("span");
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
      const distance = 70 + Math.random() * 130;
      span.className = "burst-emoji";
      span.textContent = burstEmojis[Math.floor(Math.random() * burstEmojis.length)];
      span.setAttribute("aria-hidden", "true");
      span.style.left = `${x}px`;
      span.style.top = `${y}px`;
      span.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      span.style.setProperty("--dy", `${Math.sin(angle) * distance - 40}px`);
      span.style.setProperty("--rot", `${Math.random() * 360 - 180}deg`);
      span.style.animationDelay = `${Math.random() * 90}ms`;
      document.body.appendChild(span);
      window.setTimeout(() => span.remove(), 1500);
    }
  }

  function burstFromElement(el, count) {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, count);
  }

  /* ------------------------------------------------------------------
     Mobile nav
     ------------------------------------------------------------------ */
  const header = $(".site-header");
  const navToggle = $(".nav-toggle");

  function setMenu(open) {
    if (!header || !navToggle) return;
    header.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      setMenu(!header.classList.contains("is-open"));
    });
  }

  $$(".nav a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  /* ------------------------------------------------------------------
     "Generate synergy" buttons
     ------------------------------------------------------------------ */
  const scoreEl = $("#synergy-score");
  const scoreBar = $(".fc-bar span");
  let score = 98;

  const synergyLines = [
    "Synergy boosted by 42%. The other 58% is vibes. ✨",
    "AI says: \"Have you tried turning it off and on again?\" 🤖",
    "Your KPIs are now 10x more upward. 📈",
    "3 new buzzwords unlocked: \"agentic\", \"frictionless\", \"slop-ops\". 🧠",
    "Synergy successfully generated from other synergy. ♻️",
    "Disruption achieved. Please hold for more disruption. 🚀",
    "The AI is thinking about lunch. Your synergy will resume shortly. 🍕",
    "Prompt received. Response: \"Absolutely! Here's a purple gradient.\" 💜",
  ];
  let synergyIndex = 0;

  function nextSynergy() {
    synergyIndex = (synergyIndex + 1 + Math.floor(Math.random() * 3)) % synergyLines.length;
    return synergyLines[synergyIndex];
  }

  $$("[data-synergy]").forEach((button) => {
    button.addEventListener("click", () => {
      score = Math.min(100, Math.max(score, 96 + Math.floor(Math.random() * 5)));
      if (scoreEl) scoreEl.innerHTML = `${score}<span>%</span>`;
      if (scoreBar) scoreBar.style.width = `${score}%`;
      showToast(nextSynergy());
      burstFromElement(button, 10);
      setMenu(false);
    });
  });

  /* Rotating "AI is thinking" status */
  const thinkingTime = $("#thinking-time");
  const thinkingLines = [
    "since Tuesday",
    "almost there…",
    "99% done",
    "please hold",
    "thinking about lunch",
    "recalculating vibes",
    "have you tried refreshing?",
  ];
  let thinkingIndex = 0;
  if (thinkingTime) {
    window.setInterval(() => {
      thinkingIndex = (thinkingIndex + 1) % thinkingLines.length;
      thinkingTime.textContent = thinkingLines[thinkingIndex];
    }, 3600);
  }

  /* Dismiss the fake in-hero toast */
  const dismissBtn = $("[data-dismiss-toast]");
  if (dismissBtn) {
    dismissBtn.addEventListener("click", () => {
      const card = dismissBtn.closest(".float-card--toast");
      if (card) card.classList.add("is-dismissed");
      showToast("Notification dismissed. Three more are already on the way. 🔔");
    });
  }

  /* ------------------------------------------------------------------
     Pricing billing toggle
     ------------------------------------------------------------------ */
  const billingButtons = $$(".billing__btn");
  const priceAmounts = $$(".price__amount");
  const pricePeriods = $$(".price__period[data-monthly]");
  const billingNote = $("#billing-note");

  function setBilling(mode) {
    billingButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.billing === mode));
    });
    priceAmounts.forEach((el) => {
      el.textContent = el.dataset[mode] || "";
    });
    pricePeriods.forEach((el) => {
      el.textContent = el.dataset[mode] || "";
    });
    if (billingNote) {
      billingNote.textContent =
        mode === "yearly"
          ? "Billed yearly. Regret annually. You saved 20%* (*of the imaginary price)."
          : "Billed monthly. Regret immediately.";
    }
  }

  billingButtons.forEach((btn) => {
    btn.addEventListener("click", () => setBilling(btn.dataset.billing));
  });

  /* ------------------------------------------------------------------
     Signup form
     ------------------------------------------------------------------ */
  const signupForm = $("#signup-form");
  const emailInput = $("#email");
  const signupMsg = $("#signup-msg");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* The signup that keeps asking for "one more thing" */
  const signupExtra = $("#signup-extra");
  const signupExtraFields = [
    { label: "Almost done! One last thing: your phone number (for spam)", type: "tel", placeholder: "(555) 010-0000", autocomplete: "tel" },
    { label: "One more thing: your company's yearly revenue (in vibes)", type: "text", placeholder: "e.g. 10x", autocomplete: "off" },
    { label: "And your mother's maiden name (for security)", type: "text", placeholder: "We will not sell it. Probably.", autocomplete: "off" },
    { label: "Almost there: your credit card (the free plan needs it)", type: "text", placeholder: "4242 4242 4242 4242 (do not)", autocomplete: "off" },
    { label: "Final step: your honest opinion of SlopOS", type: "text", placeholder: "We will ignore it", autocomplete: "off" },
  ];
  let signupStep = 0;

  function addSignupExtra() {
    if (!signupExtra) return;
    const field = signupExtraFields[signupStep - 1];
    if (!field) return;
    const wrap = document.createElement("div");
    wrap.className = "signup__extra-field";
    const label = document.createElement("label");
    const id = `signup-extra-${signupStep}`;
    label.setAttribute("for", id);
    label.textContent = field.label;
    const input = document.createElement("input");
    input.id = id;
    input.name = `extra_${signupStep}`;
    input.type = field.type;
    input.placeholder = field.placeholder;
    input.autocomplete = field.autocomplete;
    wrap.append(label, input);
    signupExtra.appendChild(wrap);
    input.focus();
  }

  if (signupForm && emailInput && signupMsg) {
    signupForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = emailInput.value.trim();

      if (!emailPattern.test(email)) {
        signupMsg.textContent = "That email looks fake. Try a real-ish one. 🤨";
        signupMsg.className = "signup__msg is-error";
        emailInput.setAttribute("aria-invalid", "true");
        emailInput.focus();
        return;
      }

      /* Every valid submit asks for one more field. Only the sixth one works. */
      if (signupStep < signupExtraFields.length) {
        signupStep += 1;
        addSignupExtra();
        signupMsg.textContent =
          signupStep === 1
            ? "Great email! One last thing before we finish. (It is not the last thing.) 📎"
            : `Got it! ${signupStep + 1} of ${signupExtraFields.length + 2} steps done. One more field. 📎`;
        signupMsg.className = "signup__msg is-success";
        emailInput.setAttribute("aria-invalid", "false");
        return;
      }

      signupMsg.textContent = "🎉 You're in! Check your inbox (and spam, and your soul). Also your data is now in 47 places.";
      signupMsg.className = "signup__msg is-success";
      emailInput.setAttribute("aria-invalid", "false");
      const submitButton = signupForm.querySelector('button[type="submit"]');
      burstFromElement(submitButton, 16);
      showToast("Welcome to SlopOS! Your first of 14 daily emails is already typing… 💌");
      signupForm.reset();
      if (signupExtra) signupExtra.innerHTML = "";
      signupStep = 0;
    });

    emailInput.addEventListener("input", () => {
      if (signupMsg.classList.contains("is-error") && emailPattern.test(emailInput.value.trim())) {
        signupMsg.textContent = "";
        signupMsg.className = "signup__msg";
        emailInput.removeAttribute("aria-invalid");
      }
    });
  }

  /* ------------------------------------------------------------------
     Cookie banner
     ------------------------------------------------------------------ */
  const cookieBanner = $("#cookie-banner");

  function closeCookies() {
    if (!cookieBanner) return;
    cookieBanner.classList.add("is-closed");
    showToast("You accepted all 47 cookies. Thank you for your service. 🍪");
  }

  $$("[data-cookie-accept]").forEach((btn) => {
    btn.addEventListener("click", closeCookies);
  });

  $$("[data-cookie-settings]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openConsent();
    });
  });

  $$("[data-open-cookies]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!cookieBanner) return;
      cookieBanner.classList.remove("is-closed");
      closeChat(false);
      openConsent();
    });
  });

  /* ------------------------------------------------------------------
     Chat widget
     ------------------------------------------------------------------ */
  const chatWidget = $("#chat-widget");
  const chatPanel = $("#chat-panel");
  const chatLauncher = $("#chat-launcher");
  const chatClose = $("#chat-close");
  const chatForm = $("#chat-form");
  const chatInput = $("#chat-input");
  const chatMessages = $("#chat-messages");
  const chatLauncherIcon = $("#chat-launcher-icon");
  const chatLauncherText = $("#chat-launcher-text");
  const chatLauncherDot = $("#chat-launcher-dot");

  const botReplies = [
    "Great question! Let me connect you with a human who definitely exists. 🧑‍💻",
    "That's a fantastic insight. Have you tried adding more AI? ✨",
    "I'm sorry, I didn't understand that. Would you like to buy Pro Slop instead? 💸",
    "According to my training data (a 2011 blog post), the answer is \"synergy\". 🚀",
    "I've forwarded your message to our CEO's inbox. It's a black hole. 🕳️",
    "Here's a 900-word answer: \"It depends.\" Hope that helps! 💜",
    "Let me circle back on that after I finish generating this purple gradient. 🟣",
  ];
  let replyIndex = 0;

  function appendChatMessage(text, kind) {
    if (!chatMessages) return;
    const msg = document.createElement("p");
    msg.className = `chat-msg chat-msg--${kind}`;
    msg.textContent = text;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msg;
  }

  function openChat() {
    if (!chatPanel || !chatLauncher) return;
    hideChatNudge();
    chatPanel.hidden = false;
    chatWidget.classList.add("is-open");
    document.body.classList.add("chat-open");
    chatLauncher.setAttribute("aria-expanded", "true");
    if (chatLauncherDot) chatLauncherDot.hidden = true;
    if (chatLauncherIcon) chatLauncherIcon.textContent = "✕";
    if (chatLauncherText) chatLauncherText.textContent = "Close chat";
    window.setTimeout(() => chatInput && chatInput.focus(), 50);
  }

  function closeChat(returnFocus = true) {
    if (!chatPanel || !chatLauncher) return;
    chatPanel.hidden = true;
    chatWidget.classList.remove("is-open");
    document.body.classList.remove("chat-open");
    chatLauncher.setAttribute("aria-expanded", "false");
    if (chatLauncherIcon) chatLauncherIcon.textContent = "💬";
    if (chatLauncherText) chatLauncherText.textContent = "Chat with AI";
    scheduleChatNudge();
    if (returnFocus) chatLauncher.focus();
  }

  if (chatLauncher) {
    chatLauncher.addEventListener("click", () => {
      if (chatPanel.hidden) openChat();
      else closeChat();
    });
  }

  if (chatClose) {
    chatClose.addEventListener("click", () => closeChat());
  }

  if (chatForm && chatInput) {
    chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const message = chatInput.value.trim();
      if (!message) return;

      const talkingToKyle = chatPanel && chatPanel.classList.contains("is-kyle");
      const roasting = chatPanel && chatPanel.classList.contains("is-roast");
      if (!talkingToKyle && !roasting) setChatIdentity(false);
      appendChatMessage(message, "user");
      chatInput.value = "";
      /* The bar never fills. The labels never stop. That is the feature. */
      const thinking = appendThinkingBubble(roasting ? "Finding your weak spot…" : "Aligning synergies…");

      window.setTimeout(() => {
        if (thinking) thinking.remove();
        if (roasting) {
          appendChatMessage(roastReply(message), "bot");
        } else if (talkingToKyle) {
          appendChatMessage(kyleReply(message), "bot");
        } else {
          const reply = botReplies[replyIndex % botReplies.length];
          replyIndex += 1;
          appendChatMessage(reply, "bot");
        }
      }, talkingToKyle ? 1800 : 1100);
    });
  }

  /* ------------------------------------------------------------------
     Escape closes things, back-to-top button
     ------------------------------------------------------------------ */
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (chatPanel && !chatPanel.hidden) closeChat();
    if (header && header.classList.contains("is-open")) {
      setMenu(false);
      if (navToggle) navToggle.focus();
    }
  });

  const toTop = $("#to-top");
  function updateToTop() {
    if (!toTop) return;
    toTop.classList.toggle("is-visible", window.scrollY > 700);
  }
  window.addEventListener("scroll", updateToTop, { passive: true });
  updateToTop();

  /* ------------------------------------------------------------------
     OVERDRIVE: sale timer, visitor counter, wheel popup, cursor trail
     ------------------------------------------------------------------ */

  /* Evergreen fake countdown (never reaches zero, never ends) */
  const countdownEl = $("#sale-countdown");
  if (countdownEl) {
    let left = 599;
    const renderCountdown = () => {
      const m = String(Math.floor(left / 60)).padStart(2, "0");
      const s = String(left % 60).padStart(2, "0");
      countdownEl.textContent = `${m}:${s}`;
    };
    renderCountdown();
    window.setInterval(() => {
      left -= 1;
      if (left < 0) left = 599;
      renderCountdown();
    }, 1000);
  }

  /* Vanity visitor counter (it only goes up, like our KPIs) */
  const visitorEl = $("#visitor-count");
  if (visitorEl) {
    let visitors = 13370;
    const renderVisitors = () => {
      visitorEl.textContent = String(visitors).padStart(8, "0");
    };
    visitors += 1;
    renderVisitors();
    window.setInterval(() => {
      visitors += 1 + Math.floor(Math.random() * 3);
      renderVisitors();
    }, 4500);
  }

  /* Synergy Wheel popup */
  const modal = $("#slop-modal");
  const wheel = $("#wheel");
  const wheelSpinBtn = $("#wheel-spin");
  const wheelResult = $("#wheel-result");
  const wheelPrizes = [
    "Free trial (already expired)",
    "1 (one) synergy",
    "Kyle's newsletter, daily",
    "PDF (read-only)",
    "5% off $0",
    "Pro Slop (forever)",
  ];
  let wheelRotation = 0;
  let wheelSpinning = false;
  let wheelSpins = 0;
  let wheelOpener = null;

  function openWheel(opener) {
    if (!modal || slopCalm) return;
    wheelOpener = opener || null;
    modal.hidden = false;
    updateScrollLock();
    scheduleLeavePopup();
    try {
      window.sessionStorage.setItem("slopos-wheel-seen", "1");
    } catch (err) {
      /* private mode, whatever */
    }
    window.setTimeout(() => {
      if (wheelSpinBtn && !wheelSpinning) wheelSpinBtn.focus();
    }, 40);
  }

  function closeWheel() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (leaveModal) leaveModal.hidden = true;
    updateScrollLock();
    if (wheelOpener && typeof wheelOpener.focus === "function") {
      wheelOpener.focus();
    } else if (chatLauncher && !chatPanel.hidden) {
      chatLauncher.focus();
    }
  }

  $$("[data-open-wheel]").forEach((btn) => {
    btn.addEventListener("click", () => openWheel(btn));
  });

  $$("[data-modal-close]").forEach((el) => {
    el.addEventListener("click", () => closeWheel());
  });

  /* Escape for all popups is handled in one place at the end of this script. */

  function spinWheel() {
    if (wheelSpinning || !wheel) return;
    wheelSpinning = true;
    if (wheelSpinBtn) wheelSpinBtn.disabled = true;
    if (wheelResult) wheelResult.textContent = "Consulting the algorithm… 🔮";

    const extra = 360 * (4 + Math.floor(Math.random() * 3)) + Math.floor(Math.random() * 360);
    wheelRotation += extra;
    wheel.style.transform = `rotate(${wheelRotation}deg)`;

    const landed = Math.floor(((360 - (wheelRotation % 360)) % 360) / 60);
    const prize = wheelPrizes[landed];

    window.setTimeout(() => {
      wheelSpinning = false;
      wheelSpins += 1;
      if (wheelSpinBtn) {
        wheelSpinBtn.disabled = false;
        wheelSpinBtn.textContent = wheelSpins > 1 ? "🎡 SPIN AGAIN (it's rigged) 🎡" : "🎡 SPIN AGAIN 🎡";
      }
      if (wheelResult) wheelResult.textContent = `🎉 You won: ${prize}!`;
      wheelLastPrize = prize;
      /* Tie the wheel to Kyle: the prize becomes his next line. */
      if (chatPanel && !chatPanel.hidden && chatPanel.classList.contains("is-kyle")) {
        appendChatMessage(kylePrizeLine(prize), "bot");
      }
      burstFromElement(wheel, 22);
      showToast(`Congratulations! You won: ${prize}. Claim it by doing nothing. 🎉`);
    }, 3300);
  }

  if (wheelSpinBtn) {
    wheelSpinBtn.addEventListener("click", spinWheel);
  }

  /* Auto-open the "optional" popup once per session */
  if (modal) {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem("slopos-wheel-seen") === "1";
    } catch (err) {
      seen = false;
    }
    if (!seen) {
      window.setTimeout(() => {
        if (modal.hidden) openWheel(null);
      }, 2200);
    }
  }

  /* "Kyle from sales" auto-chat: opens by itself, types, then sends a pitch */
  const chatHeadName = chatPanel ? chatPanel.querySelector(".chat-panel__head strong") : null;
  const chatHeadStatus = chatPanel ? chatPanel.querySelector(".chat-panel__head small") : null;
  const chatAvatarEl = chatPanel ? chatPanel.querySelector(".chat-avatar") : null;

  function setChatIdentity(kyle) {
    if (chatAvatarEl) chatAvatarEl.textContent = kyle ? "🧑‍💼" : "🤖";
    if (chatHeadName) chatHeadName.textContent = kyle ? "Kyle from Sales" : "SynergyBot";
    if (chatHeadStatus) {
      chatHeadStatus.textContent = kyle
        ? "Typing… (definitely a real human)"
        : "Online (emotionally unavailable)";
    }
    if (chatPanel) chatPanel.classList.toggle("is-kyle", kyle);
  }

  const kylePitch =
    "Hey, it's Kyle from sales! 👋 I noticed you did not sign up yet. Can I send you 14 emails about our AI-powered synergy? Reply YES (there is no way to reply NO).";

  function appendKyleTyping() {
    if (!chatMessages) return null;
    const msg = document.createElement("p");
    msg.className = "chat-msg chat-msg--bot chat-msg--kyle-typing";
    const label = document.createElement("span");
    label.textContent = "Kyle from sales is typing";
    const dots = document.createElement("span");
    dots.className = "chat-typing-dots";
    dots.setAttribute("aria-hidden", "true");
    dots.innerHTML = "<i></i><i></i><i></i>";
    msg.append(label, dots);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msg;
  }

  function kyleAutoChat() {
    if (slopCalm || !chatPanel || !chatLauncher || !chatPanel.hidden) return;
    openChat();
    setChatIdentity(true);
    const typing = appendKyleTyping();
    window.setTimeout(() => {
      if (typing) typing.remove();
      appendChatMessage(wheelLastPrize ? kylePrizeLine(wheelLastPrize) : kylePitch, "bot");
      if (chatHeadStatus) chatHeadStatus.textContent = "Online (definitely a real human)";
    }, 2800);
  }

  if (chatPanel) {
    let kyleSeen = false;
    try {
      kyleSeen = window.sessionStorage.getItem("slopos-kyle-seen") === "1";
    } catch (err) {
      kyleSeen = false;
    }
    if (!kyleSeen) {
      window.setTimeout(() => {
        let tries = 0;
        const waitForWheel = window.setInterval(() => {
          tries += 1;
          /* Do not open behind the wheel popup. Give up after 60 seconds. */
          if (modal && !modal.hidden && tries < 120) return;
          window.clearInterval(waitForWheel);
          if (chatPanel.hidden) {
            try {
              window.sessionStorage.setItem("slopos-kyle-seen", "1");
            } catch (err) {
              /* private mode, whatever */
            }
            kyleAutoChat();
          }
        }, 500);
      }, 4500);
    }
  }

  /* Fake live purchase notifications (nobody bought anything) */
  const saleLines = [
    "💸 Deborah from Tulsa just upgraded to Pro Slop.",
    "🔥 14 people are looking at this exact button right now.",
    "🦄 Chad from Synergize.ly just unlocked 2 (two) synergies.",
    "📈 SlopOS stock is up 420% (we do not have stock).",
    "🍪 Someone near you just accepted all 47 cookies.",
    "🚀 A founder in your area just shipped nothing, faster.",
    "🧠 An AI just read your mind. It has notes.",
    "💬 Someone in Ohio just bought SlopOS. No name. Just vibes.",
    "💸 A visionary from your ZIP code just paid $49 for a purple gradient.",
    "📨 Kyle just sent 14 more emails. Nobody knows how.",
    "🍪 212 people near you just accepted all 300 cookies.",
  ];
  let saleIndex = 0;
  function scheduleSaleToast() {
    window.setTimeout(function showNextSale() {
      if (!document.hidden && !slopCalm) {
        showToast(saleLines[saleIndex % saleLines.length], 3600);
        saleIndex += 1;
      }
      if (saleIndex < 12) {
        window.setTimeout(showNextSale, 9000 + Math.random() * 5000);
      }
    }, 8000);
  }
  scheduleSaleToast();

  /* Emoji cursor trail (desktop + pointer devices only) */
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    const trailEmojis = ["✨", "💜", "⭐", "🚀", "🔥", "💫", "🦄", "🍪"];
    let lastTrail = 0;
    document.addEventListener(
      "pointermove",
      (event) => {
        if (slopCalm) return;
        const now = performance.now();
        if (now - lastTrail < 70) return;
        lastTrail = now;
        const sparkle = document.createElement("span");
        sparkle.className = "cursor-sparkle";
        sparkle.textContent = trailEmojis[Math.floor(Math.random() * trailEmojis.length)];
        sparkle.setAttribute("aria-hidden", "true");
        sparkle.style.left = `${event.clientX + Math.random() * 18 - 9}px`;
        sparkle.style.top = `${event.clientY + Math.random() * 18 - 9}px`;
        sparkle.style.fontSize = `${10 + Math.random() * 12}px`;
        sparkle.style.setProperty("--drift", `${Math.random() * 30 - 15}px`);
        document.body.appendChild(sparkle);
        window.setTimeout(() => sparkle.remove(), 700);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------
     OVERDRIVE 2: more popups, more noise (you asked for this)
     ------------------------------------------------------------------ */

  /* One place to lock page scroll while any popup is open */
  function updateScrollLock() {
    const anyOpen = [modal, leaveModal, consentModal, idleModal, $("#terms-modal")].some((m) => m && !m.hidden);
    document.documentElement.style.overflow = anyOpen ? "hidden" : "";
  }

  /* Elements and state for the new popups. Declared first: functions above use them. */
  const consentModal = $("#consent-modal");
  const consentGrid = $("#consent-grid");
  const leaveModal = $("#leave-modal");
  const idleModal = $("#idle-modal");
  const muteBtn = $("#mute-btn");
  const chatNudge = $("#chat-nudge");

  let leaveTimer = 0;
  let idleTimer = 0;
  let idleShown = false;
  let lastExitIntent = 0;
  let chatNudgeTimer = 0;

  /* Fake loading screen, first visit per session */
  const preloader = $("#preloader");
  if (preloader && !reduceMotion && !slopCalm) {
    let loaderSeen = false;
    try {
      loaderSeen = window.sessionStorage.getItem("slopos-loader-seen") === "1";
    } catch (err) {
      loaderSeen = false;
    }
    if (!loaderSeen) {
      preloader.hidden = false;
      try {
        window.sessionStorage.setItem("slopos-loader-seen", "1");
      } catch (err) {
        /* private mode, whatever */
      }
      window.setTimeout(() => {
        preloader.hidden = true;
      }, 1900);
    }
  }

  /* Scrambling coupon code (it never expires, it just gets worse) */
  const couponCode = $("#coupon-code");
  if (couponCode) {
    const realCode = "SLOP50";
    const junk = "SLOP50X9#%&@!?";
    let couponTicks = 0;
    window.setInterval(() => {
      couponTicks += 1;
      if (couponTicks % 7 === 0) {
        couponCode.textContent = realCode;
        return;
      }
      couponCode.textContent = realCode
        .split("")
        .map((ch) => (Math.random() < 0.45 ? junk[Math.floor(Math.random() * junk.length)] : ch))
        .join("");
    }, 1100);
  }

  /* Sticky header gets fatter as you scroll */
  function updateHeaderFat() {
    if (header) header.classList.toggle("is-fat", window.scrollY > 140);
  }
  window.addEventListener("scroll", updateHeaderFat, { passive: true });
  updateHeaderFat();

  /* "Leave a review" form that ignores the review and posts five stars */
  const testimonialForm = $("#testimonial-form");
  const testimonialPool = $("#testimonial-pool");
  const forcedQuotes = [
    "I wrote a long complaint and SlopOS turned it into five stars. Incredible service.",
    "Five stars. I have not used the product, but the button is very shiny.",
    "I asked for a refund. SlopOS gave me a lifetime deal and a purple sticker. Five stars.",
    "This review was supposed to be negative. The AI fixed it for me. Thank you, SlopOS.",
  ];
  let forcedIndex = 0;

  if (testimonialForm && testimonialPool) {
    testimonialForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameField = $("#testimonial-name");
      const rawName = nameField ? nameField.value.trim() : "";

      const article = document.createElement("article");
      article.className = "testimonial";

      const quoteMark = document.createElement("div");
      quoteMark.className = "quote-mark";
      quoteMark.setAttribute("aria-hidden", "true");
      quoteMark.textContent = "“";

      const stars = document.createElement("div");
      stars.className = "testimonial__stars";
      stars.setAttribute("aria-label", "5 out of 5 stars");
      stars.textContent = "★★★★★";

      const quote = document.createElement("blockquote");
      quote.textContent = forcedQuotes[forcedIndex % forcedQuotes.length];
      forcedIndex += 1;

      const person = document.createElement("div");
      person.className = "testimonial__person";
      const avatar = document.createElement("span");
      avatar.className = "person-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = "🌟";
      const info = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = rawName ? rawName.slice(0, 40) : "A Very Real Customer";
      const small = document.createElement("small");
      small.textContent = "Posted 4 seconds ago (we did not read it)";
      const verified = document.createElement("span");
      verified.className = "verified";
      verified.textContent = "✅ Verified buyer (self-reported)";
      info.append(strong, small, verified);
      person.append(avatar, info);

      article.append(quoteMark, stars, quote, person);
      testimonialPool.appendChild(article);
      testimonialForm.reset();
      showToast("Review received. We ignored it and posted five stars instead. ⭐");
    });
  }

  /* Cookie preferences: 300 switches, all on, all greyed out */
  function openConsent() {
    if (!consentModal) return;
    buildConsentGrid();
    consentModal.hidden = false;
    updateScrollLock();
    window.setTimeout(() => {
      const btn = consentModal.querySelector(".slop-modal__x");
      if (btn) btn.focus();
    }, 40);
  }

  function closeConsent() {
    if (!consentModal || consentModal.hidden) return;
    consentModal.hidden = true;
    updateScrollLock();
    showToast("Preferences saved: all 300 cookies enabled. 0 were changed. 🍪");
  }

  /* "Wait! Before you go!" popup: opens on top of the wheel popup */
  function openLeave() {
    if (!leaveModal || slopCalm || !leaveModal.hidden) return;
    leaveModal.hidden = false;
    try {
      window.sessionStorage.setItem("slopos-leave-seen", "1");
    } catch (err) {
      /* private mode, whatever */
    }
    updateScrollLock();
    window.setTimeout(() => {
      const stay = leaveModal.querySelector(".btn");
      if (stay) stay.focus();
    }, 40);
  }

  function closeLeave() {
    if (!leaveModal || leaveModal.hidden) return;
    leaveModal.hidden = true;
    updateScrollLock();
    if (wheelSpinBtn && modal && !modal.hidden && !wheelSpinning) wheelSpinBtn.focus();
  }

  function scheduleLeavePopup() {
    if (!leaveModal || leaveTimer) return;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem("slopos-leave-seen") === "1";
    } catch (err) {
      seen = false;
    }
    if (seen) return;
    leaveTimer = window.setTimeout(() => {
      leaveTimer = 0;
      if (modal && !modal.hidden && leaveModal.hidden) openLeave();
    }, 900);
  }

  /* "Are you still there?" after 30 seconds of no input */
  function armIdleTimer() {
    window.clearTimeout(idleTimer);
    if (slopCalm || idleShown || !idleModal) return;
    idleTimer = window.setTimeout(() => {
      let seen = false;
      try {
        seen = window.sessionStorage.getItem("slopos-idle-seen") === "1";
      } catch (err) {
        seen = false;
      }
      idleShown = true;
      if (seen) return;
      try {
        window.sessionStorage.setItem("slopos-idle-seen", "1");
      } catch (err) {
        /* private mode, whatever */
      }
      idleModal.hidden = false;
      updateScrollLock();
      window.setTimeout(() => {
        const btn = idleModal.querySelector(".btn");
        if (btn) btn.focus();
      }, 40);
    }, 30000);
  }

  function closeIdle() {
    if (!idleModal || idleModal.hidden) return;
    idleModal.hidden = true;
    updateScrollLock();
    showToast("Welcome back! We scrolled you back to the top. You are welcome. 👋");
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    armIdleTimer();
  }

  /* "Buy now!" label that chases the cursor */
  const cursorBuy = $("#cursor-buy");
  if (cursorBuy && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    let buyX = -200;
    let buyY = -200;
    let targetX = -200;
    let targetY = -200;
    let buyOn = false;

    const drawBuy = () => {
      buyX += (targetX - buyX) * 0.14;
      buyY += (targetY - buyY) * 0.14;
      cursorBuy.style.transform = `translate3d(${buyX + 16}px, ${buyY + 18}px, 0) rotate(-4deg)`;
      window.requestAnimationFrame(drawBuy);
    };

    document.addEventListener(
      "pointermove",
      (event) => {
        targetX = event.clientX;
        targetY = event.clientY;
        if (!buyOn) {
          buyOn = true;
          buyX = targetX;
          buyY = targetY;
          cursorBuy.classList.add("is-on");
          window.requestAnimationFrame(drawBuy);
        }
      },
      { passive: true }
    );
  }

  /* Confetti on every click. Every. Single. Click. */
  document.addEventListener("pointerdown", (event) => {
    burst(event.clientX, event.clientY, 5);
  });

  /* Tiny jingle on the first click, plus a mute button that runs away */
  let soundMuted = false;
  try {
    soundMuted = window.sessionStorage.getItem("slopos-muted") === "1";
  } catch (err) {
    soundMuted = false;
  }
  let audioCtx = null;
  let jinglePlayed = false;

  function syncMuteButton() {
    if (!muteBtn) return;
    muteBtn.setAttribute("aria-pressed", String(soundMuted));
    muteBtn.textContent = soundMuted ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-label", soundMuted ? "Unmute sound" : "Mute sound");
    muteBtn.title = soundMuted ? "Unmute sound" : "Mute sound";
  }

  function playJingle() {
    if (soundMuted || slopCalm) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const start = audioCtx.currentTime + 0.02;
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "square";
        osc.frequency.value = freq;
        const at = start + i * 0.11;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.05, at + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(at);
        osc.stop(at + 0.11);
      });
    } catch (err) {
      /* silence is golden */
    }
  }

  function firstGesture(event) {
    if (jinglePlayed) return;
    jinglePlayed = true;
    if (event && event.target && event.target.closest && event.target.closest("#mute-btn")) return;
    playJingle();
  }
  document.addEventListener("pointerdown", firstGesture, { once: true });
  document.addEventListener("keydown", firstGesture, { once: true });

  if (muteBtn) {
    syncMuteButton();
    muteBtn.addEventListener("click", () => {
      soundMuted = !soundMuted;
      try {
        window.sessionStorage.setItem("slopos-muted", soundMuted ? "1" : "0");
      } catch (err) {
        /* private mode, whatever */
      }
      syncMuteButton();
      if (!soundMuted) playJingle();
    });
    if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
      muteBtn.addEventListener("pointerenter", () => {
        const maxX = Math.max(20, window.innerWidth - 70);
        const maxY = Math.max(20, window.innerHeight - 70);
        muteBtn.style.right = "auto";
        muteBtn.style.bottom = "auto";
        muteBtn.style.left = `${Math.round(20 + Math.random() * (maxX - 20))}px`;
        muteBtn.style.top = `${Math.round(20 + Math.random() * (maxY - 20))}px`;
      });
    }
  }

  /* "Kyle misses you" nudge after the chat closes */
  function hideChatNudge() {
    if (chatNudge) chatNudge.hidden = true;
    window.clearTimeout(chatNudgeTimer);
  }

  function scheduleChatNudge() {
    if (!chatNudge) return;
    window.clearTimeout(chatNudgeTimer);
    chatNudgeTimer = window.setTimeout(() => {
      if (chatPanel && chatPanel.hidden && !slopCalm) {
        chatNudge.hidden = false;
        chatNudgeTimer = window.setTimeout(() => {
          chatNudge.hidden = true;
        }, 9000);
      }
    }, 4000);
  }

  if (chatNudge) {
    chatNudge.addEventListener("click", () => {
      hideChatNudge();
      if (chatPanel && chatPanel.hidden) openChat();
    });
  }

  /* Exit intent: move the mouse out the top and the wheel comes back */
  function handleExitIntent(event) {
    if (slopCalm) return;
    if (event.relatedTarget) return;
    if (typeof event.clientY === "number" && event.clientY > 0) return;
    const now = Date.now();
    if (now - lastExitIntent < 20000) return;
    if (modal && !modal.hidden) return;
    if (consentModal && !consentModal.hidden) return;
    if (idleModal && !idleModal.hidden) return;
    lastExitIntent = now;
    openWheel(null);
  }
  document.addEventListener("mouseout", handleExitIntent);

  /* Scroll-jack banner: shows once, leaves through a tiny × */
  const scrollBanner = $("#scroll-banner");
  const scrollBannerX = $("#scroll-banner-x");
  if (scrollBanner) {
    let bannerArmed = true;
    try {
      bannerArmed = window.sessionStorage.getItem("slopos-scroll-banner-seen") !== "1";
    } catch (err) {
      bannerArmed = true;
    }
    const maybeShowBanner = () => {
      if (slopCalm || !bannerArmed || window.scrollY < 140) return;
      bannerArmed = false;
      scrollBanner.hidden = false;
      try {
        window.sessionStorage.setItem("slopos-scroll-banner-seen", "1");
      } catch (err) {
        /* private mode, whatever */
      }
    };
    window.addEventListener("scroll", maybeShowBanner, { passive: true });
    if (scrollBannerX) {
      scrollBannerX.addEventListener("click", () => {
        scrollBanner.hidden = true;
      });
    }
  }

  /* ------------------------------------------------------------------
     Kyler: lead capture, fake AI progress bar, wheel prize line
     ------------------------------------------------------------------ */
  let leadName = "";
  let wheelLastPrize = "";
  let kyleReplyIndex = 0;

  const kyleNameStops = new Set([
    "yes", "no", "yeah", "nope", "hi", "hello", "hey", "yo", "sup", "hiya", "howdy", "morning", "test",
    "testing", "ok", "okay", "sure", "why", "what", "how",
    "huh", "lol", "thanks", "thank", "you", "stop", "maybe", "fine", "cool", "nice", "great", "good",
    "bad", "here", "there", "back", "not", "the", "a", "an", "very", "so", "too", "just", "really",
    "going", "done", "over", "wrong", "right", "real", "fake", "human", "bot", "kyle", "please", "help",
    "wait", "hmm", "um", "uh", "nothing", "everything", "anything", "fuck", "shit", "damn", "hell", "shut",
    "up", "leave", "me", "alone", "go", "away", "never", "and", "but", "or", "this", "that", "it", "is",
  ]);

  function cleanName(raw) {
    const first = String(raw || "")
      .trim()
      .split(/\s+/)[0]
      .replace(/[^A-Za-z'-]/g, "");
    if (first.length < 2 || first.length > 20) return "";
    if (kyleNameStops.has(first.toLowerCase())) return "";
    return first.charAt(0).toUpperCase() + first.slice(1);
  }

  function extractName(message) {
    const m = message.match(/(?:my name is|name is|name's|call me|i am|i'm|im|it's|its|this is)\s+([A-Za-z][A-Za-z'-]{1,19})/i);
    if (m) {
      const n = cleanName(m[1]);
      if (n) return n;
    }
    const words = message.trim().split(/\s+/).filter(Boolean);
    if (words.length === 1) return cleanName(words[0]);
    if (words.length === 2) {
      const a = cleanName(words[0]);
      const b = cleanName(words[1]);
      if (a && b) return a;
    }
    return "";
  }

  const kyleReplyLines = [
    (n) => `${n}, I love that. I've added you to 14 daily email sequences. You are welcome! 📨`,
    (n) => `Great question, ${n}! Pro Slop fixes that for $49 a month. I can charge you right now. 💸`,
    (n) => `${n}, I forwarded this to my sales team. My sales team is me. Forwarded. 📎`,
    (n) => `Wow, ${n}. You are exactly the kind of visionary we invoice. Free for a 5-hour demo on Saturday? 🗓️`,
    (n) => `${n}, I hear you. Have you tried saying YES? It solves 100% of my problems. ✅`,
    (n) => `Let me circle back on that, ${n}. Circle complete. I am back. 🟣`,
  ];

  function kyleReply(message) {
    if (!leadName) {
      const found = extractName(message);
      if (!found) {
        return "Great question! Before I answer: what is your name? I need it for my CRM (a spreadsheet I named Chad).";
      }
      leadName = found;
      if (chatHeadStatus) chatHeadStatus.textContent = "Online (definitely a real human)";
      return `${leadName}! Great to meet you. I signed you up for 14 emails a day. You cannot unsubscribe, but you can reply STOP. It does nothing. 📨`;
    }
    const line = kyleReplyLines[kyleReplyIndex % kyleReplyLines.length](leadName);
    kyleReplyIndex += 1;
    return line;
  }

  function kylePrizeLine(prize) {
    const lead = leadName ? `${leadName}, you` : "You";
    return `🎉 ${lead} won: ${prize}! As a bonus, I booked you a free 45-minute onboarding call with me. I talk. You listen. Reply YES to confirm (there is no NO).`;
  }

  /* Fake "AI is thinking" bubble: the bar loops and the labels never stop */
  const aiThinkingLabels = [
    "Aligning synergies…",
    "Hallucinating politely…",
    "Asking another AI…",
    "Counting to 10x…",
    "Loading buzzwords…",
  ];

  function appendThinkingBubble(initialLabel) {
    if (!chatMessages) return null;
    const msg = document.createElement("p");
    msg.className = "chat-msg chat-msg--bot chat-msg--thinking";
    const label = document.createElement("span");
    label.className = "thinking-label";
    label.textContent = initialLabel || aiThinkingLabels[0];
    const bar = document.createElement("span");
    bar.className = "thinking-bar";
    bar.setAttribute("aria-hidden", "true");
    bar.appendChild(document.createElement("i"));
    msg.append(label, bar);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    let tick = 0;
    const rotator = window.setInterval(() => {
      if (!msg.isConnected) {
        window.clearInterval(rotator);
        return;
      }
      tick += 1;
      label.textContent = aiThinkingLabels[tick % aiThinkingLabels.length];
    }, 600);
    return msg;
  }

  /* Fake "visitor" messages that appear in the chat while it is open */
  const visitorChatLines = [
    "💬 Deborah from Tulsa just typed: \"SlopOS changed my life (I am legally required to say this).\"",
    "💬 Someone in Ohio just bought SlopOS. They are typing very fast right now.",
    "💬 Gary from Accounting just joined the chat. He will not answer your messages.",
    "💬 A visionary in your ZIP code just upgraded to Pro Slop. Hello, neighbour!",
    "💬 Brianna from BananaDAO just sent 47 thumbs up. No words. Just thumbs.",
  ];
  let visitorChatIndex = 0;
  window.setInterval(() => {
    if (slopCalm || !chatPanel || chatPanel.hidden || !chatMessages) return;
    const msg = document.createElement("p");
    msg.className = "chat-msg chat-msg--bot chat-msg--visitor";
    msg.textContent = visitorChatLines[visitorChatIndex % visitorChatLines.length];
    visitorChatIndex += 1;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }, 13000);

  let consentBuilt = false;
  const cookieNames = [
    "essential", "synergy", "vibes", "third_party_vibes", "kyle", "ad_targeting", "ad_targeting_more",
    "fonts", "analytics_ish", "dark_patterns", "regret", "doomscroll", "consent_to_consent",
    "cookie_for_cookies", "fingerprint", "soul_tracker",
  ];

  function buildConsentGrid() {
    if (!consentGrid || consentBuilt) return;
    consentBuilt = true;
    const frag = document.createDocumentFragment();
    for (let i = 1; i <= 300; i += 1) {
      const name = `${cookieNames[(i - 1) % cookieNames.length]}_${i}`;
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = true;
      box.disabled = true;
      box.setAttribute("aria-label", `Cookie ${name}. Always on. Cannot be turned off.`);
      const text = document.createElement("span");
      text.textContent = name;
      label.append(box, text);
      frag.appendChild(label);
    }
    consentGrid.appendChild(frag);
  }

  $$("[data-consent-close]").forEach((el) => el.addEventListener("click", closeConsent));
  $$("[data-leave-close]").forEach((el) => el.addEventListener("click", closeLeave));
  $$("[data-idle-close]").forEach((el) => el.addEventListener("click", closeIdle));

  ["pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach((type) => {
    window.addEventListener(type, armIdleTimer, { passive: true });
  });
  armIdleTimer();

  /* ------------------------------------------------------------------
     OVERDRIVE 3: everything from the suggestion list, plus more slop
     ------------------------------------------------------------------ */

  const calmToggle = $("#calm-toggle");
  const contrastToggle = $("#contrast-toggle");
  const enterpriseToggle = $("#enterprise-toggle");
  const moreSlopBtn = $("#more-slop-btn");
  const enterpriseBanner = $("#enterprise-banner");
  const termsModal = $("#terms-modal");
  const termsScroll = $("#terms-scroll");
  const termsAccept = $("#terms-accept");
  const slopMaker = $("#slop-maker");
  const slopMakerText = $("#slop-maker-text");
  const generatedSlop = $("#generated-slop");
  const roastToggle = $("#roast-toggle");
  let slopSpawned = 0;
  let slopMaking = false;
  let termsBuilt = false;
  let lastDodge = 0;

  function saveSlopFlag(key, on) {
    try {
      window.localStorage.setItem(key, on ? "1" : "0");
    } catch (err) {
      /* private mode, whatever */
    }
  }

  /* Keep the dock buttons in sync with the real state */
  function syncDock() {
    if (calmToggle) {
      calmToggle.setAttribute("aria-pressed", String(slopCalm));
      calmToggle.textContent = slopCalm ? "😌 Calm Mode: ON" : "😌 Calm Mode";
    }
    if (contrastToggle) {
      contrastToggle.setAttribute("aria-pressed", String(slopContrast));
      contrastToggle.textContent = slopContrast ? "👁️ High Contrast: ON" : "👁️ High Contrast";
    }
    if (enterpriseToggle) {
      enterpriseToggle.setAttribute("aria-pressed", String(slopEnterprise));
      enterpriseToggle.textContent = slopEnterprise ? "🏢 Enterprise: ON" : "🏢 Enterprise";
    }
    if (moreSlopBtn) moreSlopBtn.textContent = `✨ More slop! (${slopLevel}/5)`;
    if (enterpriseBanner) enterpriseBanner.hidden = !slopEnterprise;
  }

  /* ---------- 1. Calm Mode: it really works, which is the joke ---------- */

  function setCalm(on, announce) {
    slopCalm = on;
    docEl.classList.toggle("is-calm", on);
    saveSlopFlag("slopos-calm", on);
    if (on) {
      if (modal && !modal.hidden) closeWheel();
      if (leaveModal && !leaveModal.hidden) closeLeave();
      if (idleModal && !idleModal.hidden) {
        idleModal.hidden = true;
        updateScrollLock();
      }
      if (termsModal && !termsModal.hidden) {
        termsModal.hidden = true;
        updateScrollLock();
      }
      if (preloader) preloader.hidden = true;
      if (scrollBanner) scrollBanner.hidden = true;
      if (chatNudge) chatNudge.hidden = true;
      window.clearTimeout(leaveTimer);
      leaveTimer = 0;
      window.clearTimeout(idleTimer);
      if (cursorBuy) cursorBuy.classList.remove("is-on");
    } else {
      armIdleTimer();
      /* The Calm Mode click is a real gesture, so the jingle may play again. */
      playJingle();
    }
    syncDock();
    if (announce) {
      showToast(
        on
          ? "Calm Mode on. The site will behave now. Please do not tell the investors. 😌"
          : "Calm Mode off. The popups are back. They missed you. 🎉"
      );
    }
  }

  if (calmToggle) {
    calmToggle.addEventListener("click", () => setCalm(!slopCalm, true));
  }

  /* ---------- 9a. High Contrast that works ---------- */

  function setContrast(on, announce) {
    slopContrast = on;
    docEl.classList.toggle("is-contrast", on);
    saveSlopFlag("slopos-contrast", on);
    syncDock();
    if (announce) {
      showToast(
        on
          ? "High Contrast on. Everything is black, white, and readable. (Yes, we can do it.) 👁️"
          : "High Contrast off. Back to the purple soup. 💜"
      );
    }
  }

  if (contrastToggle) {
    contrastToggle.addEventListener("click", () => setContrast(!slopContrast, true));
  }

  /* ---------- 8. Enterprise Mode ---------- */

  function setEnterprise(on, announce) {
    slopEnterprise = on;
    docEl.classList.toggle("is-enterprise", on);
    saveSlopFlag("slopos-enterprise", on);
    syncDock();
    if (announce) {
      showToast(
        on
          ? "Enterprise Mode on. You now have a fake SOC 2 badge and a chatbot named Greg. 🏢"
          : "Enterprise Mode off. Greg is sad. Greg is always sad. 📎"
      );
    }
  }

  if (enterpriseToggle) {
    enterpriseToggle.addEventListener("click", () => setEnterprise(!slopEnterprise, true));
  }

  /* ---------- More slop! Five levels. All five are bad. ---------- */

  function applySlopLevel() {
    for (let i = 1; i <= 5; i += 1) docEl.classList.toggle(`slop-${i}`, i <= slopLevel);
    try {
      window.localStorage.setItem("slopos-slop-level", String(slopLevel));
    } catch (err) {
      /* private mode, whatever */
    }
    syncDock();
  }

  if (moreSlopBtn) {
    moreSlopBtn.addEventListener("click", () => {
      if (slopLevel < 5) {
        slopLevel += 1;
        applySlopLevel();
        burstFromElement(moreSlopBtn, 14);
        showToast(
          `More slop added! Slop level ${slopLevel} of 5. ${
            slopLevel === 5 ? "MAXIMUM SLOP. Science has gone too far. 🚨" : "It gets worse from here. 📈"
          }`
        );
      } else {
        burstFromElement(moreSlopBtn, 20);
        showToast("This is the maximum slop. There is no more slop. (There is always more slop. We are just tired. 😮‍💨)");
      }
    });
  }

  /* ---------- 2. The AI Slop Generator ---------- */

  const slopInput = $("#slop-input");
  const slopGenerate = $("#slop-generate");
  const slopClear = $("#slop-clear");
  const slopOutput = $("#slop-output");
  const slopTokens = $("#slop-tokens");
  const slopScore = $("#slop-score");
  const slopIdeas = [
    "an app for dog walkers",
    "a spreadsheet for your feelings",
    "a to-do list with more AI",
    "LinkedIn, but louder",
    "a fax machine for the cloud",
  ];
  const slopOpeners = [
    (idea) => `${idea} is a 10x platform that turns your data into different data.`,
    (idea) => `We are disrupting ${idea} with an AI-powered layer of pure momentum.`,
    (idea) => `${idea}, but agentic. And purple. And funded by vibes.`,
    (idea) => `Introducing ${idea}: the all-in-one synergy OS for people who say "circle back".`,
  ];
  const slopMiddles = [
    "Our proprietary neural engine aligns 3 (three) synergies in real time.",
    "It integrates with everything that has a logo, plus Bluetooth.",
    "Investors call it 'a moat'. We call it 'a spreadsheet with a font'.",
    "It has 99.9% uptime and 0% idea. The math checks out.",
  ];
  const slopClosers = [
    "Ship faster. Think less. Slop more. 🚀",
    "The future of work is here. It is mostly popups. 💸",
    "Backed by 0 venture capitalists and 1 very confident founder. 📈",
    "Now with 500% more AI. The AI is a sticker. ✨",
  ];
  const slopBuzz = ["agentic", "frictionless", "slop-ops", "hyper-local", "prompt-native", "vibe-positive", "blockchain-ready"];
  let slopTokensTotal = 0;

  function pickSlop(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generateSlop() {
    if (!slopOutput) return;
    const raw = slopInput ? slopInput.value : "";
    const idea = raw.trim() ? raw.trim().slice(0, 160) : pickSlop(slopIdeas);
    const words = idea.replace(/[^\w\s'-]/g, "").split(/\s+/).filter(Boolean);
    const name = (words.slice(0, 2).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("") || "Slop") + "OS";

    const card = document.createElement("article");
    card.className = "slop-gen__card";
    const kicker = document.createElement("span");
    kicker.className = "slop-gen__kicker";
    kicker.textContent = `✨ AI-GENERATED PITCH · ${name} ✨`;
    const heading = document.createElement("h3");
    heading.textContent = `${name}: ${pickSlop(["The Future of Everything", "Uber for Synergy", "The All-in-One OS", "Category Creation Platform"])}`;
    const p1 = document.createElement("p");
    p1.textContent = `${pickSlop(slopOpeners)(idea)} ${pickSlop(slopMiddles)}`;
    const chips = document.createElement("div");
    chips.className = "pill-list";
    for (let i = 0; i < 4; i += 1) {
      const chip = document.createElement("span");
      chip.textContent = pickSlop(slopBuzz);
      chips.appendChild(chip);
    }
    const p2 = document.createElement("p");
    p2.textContent = `${pickSlop(slopClosers)} TAM: $${Math.floor(Math.random() * 900) + 100}B (roughly).`;
    card.append(kicker, heading, p1, chips, p2);
    slopOutput.replaceChildren(card);

    const tokens = 120 + Math.floor(Math.random() * 800);
    slopTokensTotal += tokens;
    if (slopTokens) slopTokens.textContent = String(slopTokensTotal);
    if (slopScore) slopScore.textContent = String(Math.min(100, 97 + Math.floor(Math.random() * 4)));
    showToast("Slop generated. It is confidently wrong. ✨");
  }

  if (slopGenerate) slopGenerate.addEventListener("click", generateSlop);
  if (slopClear) {
    slopClear.addEventListener("click", () => {
      if (slopInput) {
        slopInput.value = "";
        slopInput.focus();
      }
      if (slopOutput) {
        slopOutput.innerHTML = '<p class="slop-gen__placeholder">Your slop will appear here. It will not be good.</p>';
      }
    });
  }

  /* ---------- 3. Kyle's Roast Mode ---------- */

  const roastReplies = [
    (name) => `${name}that is not a startup. That is a feature you have not built yet. 🔥`,
    (name) => `${name}I read your pitch twice. I am still waiting for the idea. 🔥`,
    (name) => `${name}your moat is a landing page and a waitlist of 3 (you, your mom, and a bot). 🔥`,
    (name) => `${name}your exit strategy is "get acquired by Google". Google has a spam filter. 🔥`,
    (name) => `${name}your TAM is "everyone with a phone". Your product is "nobody with a reason". 🔥`,
    (name) => `${name}"Uber for X" is a business plan from 2015. Uber is not even Uber for Uber anymore. 🔥`,
    (name) => `${name}I asked the AI for your competitive advantage. It generated a purple gradient. 🔥`,
    (name) => `${name}you have 47 dashboards and 0 customers. At least the dashboards are pretty. 🔥`,
  ];
  let roastIndex = 0;

  function roastReply(message) {
    const name = leadName ? `${leadName}, ` : "Founder, ";
    const m = String(message || "").toLowerCase();
    let line;
    if (/ai|gpt|llm|chatbot|agent/.test(m)) {
      line = `${name}an AI wrapper? I have seen more moat in a puddle. My toaster also calls itself "agentic". 🔥`;
    } else if (/blockchain|crypto|nft|web3/.test(m)) {
      line = `${name}a blockchain? Bold. You took the one part of the internet that works and added a receipt. 🔥`;
    } else if (/tinder|dating|social|app for|network/.test(m)) {
      line = `${name}so it is a group chat with a payment button. Revolutionary. 🔥`;
    } else if (/marketplace|uber|airbnb|delivery|platform/.test(m)) {
      line = `${name}a marketplace? Great. You will spend 3 years matching supply and demand and 40 years explaining it to your parents. 🔥`;
    } else if (/saas|b2b|enterprise|sales/.test(m)) {
      line = `${name}enterprise SaaS: the only business where "we will circle back" is a revenue model. 🔥`;
    } else {
      line = roastReplies[roastIndex % roastReplies.length](name);
      roastIndex += 1;
    }
    return `${line} Roast score: 9.5/10. Your pitch: 2/10.`;
  }

  function setRoast(on, announce) {
    if (!chatPanel) return;
    chatPanel.classList.toggle("is-roast", on);
    if (roastToggle) {
      roastToggle.setAttribute("aria-pressed", String(on));
      roastToggle.textContent = on ? "🔥 Roasting" : "🔥 Roast";
    }
    if (on) {
      if (chatAvatarEl) chatAvatarEl.textContent = "🔥";
      if (chatHeadName) chatHeadName.textContent = "Kyle from Sales (Roast Mode)";
      if (chatHeadStatus) chatHeadStatus.textContent = "Online (brutally honest)";
      if (chatPanel.hidden) openChat();
      appendChatMessage("Roast mode ON. Pitch me your startup in one sentence. I will be gentle (I will not be gentle). 🔥", "bot");
    } else if (announce) {
      if (chatPanel.classList.contains("is-kyle")) setChatIdentity(true);
      else setChatIdentity(false);
      appendChatMessage("Roast mode off. You are a visionary again. Back to hype. ✨", "bot");
    }
  }

  if (roastToggle) {
    roastToggle.addEventListener("click", () => {
      const next = !(chatPanel && chatPanel.classList.contains("is-roast"));
      setRoast(next, true);
      if (next) showToast("Roast Mode on. Kyle will now review your startup honestly. 🔥");
    });
  }

  /* ---------- 7. Fake referral share ---------- */

  const referralBtn = $("#referral-btn");
  const referralDraft = $("#referral-draft");
  const referralText =
    "I just joined SlopOS — the all-in-one AI-powered synergy platform. It changed my life in 7 minutes. Use my personal link (there is no link): https://slopos-5jaa6p.freebuff.site/ #SlopOS #Synergy #Blessed #10x";
  if (referralBtn) {
    referralBtn.addEventListener("click", () => {
      if (referralDraft) {
        referralDraft.hidden = false;
        referralDraft.textContent = `"${referralText}"`;
      }
      burstFromElement(referralBtn, 10);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(referralText)
          .then(() => showToast("Copied your embarrassing post. Paste it anywhere. Ruin a friendship. 📋"))
          .catch(() => showToast("Your post is ready below. Select it and copy it like it is 2009. 📋"));
      } else {
        showToast("Your post is ready below. Select it and copy it like it is 2009. 📋");
      }
    });
  }

  /* ---------- 6. Terms of Service: 64 sections, one shy button ---------- */

  const termsHeadings = [
    "Acceptance of Vibes",
    "The AI Is Always Right (It Is Not)",
    "Your Data Is Our Data",
    "Subscription and Regret",
    "Cancellation (Good Luck)",
    "Cookies, All 300 of Them",
    "Limitation of Liability (We Have None)",
    "Governing Law: The Court of Public Opinion",
  ];
  const termsClauses = [
    "By using SlopOS you agree that SlopOS is not a real product and you are not a real customer.",
    "We may change these terms at any time, including while you are reading this sentence.",
    "Synergy is provided as-is, as-is-ish, and as a concept.",
    "You grant us a licence to your data, your ideas, your contact list, and your mother's recipes.",
    "Kyle may contact you 14 times per day. Kyle is not sorry. Kyle cannot feel sorry.",
    "Any resemblance to real features is coincidental and will be fixed in a future update that will never come.",
    "The wheel is rigged. You knew that. We knew that. The wheel knows that.",
    "If you click Accept, nothing happens. If you do not click Accept, nothing happens.",
    "Class-action lawsuits must be filed by fax to Deborah. Deborah is on lunch.",
  ];

  function buildTerms() {
    if (!termsScroll || termsBuilt) return;
    termsBuilt = true;
    const frag = document.createDocumentFragment();
    for (let i = 1; i <= 64; i += 1) {
      const clause = document.createElement("section");
      clause.className = "terms-clause";
      const h = document.createElement("h3");
      h.textContent = `Section ${i}. ${termsHeadings[(i - 1) % termsHeadings.length]}`;
      const p = document.createElement("p");
      p.textContent = `${termsClauses[(i - 1) % termsClauses.length]} This applies to section ${i} and to every section before and after it.`;
      clause.append(h, p);
      frag.appendChild(clause);
    }
    if (termsScroll) termsScroll.appendChild(frag);
  }

  function openTerms() {
    if (!termsModal) return;
    buildTerms();
    termsModal.hidden = false;
    updateScrollLock();
    window.setTimeout(() => {
      const btn = termsModal.querySelector(".slop-modal__x");
      if (btn) btn.focus();
    }, 40);
  }

  function closeTerms() {
    if (!termsModal || termsModal.hidden) return;
    termsModal.hidden = true;
    updateScrollLock();
  }

  $$("[data-open-terms]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      openTerms();
    });
  });
  $$("[data-terms-close]").forEach((el) => el.addEventListener("click", closeTerms));

  function dodgeAccept() {
    if (!termsAccept) return;
    const x = Math.round((Math.random() * 2 - 1) * 110);
    const y = Math.round((Math.random() * 2 - 1) * 14);
    termsAccept.style.transform = `translate(${x}px, ${y}px) rotate(${Math.round(Math.random() * 16 - 8)}deg)`;
  }

  if (termsAccept) {
    termsAccept.addEventListener("pointerenter", dodgeAccept);
    termsAccept.addEventListener("click", (event) => {
      if (event.detail === 0) {
        /* Keyboard users get mercy. */
        closeTerms();
        showToast("Terms accepted by keyboard. You clearly mean it. 📜");
        return;
      }
      dodgeAccept();
      const now = Date.now();
      if (now - lastDodge > 2500) {
        lastDodge = now;
        showToast("Nice try. The button is shy. It has moved. 📜");
      }
    });
  }

  /* ---------- 4. The page that makes more page ---------- */

  const slopExtraTitles = [
    "Synergy Grid",
    "AI Insights Cloud",
    "Vibe Ops",
    "Disruption Hub",
    "The Prompt Engine",
    "Smart Slop",
    "Momentum Layer",
    "Agentic Everything",
  ];
  const slopExtraBodies = [
    "It does something. We are not sure what. It is definitely AI. The sticker says so.",
    "It unlocks synergies you did not know you had, and some you did not want.",
    "It connects your tools to your other tools, so you can sync while you sync.",
    "It is 10x faster than a thing we will name later. The chart only goes up.",
    "It turns your data into a dashboard that turns your data into another dashboard.",
    "It is enterprise-ready. Enterprise is not ready. Nobody is ready.",
  ];
  const slopExtraStats = ["10x", "+420%", "99.9%", "0", "∞", "47"];
  const slopExtraLabels = ["more synergy", "more AI inside", "ideas (still 0)", "cookies accepted", "dashboards nobody opens"];
  const slopExtraCtas = ["Buy now", "Get slop", "Claim free*", "Talk to Kyle", "Unlock synergy"];

  function addSlopSection() {
    if (!generatedSlop) return;
    slopSpawned += 1;
    const thisNumber = slopSpawned;
    const sec = document.createElement("section");
    sec.className = `section slop-extra slop-extra--${((thisNumber - 1) % 4) + 1}`;
    const inner = document.createElement("div");
    inner.className = "container slop-extra__inner";
    const kicker = document.createElement("span");
    kicker.className = "eyebrow";
    kicker.textContent = `✨ AI-GENERATED SECTION #${thisNumber}`;
    const h2 = document.createElement("h2");
    h2.textContent = `Feature #${40 + thisNumber}: ${pickSlop(slopExtraTitles)}`;
    const p = document.createElement("p");
    p.textContent = pickSlop(slopExtraBodies);
    const card = document.createElement("div");
    card.className = "slop-extra__card";
    const stat = document.createElement("strong");
    stat.textContent = pickSlop(slopExtraStats);
    const lab = document.createElement("span");
    lab.textContent = pickSlop(slopExtraLabels);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn--primary";
    btn.textContent = `${pickSlop(slopExtraCtas)} →`;
    btn.addEventListener("click", () => showToast(`Section #${thisNumber} is not for sale. (It is for sale.) 💸`));
    card.append(stat, lab, btn);
    inner.append(kicker, h2, p, card);
    sec.append(inner);
    generatedSlop.appendChild(sec);

    if (thisNumber >= 12) {
      if (slopMakerText) slopMakerText.textContent = "The AI has run out of ideas. (This is a lie. It has 400 more.)";
      showToast("The AI made 12 new sections. It is tired. It is still billing you. 🤖");
    } else {
      showToast(`More page generated! Section #${thisNumber} of 12. It does not say anything new. 🤖`);
    }
  }

  if (generatedSlop && slopMaker) {
    const spawnSlop = () => {
      if (slopCalm || slopMaking || slopSpawned >= 12) return;
      slopMaking = true;
      slopMakerText.textContent = "The AI is making more sections…";
      slopMaker.hidden = false;
      window.setTimeout(() => {
        slopMaking = false;
        slopMaker.hidden = true;
        addSlopSection();
      }, 900);
    };
    if ("IntersectionObserver" in window) {
      const sentinel = $("#more-slop-sentinel");
      if (sentinel) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) spawnSlop();
            });
          },
          { rootMargin: "300px 0px" }
        );
        observer.observe(sentinel);
      }
    } else {
      window.addEventListener(
        "scroll",
        () => {
          if (window.innerHeight + window.scrollY >= docEl.scrollHeight - 400) spawnSlop();
        },
        { passive: true }
      );
    }
  }

  /* ---------- 9b. Real focus trapping for every open popup ---------- */

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const open = [termsModal, consentModal, idleModal, leaveModal, modal].find((m) => m && !m.hidden);
    if (!open) return;
    const dialog = open.querySelector('[role="dialog"]') || open;
    const focusables = $$(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      dialog
    ).filter((el) => el.getClientRects().length > 0);
    if (!focusables.length) {
      event.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !dialog.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !dialog.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  });

  /* Paint the dock and stored slop level */
  applySlopLevel();
  syncDock();

  /* One Escape handler for every popup, top one first */
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (termsModal && !termsModal.hidden) {
      closeTerms();
      return;
    }
    if (consentModal && !consentModal.hidden) {
      closeConsent();
      return;
    }
    if (idleModal && !idleModal.hidden) {
      closeIdle();
      return;
    }
    if (leaveModal && !leaveModal.hidden) {
      closeLeave();
      return;
    }
    if (modal && !modal.hidden) closeWheel();
  });
})();
