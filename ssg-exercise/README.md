## Commands

Install dependencies:

    npm install

Build the site into `_site/`:

    npm run build

Preview both pages locally at http://localhost:8080/:

    npm start

## Pages to preview

- http://localhost:8080/index.html
- http://localhost:8080/background.html

## Shared section

The footer lives in `src/_includes/footer.njk`. The layout `src/_includes/base.njk` includes it, and both pages use that layout through `layout: base.njk` in their front matter.