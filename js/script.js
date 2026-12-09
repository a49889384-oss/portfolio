/* ==========================================================
   PORTFOLIO SCRIPT – Adarsh P,V
   Plain JavaScript only (no libraries).
   Contents:
   0. Skills data (EDIT THIS)     1. Small helpers
   2. Theme toggle                3. Hamburger menu
   4. Navbar, active link, back-to-top
   5. Typing animation            6. Scroll reveal
   7. Skills (render + edit)      8. Achievement filter
   9. Project cards               10. Preview window (modal)
  11. Placeholder links           12. Contact form
   ========================================================== */

/* ---------- 0. SKILLS DATA ----------
   EDIT: change the lists below. "level" is a number from 0 to 100.
   Be honest – these are beginner levels as a starting point.
   You can also remove skills right on the website with "Edit Skills". */
const DEFAULT_SKILLS = [
  { group: "Programming Languages", items: [
    { name: "C", level: 40 }, { name: "Python", level: 35 },
    { name: "Java", level: 20 }, { name: "JavaScript", level: 30 } ] },
  { group: "Web Development", items: [
    { name: "HTML", level: 55 }, { name: "CSS", level: 45 },
    { name: "JavaScript", level: 30 } ] },
  { group: "Computer Science Fundamentals", items: [
    { name: "Data Structures and Algorithms", level: 20 },
    { name: "Object-Oriented Programming", level: 25 },
    { name: "Database Management Systems", level: 20 },
    { name: "Computer Networks", level: 15 },
    { name: "Operating Systems", level: 15 } ] },
  { group: "Tools and Platforms", items: [
    { name: "Git and GitHub", level: 25 }, { name: "VS Code", level: 50 },
    { name: "MySQL", level: 20 }, { name: "Linux basics", level: 15 } ] }
];

/* ---------- 1. SMALL HELPERS ---------- */
// Shortcuts so the code below is shorter to read
const $  = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

// Show a small message at the bottom of the screen for 2.8 seconds
let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

// localStorage can fail (private mode etc.), so wrap it safely
function saveData(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* ignore */ } }
function loadData(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

/* ---------- 2. DARK / LIGHT MODE ---------- */
const themeBtn = $("#theme-toggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeBtn.textContent = theme === "dark" ? "🌙" : "☀️";
  themeBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
}

applyTheme(loadData("theme") || "dark");   // dark is the default

themeBtn.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  saveData("theme", next);
});

/* ---------- 3. HAMBURGER MENU ---------- */
const hamburger = $("#hamburger");
const navMenu = $("#nav-menu");

function closeMenu() {
  navMenu.classList.remove("open");
  hamburger.classList.remove("open");
  hamburger.setAttribute("aria-expanded", "false");
}

hamburger.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  hamburger.classList.toggle("open", isOpen);
  hamburger.setAttribute("aria-expanded", String(isOpen));
});

// Close the menu after tapping a link (on mobile)
$$(".nav-link").forEach(link => link.addEventListener("click", closeMenu));

/* ---------- 4. NAVBAR SHADOW, ACTIVE LINK, BACK-TO-TOP ---------- */
const navbar = $("#navbar");
const backToTop = $("#back-to-top");
const navLinks = $$(".nav-link");
// Only sections that have a link in the menu
const sections = navLinks.map(link => $(link.getAttribute("href")));

function onScroll() {
  const y = window.scrollY;

  navbar.classList.toggle("scrolled", y > 20);
  backToTop.classList.toggle("show", y > 500);

  // The active section is the last one whose top has passed the middle of the screen
  let current = sections[0];
  sections.forEach(section => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = section;
  });
  navLinks.forEach(link => {
    link.classList.toggle("active", link.getAttribute("href") === "#" + current.id);
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- 5. TYPING ANIMATION ---------- */
// EDIT: change the phrases that are typed in the hero section
const phrases = ["BCA 1st-Year Student", "Aspiring Developer", "Curious Problem Solver", "Always Learning"];
const typingEl = $("#typing-text");
let phraseIndex = 0, charIndex = 0, deleting = false;

function typeLoop() {
  const phrase = phrases[phraseIndex];
  charIndex += deleting ? -1 : 1;
  typingEl.textContent = phrase.slice(0, charIndex);

  let delay = deleting ? 45 : 90;
  if (!deleting && charIndex === phrase.length) { deleting = true; delay = 1600; }   // pause when finished
  else if (deleting && charIndex === 0) { deleting = false; phraseIndex = (phraseIndex + 1) % phrases.length; delay = 400; }

  setTimeout(typeLoop, delay);
}
typeLoop();

/* ---------- 6. SCROLL REVEAL ---------- */
// IntersectionObserver tells us when an element enters the screen
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);      // animate only once
    }
  });
}, { threshold: 0.12 });

$$(".reveal").forEach(el => revealObserver.observe(el));

/* ---------- 7. SKILLS: RENDER + EDIT MODE ---------- */
const skillsContainer = $("#skills-container");
const editBtn = $("#edit-skills-btn");
const resetBtn = $("#reset-skills-btn");

// Load saved skills (if any) or use a fresh copy of the defaults
function loadSkills() {
  const saved = loadData("skills");
  if (saved) {
    try { return JSON.parse(saved); } catch (e) { /* fall through */ }
  }
  return JSON.parse(JSON.stringify(DEFAULT_SKILLS));
}
let skills = loadSkills();

function levelLabel(level) {
  if (level < 25) return "Just started";
  if (level < 50) return "Beginner";
  if (level < 75) return "Developing";
  return "Comfortable";
}

function renderSkills() {
  skillsContainer.innerHTML = "";

  skills.forEach((group, groupIndex) => {
    const box = document.createElement("div");
    box.className = "skill-group reveal visible";

    const title = document.createElement("h3");
    title.className = "skill-group__title";
    title.textContent = group.group;
    box.appendChild(title);

    group.items.forEach((skill, skillIndex) => {
      const row = document.createElement("div");
      row.className = "skill";
      row.innerHTML = `
        <div class="skill__row">
          <span class="skill__name"></span>
          <span>
            <span class="skill__level"></span>
            <button class="skill__remove" type="button"></button>
          </span>
        </div>
        <div class="skill__bar"><div class="skill__fill"></div></div>
        <div class="skill__edit">
          <input type="range" min="5" max="100" step="5" />
        </div>`;

      // textContent is used for names so special characters can never break the page
      $(".skill__name", row).textContent = skill.name;
      $(".skill__level", row).textContent = levelLabel(skill.level) + " · " + skill.level + "%";

      const removeBtn = $(".skill__remove", row);
      removeBtn.textContent = "✕";
      removeBtn.setAttribute("aria-label", "Remove " + skill.name);
      removeBtn.addEventListener("click", () => {
        group.items.splice(skillIndex, 1);
        persistSkills(); renderSkills();
      });

      const slider = $("input", row);
      slider.value = skill.level;
      slider.setAttribute("aria-label", "Level of " + skill.name);
      slider.addEventListener("input", () => {
        skill.level = Number(slider.value);
        $(".skill__fill", row).style.width = skill.level + "%";
        $(".skill__level", row).textContent = levelLabel(skill.level) + " · " + skill.level + "%";
      });
      slider.addEventListener("change", persistSkills);

      box.appendChild(row);
    });

    // "Add a skill" form, visible only in edit mode
    const addForm = document.createElement("form");
    addForm.className = "add-skill";
    addForm.innerHTML = `<input type="text" placeholder="Add a skill…" maxlength="40" aria-label="New skill name" />
                         <button class="btn btn--small btn--outline" type="submit">Add</button>`;
    addForm.addEventListener("submit", event => {
      event.preventDefault();
      const name = $("input", addForm).value.trim();
      if (!name) return;
      group.items.push({ name: name, level: 10 });
      persistSkills(); renderSkills();
    });
    box.appendChild(addForm);

    skillsContainer.appendChild(box);
  });

  // Fill the bars on the next frame so the CSS transition animates them
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$(".skill").forEach((row, i) => {
      const flat = skills.flatMap(g => g.items);
      $(".skill__fill", row).style.width = flat[i].level + "%";
    });
  }));
}

function persistSkills() { saveData("skills", JSON.stringify(skills)); }

editBtn.addEventListener("click", () => {
  const editing = skillsContainer.classList.toggle("editing");
  editBtn.textContent = editing ? "✔ Done Editing" : "✏️ Edit Skills";
  editBtn.setAttribute("aria-pressed", String(editing));
  resetBtn.hidden = !editing;
});

resetBtn.addEventListener("click", () => {
  skills = JSON.parse(JSON.stringify(DEFAULT_SKILLS));
  persistSkills(); renderSkills();
  showToast("Skills reset to the defaults.");
});

renderSkills();

/* ---------- 8. ACHIEVEMENT FILTER ---------- */
const filterButtons = $$(".filter-btn");
const achievementCards = $$(".achievement-card");
const emptyMsg = $("#achievement-empty");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach(b => b.classList.toggle("is-active", b === button));

    let visibleCount = 0;
    achievementCards.forEach(card => {
      const show = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hide", !show);
      if (show) { visibleCount++; card.classList.add("visible"); }   // make sure revealed
    });
    emptyMsg.hidden = visibleCount > 0;
  });
});

/* ---------- 9. INTERACTIVE PROJECT CARDS ---------- */
$$(".project-card").forEach(card => {
  // Slight 3D tilt that follows the mouse (desktop only)
  card.addEventListener("mousemove", event => {
    if (window.matchMedia("(hover: none)").matches) return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
  });
  card.addEventListener("mouseleave", () => { card.style.transform = ""; });

  // Tap / click / Enter highlights one card at a time (useful on phones)
  card.addEventListener("click", () => {
    $$(".project-card.is-active").forEach(c => { if (c !== card) c.classList.remove("is-active"); });
    card.classList.toggle("is-active");
  });
  card.addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target === card) card.click();
  });
});

/* ---------- 10. PREVIEW WINDOW (certificates + achievement proof) ---------- */
const modal = $("#modal");
const modalTitle = $("#modal-title");
const modalImage = $("#modal-image");
const modalMeta = $("#modal-meta");
let lastFocused = null;

// imageSrc: path to a real image, or "" to show a placeholder message
function openModal(title, imageSrc, meta) {
  lastFocused = document.activeElement;
  modalTitle.textContent = title;
  modalMeta.textContent = meta || "";
  modalImage.innerHTML = "";

  if (imageSrc) {
    const img = document.createElement("img");
    img.src = imageSrc;
    img.alt = title;
    modalImage.appendChild(img);
  } else {
    modalImage.textContent = "📄 Placeholder: add your real certificate or proof image here (see the customisation guide).";
  }
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  $("#modal-close").focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
  if (lastFocused) lastFocused.focus();
}

$("#modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });   // click outside
document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) closeModal(); });

// Certificate buttons
$$(".view-cert").forEach(btn => {
  btn.addEventListener("click", () => {
    openModal(btn.dataset.title, btn.dataset.img || "", `Issuer: ${btn.dataset.org} · Completed: ${btn.dataset.date}`);
  });
});

// Achievement proof thumbnails (click or press Enter / Space)
$$(".proof-thumb").forEach(thumb => {
  const open = () => openModal(thumb.dataset.preview, thumb.dataset.proof || "", "");
  thumb.addEventListener("click", open);
  thumb.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); }
  });
  // If a real proof image is provided, show it as the thumbnail too
  if (thumb.dataset.proof) {
    thumb.innerHTML = `<img src="${thumb.dataset.proof}" alt="Proof: ${thumb.dataset.preview}" />`;
  }
});

/* ---------- 11. PLACEHOLDER LINKS ----------
   Any link with class "placeholder-link" and href="#" has no real address yet.
   Instead of jumping to the top, we remind the student to add it.
   Once you put a real URL in the href, the link works normally. */
$$(".placeholder-link").forEach(link => {
  link.addEventListener("click", event => {
    if (link.getAttribute("href") === "#") {
      event.preventDefault();
      showToast("Add your " + (link.dataset.name || "link") + " in index.html to activate this.");
    }
  });
});

/* ---------- 12. CONTACT FORM VALIDATION ----------
   There is no server, so nothing is "sent". After the checks pass we
   open the visitor's email app with the message filled in (mailto:). */
const form = $("#contact-form");

function setError(fieldId, message) {
  $("#" + fieldId + "-error").textContent = message;
  $("#" + fieldId).closest(".form-group").classList.toggle("invalid", message !== "");
}

function validateForm() {
  const name = $("#name").value.trim();
  const email = $("#email").value.trim();
  const subject = $("#subject").value.trim();
  const message = $("#message").value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let ok = true;

  setError("name", ""); setError("email", ""); setError("subject", ""); setError("message", "");

  if (name.length < 2)              { setError("name", "Please enter your name (at least 2 letters)."); ok = false; }
  if (!emailPattern.test(email))    { setError("email", "Please enter a valid email address."); ok = false; }
  if (subject.length < 3)           { setError("subject", "Please enter a subject (at least 3 characters)."); ok = false; }
  if (message.length < 10)          { setError("message", "Your message should be at least 10 characters."); ok = false; }

  return ok;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const status = $("#form-status");
  status.textContent = "";
  if (!validateForm()) return;

  const to = $("#contact-email").textContent.trim();
  const body = `${$("#message").value.trim()}\n\n— ${$("#name").value.trim()} (${$("#email").value.trim()})`;
  window.location.href = `mailto:${to}?subject=${encodeURIComponent($("#subject").value.trim())}&body=${encodeURIComponent(body)}`;

  status.textContent = "✔ Looks good! Your email app should open now. If it doesn't, email me directly using the address on this page.";
  form.reset();
});

// Clear an error as soon as the visitor starts fixing the field
["name", "email", "subject", "message"].forEach(id => {
  $("#" + id).addEventListener("input", () => setError(id, ""));
});

/* ---------- FOOTER YEAR ---------- */
$("#year").textContent = new Date().getFullYear();
