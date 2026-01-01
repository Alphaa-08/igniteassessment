let category = "";
let nextPage = "";
let loading = false;

function openCategory(cat) {
  window.location.href = `books.html?category=${cat}`;
}

function goBack() {
  window.location.href = "index.html";
}

if (window.location.pathname.includes("books.html")) {
  category = new URLSearchParams(window.location.search).get("category");
  document.getElementById("title").innerText = category.toUpperCase();

  const booksDiv = document.getElementById("books");
  const searchBox = document.getElementById("searchBox");
  const loadingText = document.getElementById("loading");

  function buildUrl() {
    return `http://skunkworks.ignitesol.com:8000/books?topic=${category}&search=${searchBox.value}&mime_type=image/`;
  }

  async function loadBooks(url, reset=false) {
    if (loading) return;
    loading = true;
    loadingText.style.display = "block";

    const res = await fetch(url);
    const data = await res.json();

    if (reset) booksDiv.innerHTML = "";

    data.results.forEach(book => {
      const div = document.createElement("div");
      div.className = "book";

      div.innerHTML = `
        <img src="${book.formats['image/jpeg']}">
        <p class="book-title">${book.title}</p>
        <p class="book-author">${book.authors[0]?.name || ""}</p>
      `;

      div.onclick = () => openBook(book.formats);
      booksDiv.appendChild(div);
    });

    nextPage = data.next;
    loading = false;
    loadingText.style.display = "none";
  }

  function openBook(formats) {
    if (formats["text/html"]) window.open(formats["text/html"]);
    else if (formats["application/pdf"]) window.open(formats["application/pdf"]);
    else if (formats["text/plain"]) window.open(formats["text/plain"]);
    else alert("No viewable version available");
  }

  loadBooks(buildUrl(), true);

  searchBox.addEventListener("input", () => loadBooks(buildUrl(), true));

  window.addEventListener("scroll", () => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
      if (nextPage) loadBooks(nextPage);
    }
  });
}

