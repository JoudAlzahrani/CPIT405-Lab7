# CPIT-405 Lab 7 — Unsplash API

This mini project demonstrates **all three** required approaches:

- **XMLHttpRequest (XHR)**
- **fetch with Promises**
- **fetch with async/await**

It also uses the **DOM API** to create cards dynamically, and implements **mouse** and **keyboard** events:

- Click a card to highlight it (mouse)
- Press **Enter** to search, **Esc** to clear, **→** for next page, **←** for previous page (keyboard)

## How to run (no backend needed)

1. Open `index.html` in your browser (or host via GitHub Pages).
2. Paste your Unsplash **Access Key** in the top input.
3. Type a query and press **Enter**.

> The app talks directly to `https://api.unsplash.com/search/photos` with the header:  
> `Authorization: Client-ID YOUR_ACCESS_KEY`

## Postman quick test

- Method: **GET**  
- URL: `https://api.unsplash.com/search/photos?query=flowers&per_page=5`  
- Headers:  
  - `Authorization: Client-ID YOUR_ACCESS_KEY`  
  - `Accept-Version: v1`

## Deploy to GitHub Pages

1. Create a new repository (e.g., `cpit405-lab7-unsplash`).
2. Add these files and push.
3. In **Settings → Pages**, choose branch `main` and root (`/`).
4. Wait a minute, then open your Pages URL.

Happy coding! 🎉
