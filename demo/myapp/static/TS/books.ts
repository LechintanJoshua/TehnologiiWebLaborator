// API Card
// API Name: Open Library Search API
// Base URL: https://openlibrary.org
// Endpoint used: /search.json?q=dracula&limit=10
// HTTP method: GET
// Status code seen: 200
// Fields used: docs, title, author_name, first_publish_year
// Relevance: Fits the web technology student community theme by enabling searches for programming and technical books.

interface BookDoc {
    title: string;
    author_name?: string[];
    first_publish_year?: number;
}

interface OpenLibraryResponse {
    docs: BookDoc[];
}

async function getJSON<T>(url: string): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    try {
        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return await response.json() as T;
    } finally {
        clearTimeout(timer);
    }
}

const statusEl = document.getElementById("status") as HTMLParagraphElement;
const resultsEl = document.getElementById("results") as HTMLDivElement;

function setStatus(text: string): void {
    statusEl.textContent = text;
}

function createCard(item: BookDoc): HTMLElement {
    const card = document.createElement("div");
    card.className = "card";

    const title = document.createElement("h3");
    title.textContent = item.title;

    const author = document.createElement("p");
    author.textContent = item.author_name && item.author_name.length > 0
        ? `Author: ${item.author_name[0]}`
        : "Author: Unknown";

    const year = document.createElement("p");
    year.textContent = item.first_publish_year !== undefined
        ? `Year: ${item.first_publish_year}`
        : "Year: N/A";

    card.appendChild(title);
    card.appendChild(author);
    card.appendChild(year);
    return card;
}

function render(items: BookDoc[]): void {
    resultsEl.innerHTML = "";
    if (items.length === 0) {
        setStatus("No results found.");
        return;
    }
    items.forEach(item => resultsEl.appendChild(createCard(item)));
    setStatus(`Loaded ${items.length} result(s).`);
}

const searchForm = document.getElementById("searchForm") as HTMLFormElement;
const queryInput = document.getElementById("queryInput") as HTMLInputElement;
const searchBtn = document.getElementById("searchBtn") as HTMLButtonElement;

function buildURL(query: string): string {
    const BASE_URL = "https://openlibrary.org/search.json";
    return `${BASE_URL}?q=${encodeURIComponent(query)}&limit=10`;
}

async function search(): Promise<void> {
    const query = queryInput.value.trim();
    if (!query) {
        setStatus("Please enter a search term.");
        return;
    }

    searchBtn.disabled = true;
    setStatus("Loading...");
    resultsEl.innerHTML = "";

    try {
        const data = await getJSON<OpenLibraryResponse>(buildURL(query));
        const items: BookDoc[] = data.docs || [];
        render(items);
        localStorage.setItem("lastQuery", query);
    } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setStatus(`Load failed: ${msg}`);
    } finally {
        searchBtn.disabled = false;
    }
}

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    search();
});

window.addEventListener("DOMContentLoaded", () => {
    const lastQuery = localStorage.getItem("lastQuery");
    if (lastQuery) {
        queryInput.value = lastQuery;
    }
});
