// Feature 1: random decoration tip (Home page)
const tipBtn = document.getElementById("tipBtn");
if (tipBtn) {
  const tips = ["Use two main colours and one accent.", "Keep walkways clear of decorations.", "Put calm colours near the reading corner.", "Display student work at eye level."];
  tipBtn.addEventListener("click", () => {
    document.getElementById("tip").textContent = tips[Math.floor(Math.random() * tips.length)];
  });
}

// Feature 2: theme switcher (Themes page)
const themeButtons = document.getElementById("themeButtons");
if (themeButtons) {
  themeButtons.addEventListener("click", (e) => {
    const t = e.target.dataset.theme;
    if (!t) return;
    document.getElementById("room").setAttribute("data-theme", t);
    document.getElementById("themeName").textContent = e.target.textContent;
  });
}

// Feature 3: seating grid builder (Seating page)
const gridForm = document.getElementById("gridForm");
if (gridForm) {
  const grid = document.getElementById("seatGrid");
  const msg = document.getElementById("gridMsg");
  const build = () => {
    const r = parseInt(document.getElementById("rows").value);
    const c = parseInt(document.getElementById("cols").value);
    if (isNaN(r) || isNaN(c) || r < 1 || c < 1 || r > 8 || c > 8) {
      msg.textContent = "Enter rows and columns between 1 and 8.";
      return;
    }
    msg.textContent = "Grid has " + r * c + " seats.";
    grid.innerHTML = "";
    grid.style.gridTemplateColumns = "repeat(" + c + ", 1fr)";
    for (let i = 1; i <= r * c; i++) {
      const s = document.createElement("div");
      s.className = "seat";
      s.textContent = "Seat " + i;
      s.addEventListener("click", () => {
        const name = document.getElementById("studentName").value.trim();
        if (s.classList.contains("filled")) {
          s.classList.remove("filled");
          s.textContent = "Seat " + i;
        } else if (name) {
          s.classList.add("filled");
          s.textContent = name;
        } else {
          msg.textContent = "Type a student name first.";
        }
      });
      grid.appendChild(s);
    }
  };
  gridForm.addEventListener("submit", (e) => { e.preventDefault(); build(); });
  document.getElementById("clearSeats").addEventListener("click", build);
  build();
}

// Feature 4: XML ideas with filter and preview (Ideas page)
const ideaList = document.getElementById("ideaList");
if (ideaList) {
  const filter = document.getElementById("filter");
  const preview = document.getElementById("preview");
  let ideas = [];
  const show = () => {
    ideaList.innerHTML = "";
    ideas.filter(i => filter.value === "all" || i.category === filter.value).forEach(i => {
      const li = document.createElement("li");
      li.innerHTML = "<div><strong>" + i.title + "</strong> (" + i.category + ", cost: " + i.cost + ")<br>" + i.description + "</div>";
      const b = document.createElement("button");
      b.textContent = "Add to preview";
      b.addEventListener("click", () => {
        if (preview.textContent === "Nothing added yet.") preview.textContent = "";
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = i.title;
        chip.title = "Click to remove";
        chip.addEventListener("click", () => {
          chip.remove();
          if (!preview.children.length) preview.textContent = "Nothing added yet.";
        });
        preview.appendChild(chip);
      });
      li.appendChild(b);
      ideaList.appendChild(li);
    });
  };
  filter.addEventListener("change", show);
  fetch("data.xml").then(r => r.text()).then(txt => {
    const xml = new DOMParser().parseFromString(txt, "application/xml");
    if (xml.querySelector("parsererror")) { ideaList.textContent = "XML is not well-formed."; return; }
    const get = (n, t) => n.getElementsByTagName(t)[0].textContent;
    ideas = Array.from(xml.getElementsByTagName("idea")).map(n => ({
      title: get(n, "title"), category: get(n, "category"), cost: get(n, "cost"), description: get(n, "description")
    }));
    [...new Set(ideas.map(i => i.category))].forEach(c => {
      const o = document.createElement("option"); o.value = c; o.textContent = c; filter.appendChild(o);
    });
    show();
  }).catch(() => { ideaList.textContent = "Could not load data.xml. Open the site with VS Code Live Server or GitHub Pages."; });
}

// Form validation (Contact page)
const form = document.getElementById("contactForm");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    const set = (id, m) => { document.getElementById(id).textContent = m; return m === ""; };
    const ok = [
      set("e1", v("name").length < 3 ? "Name must be at least 3 characters." : ""),
      set("e2", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email")) ? "" : "Enter a valid email address."),
      set("e3", v("theme") === "" ? "Select a theme." : ""),
      set("e4", v("idea").length < 10 ? "Describe your idea in at least 10 characters." : "")
    ];
    const msg = document.getElementById("formMsg");
    if (ok.every(Boolean)) { msg.textContent = "Thanks, " + v("name") + "! Your idea was received."; form.reset(); }
    else msg.textContent = "";
  });
}
