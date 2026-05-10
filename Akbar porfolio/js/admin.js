(function () {
  const cfg = window.PORTFOLIO_CONFIG;
  if (!cfg) return;

  const SESSION = "akbar_portfolio_admin_ok";
  const gate = document.getElementById("gate");
  const panel = document.getElementById("panel");
  const loginForm = document.getElementById("login-form");
  const passInput = document.getElementById("admin-pass");
  const loginErr = document.getElementById("login-err");
  const listEl = document.getElementById("list");
  const emptyEl = document.getElementById("empty");
  const countEl = document.getElementById("count");
  const btnExport = document.getElementById("btn-export");
  const btnClear = document.getElementById("btn-clear");

  function loadMessages() {
    try {
      const raw = localStorage.getItem(cfg.STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveMessages(arr) {
    localStorage.setItem(cfg.STORAGE_KEY, JSON.stringify(arr));
  }

  function showPanel() {
    gate.hidden = true;
    panel.hidden = false;
    render();
  }

  if (sessionStorage.getItem(SESSION) === "1") {
    showPanel();
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    loginErr.textContent = "";
    if (passInput.value === cfg.ADMIN_PASS) {
      sessionStorage.setItem(SESSION, "1");
      passInput.value = "";
      showPanel();
    } else {
      loginErr.textContent = "Noto‘g‘ri parol.";
    }
  });

  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  }

  function render() {
    const items = loadMessages();
    countEl.textContent = String(items.length);
    listEl.innerHTML = "";
    emptyEl.hidden = items.length > 0;

    items.forEach((m) => {
      const li = document.createElement("li");
      li.className = "msg";
      li.innerHTML = `
        <div class="msg-head">
          <span class="msg-name"></span>
          <span class="muted"></span>
        </div>
        <p class="msg-body"></p>
      `;
      li.querySelector(".msg-name").textContent = m.name || "—";
      const bits = [fmtDate(m.createdAt), m.contact || "", m.topic || "", m.reply || "", m.lang || ""].filter(Boolean);
      li.querySelector(".msg-head .muted").textContent = bits.join(" · ");
      li.querySelector(".msg-body").textContent = m.message || "";

      if (m.imageData) {
        const img = document.createElement("img");
        img.className = "msg-img";
        img.src = m.imageData;
        img.alt = m.imageName || "attachment";
        li.appendChild(img);
      }

      const del = document.createElement("button");
      del.type = "button";
      del.className = "msg-del";
      del.textContent = "O‘chirish";
      del.addEventListener("click", () => {
        const next = loadMessages().filter((x) => x.id !== m.id);
        saveMessages(next);
        render();
      });
      li.appendChild(del);

      listEl.appendChild(li);
    });
  }

  btnExport.addEventListener("click", () => {
    const data = loadMessages();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio-messages-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  btnClear.addEventListener("click", () => {
    if (confirm("Barcha xabarlar o‘chirilsinmi?")) {
      saveMessages([]);
      render();
    }
  });
})();
