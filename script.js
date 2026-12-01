document.getElementById("year").textContent = new Date().getFullYear();

// Cursor spotlight (fine pointers only).
if (matchMedia("(pointer:fine)").matches) {
  addEventListener("pointermove", (e) => {
    document.body.style.setProperty("--x", e.clientX + "px");
    document.body.style.setProperty("--y", e.clientY + "px");
  });
}

// Mark the nav link of the section in view.
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.hash === "#" + e.target.id ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
links.forEach((a) => { const s = document.querySelector(a.hash); if (s) spy.observe(s); });
