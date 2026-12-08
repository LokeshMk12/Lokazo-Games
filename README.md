# Lokazo Games

A catalogue of top-rated story-driven and AAA games. Search, filter by genre, sort by rating (10 to 1 or 1 to 10), and double-click (or double-tap) a game to open its page.

## Project structure

```
lokazo-games/
├── index.html        Page structure (header, menu, catalogue, admin and edit windows)
├── css/
│   └── style.css     All styling (console-style dark theme, cards, admin panel, menu)
├── js/
│   └── app.js        All behaviour (search, filters, sorting, login, edit tools)
├── data/
│   └── games.js      The starter games list. Edit this to add or change games
├── README.md
└── .gitignore
```

## Add or change a game

Open `data/games.js` and add a line like this to the list:

```js
{n:"Game Name",y:2025,s:92,g:["Story","Action"],d:"One-line description.",h:210},
```

- `n` name, `y` release year, `s` score out of 100 (shown as /10), `g` genres, `d` description, `h` cover colour (0 to 360).
- Allowed genres: Story, Action, RPG, Open world.

## Publish it free with GitHub Pages

1. Create a free account at github.com and click **New repository**. Name it `lokazo-games` and leave it public.
2. Upload every file and folder from this project (drag them into the repository page), then click **Commit changes**.
3. Open the repository's **Settings > Pages**. Under "Build and deployment", choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a minute, your site is live at `https://YOUR-USERNAME.github.io/lokazo-games/`.

Using Git on your computer instead:

```bash
git init
git add .
git commit -m "Lokazo Games first version"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/lokazo-games.git
git push -u origin main
```

## Important: admin tools

The admin login, Edit, Remove and image upload tools save into Claude's own database, so they only work on the live Claude page. On GitHub Pages the site shows the visitor catalogue (the starter games in `data/games.js`). To add games there, edit `data/games.js` and commit the change.

## Links

Point each game to its official page (Steam, Epic Games Store, GOG or the publisher). Please do not link to pirated downloads.
