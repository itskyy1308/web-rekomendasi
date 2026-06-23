// ============================================
// SCRIPT MINIMAL — hanya 3 tugas:
// 1. Toggle menu navbar mobile
// 2. Search judul (satu-satunya hal yang TIDAK BISA tanpa JS)
// 3. Simpan status favorit ke localStorage
// Filter genre & tampilan kartu sepenuhnya pakai CSS (lihat style.css)
// ============================================

// ---------- 1. NAVBAR MOBILE ----------
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}

// ---------- 2. SEARCH + FILTER GENRE (digabung, biar bisa jalan bersamaan) ----------
// Setiap kartu (.card-link) punya atribut data-title untuk dicocokkan search,
// dan kartu di dalamnya (.card) punya class genre-xxx untuk dicocokkan filter.
const searchInput = document.getElementById("search-input");
const filterLabels = document.querySelectorAll(".filter-btn");
const browseGrid = document.getElementById("browse-grid");

let activeGenre = "all";
let searchKeyword = "";

function applyBrowseFilters() {
  if (!browseGrid) return;
  const links = browseGrid.querySelectorAll(".card-link");

  links.forEach((link) => {
    const card = link.querySelector(".card");
    const title = link.dataset.title || card.dataset.title || "";
    const matchSearch = title.includes(searchKeyword);
    const matchGenre = activeGenre === "all" || card.classList.contains("genre-" + activeGenre);
    const shouldShow = matchSearch && matchGenre;

    if (shouldShow) {
      // tampilkan lagi: lepas dari display:none dulu, lalu fade-in
      link.style.display = "block";
      requestAnimationFrame(() => link.classList.remove("card-hidden"));
    } else {
      // sembunyikan: animasikan dulu (mengecil+transparan), baru display:none
      // supaya kartu lain MENGGESER mengisi slot, bukan loncat tiba-tiba
      link.classList.add("card-hidden");
      setTimeout(() => {
        if (link.classList.contains("card-hidden")) {
          link.style.display = "none";
        }
      }, 350); // harus sama dengan durasi transition di CSS (.card-link)
    }
  });
}

if (searchInput) {
  // pindahkan data-title dari .card ke .card-link supaya gampang diakses
  document.querySelectorAll(".card-link").forEach((link) => {
    const card = link.querySelector(".card");
    if (card && card.dataset.title) {
      link.dataset.title = card.dataset.title;
    }
  });

  searchInput.addEventListener("input", () => {
    searchKeyword = searchInput.value.toLowerCase().trim();
    applyBrowseFilters();
  });
}

filterLabels.forEach((label) => {
  label.addEventListener("click", () => {
    activeGenre = label.dataset.filter;
    applyBrowseFilters();
  });
});

// ---------- 3. FAVORIT (localStorage) ----------
const FAV_KEY = "animelist_favorites";

function getFavorites() {
  const raw = localStorage.getItem(FAV_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveFavorites(list) {
  localStorage.setItem(FAV_KEY, JSON.stringify(list));
}

// Saat halaman dimuat: centang checkbox favorit yang sudah tersimpan
document.querySelectorAll(".fav-checkbox").forEach((checkbox) => {
  const id = checkbox.dataset.id;
  checkbox.checked = getFavorites().includes(id);

  checkbox.addEventListener("change", () => {
    let favs = getFavorites();
    if (checkbox.checked) {
      if (!favs.includes(id)) favs.push(id);
    } else {
      favs = favs.filter((favId) => favId !== id);
      // kalau lagi di halaman Favorit, sembunyikan kartu yang di-unfavorite
      const card = checkbox.closest(".card");
      if (document.body.dataset.page === "favorit" && card) {
        card.style.display = "none";
      }
    }
    saveFavorites(favs);
  });
});

// Di halaman Favorit: sembunyikan kartu yang BUKAN favorit saat halaman dimuat
if (document.body.dataset.page === "favorit") {
  const favs = getFavorites();
  const cards = document.querySelectorAll(".grid .card");
  let visibleCount = 0;

  cards.forEach((card) => {
    const id = card.dataset.id;
    if (favs.includes(id)) {
      visibleCount++;
    } else {
      card.style.display = "none";
    }
  });

  const countEl = document.getElementById("fav-count-num");
  if (countEl) countEl.textContent = visibleCount;

  const emptyState = document.getElementById("empty-favorit");
  if (emptyState && visibleCount === 0) {
    emptyState.style.display = "block";
  }
}
