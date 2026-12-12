# Andrew Le — CSE 134B HW6 Portfolio

This portfolio introduces my background, experience, and software
projects. It uses Eleventy to generate the site and a Web Component
to help visitors find public code samples on GitHub.

## Links

https://github.com/AndrewLe0427/CSE134B_HW6
https://aquamarine-kataifi-015ed1.netlify.app/
https://aquamarine-kataifi-015ed1.netlify.app/projects/
https://aquamarine-kataifi-015ed1.netlify.app/projects/


## Build and preview

Node.js version: v24.17.0

From the repository root:

```bash
npm ci
npm run build
npm start
```

Open http://localhost:8080/.

`npm ci` installs the dependencies recorded in package-lock.json.
`npm run build` runs Eleventy and writes the generated site to `_site`.
`npm start` runs Eleventy’s development server, builds the site, and
serves it locally with automatic rebuilding.

Generated output directory: `_site`

For a manual deployment, run the build and upload the contents of
`_site`. For a host that builds from Git, use `npm run build` as the
build command and `_site` as the publish directory.

Internal links and asset references use Eleventy’s `url` filter.
The templates do not hardcode the deployment hostname into internal
navigation.

## Main source files

- `eleventy.config.js`: generator configuration and asset copying.
- `src/_includes/base.njk`: shared document structure and navigation.
- `src/_includes/footer.njk`: shared footer.
- `src/index.njk`: homepage.
- `src/background.njk`: background page.
- `src/experience.njk`: experience page.
- `src/styles.css`: shared styles, responsive layout, and focus styling.
- `src/theme.js`: theme switching and saved theme preference.
- `src/_data/projects.json`: project content.
- `src/projects.njk`: collection index and Web Component placement.
- `src/project.njk`: shared template for project detail pages.
- `src/github-projects.js`: GitHub Web Component and compact-view control.

## Rebuild checks for Parts 1 and 2

### Shared layout

All pages use `src/_includes/base.njk`, which includes the shared
footer from `src/_includes/footer.njk`.

In the local preview, I temporarily added “Shared footer test” to
the footer, rebuilt, and confirmed that the change appeared on Home,
Background, and Experience. I then restored the original footer.

The corresponding deployed pages are:

https://aquamarine-kataifi-015ed1.netlify.app/
https://aquamarine-kataifi-015ed1.netlify.app/background
https://aquamarine-kataifi-015ed1.netlify.app/experience


### Collection generation

The single content source is `src/_data/projects.json`.

`src/projects.njk` loops through that data to generate the index.
`src/project.njk` uses pagination to generate one detail page per entry.

I first built the collection with the Unix shell and memory allocator.
I then added the basketball game by changing only the JSON data file.
After rebuilding, the new entry appeared on the index and its detail
page was generated without changing either template.

https://aquamarine-kataifi-015ed1.netlify.app/projects/
https://aquamarine-kataifi-015ed1.netlify.app/projects/basketball-game/

I also verified in the local preview that the collection and its
ordinary navigation links worked with JavaScript disabled.

## Portfolio Walkthrough

### 1. 

My site is for recruiters and potential collaborators who want to
understand my background and inspect examples of my programming work.

A visitor starts at the homepage and chooses Projects in the shared
navigation. They can read the project summaries, open a detail page,
and return to the index using Back to all projects. On the Projects
page, Recent public repositories helps them find public code samples.
They can turn on Compact view to scan repository names and then
follow a repository link to GitHub.

The component belongs on the Projects page because that is where
visitors are evaluating my work. The surrounding text explains what
the live results provide and notes that a described project may not
have a public repository.

`src/_includes/base.njk` defines the shared document structure and
navigation. `src/_includes/footer.njk` defines the footer. Individual
page templates contain their own main content. Project content comes
from `src/_data/projects.json`. The component markup is in
`src/projects.njk`, and its behavior is in `src/github-projects.js`.

At build time, Eleventy generates complete HTML pages and copies the
CSS and JavaScript. In the browser, the custom element fetches public
GitHub repository data, checks the response, and displays it.

The outside Compact view button changes the component’s observed
`data-compact` attribute. `attributeChangedCallback()` calls
`render()` to update description visibility without another API
request. The preference is saved under `github-repo-view` in
localStorage and restored after reload.

### 2. 

Test page: https://aquamarine-kataifi-015ed1.netlify.app/projects/

The following checklist records my deployed-site verification.
Checked items indicate tests I completed.

- [X ] Successful request: repository names and descriptions appeared,
      and the status reported that repositories had loaded.
- [ X] Failed request after page load: I blocked `api.github.com`
      in DevTools and selected Refresh repositories. The old results
      cleared, the component displayed “Could not load repositories.
      Try again, or use the GitHub link below,” and Try again was enabled.
- [ X] Recovery: I removed the request block and activated Try again.
      Repositories returned without reloading the page.
- [ X] Saved preference: Compact view changed the descriptions’
      visibility and remained selected after a reload.
- [ X] Keyboard and themes: the controls worked with the keyboard,
      with visible focus and readable content in both themes.
- [X ] JavaScript disabled: the project content, detail links, shared
      navigation, fallback paragraph, and ordinary GitHub link remained
      usable. The compact-view control stayed hidden.

In `src/github-projects.js`, `load()` checks `response.ok`, parses
JSON, and validates the fields before rendering. Its `catch` block
displays the error and changes the button to Try again. Its `finally`
block clears the timeout, re-enables the button, and clears the busy
state. The button’s event handler calls `load()` again.

`render()` uses `textContent` for repository names and descriptions.
Repository links use the known GitHub domain and an encoded,
validated repository name.

The static fallback is inside `<github-projects>` in
`src/projects.njk`. An ordinary GitHub link outside the component
remains available even when an API request fails.

### 3. Option A 

The basketball detail page is generated during `npm run build`.

`src/project.njk` uses pagination over the `projects` data with
`size: 1`. Each entry is available as `project`, and its slug forms
the output path. The basketball entry produces:

`_site/projects/basketball-game/index.html`

Before browser JavaScript runs, a visitor can read the project’s
title, summary, technologies, description, and features. They can
also use the shared navigation and Back to all projects link.

Those elements are already in the generated HTML. The collection
does not need browser JavaScript to create its content or links.

Page: https://aquamarine-kataifi-015ed1.netlify.app/projects/basketball-game/

### 4. Option A 

I would keep the generated project descriptions and direct GitHub
link, then add a small cache of successful repository responses.

In `src/github-projects.js`, a successful request could save validated
repository data and a `fetchedAt` timestamp under a separate cache key.
This would remain separate from the existing view-preference key.

If a later request fails, the component displays a valid cache
less than 24 hours old and label the results as saved
data and show when they were fetched. If there were no usable cache,
it displays the current error message and direct GitHub link.

I would update `src/projects.njk` to explain that saved results may
appear and use `src/styles.css` to style the freshness notice.
The refresh/retry control would continue to request current data.

The benefit is that visitors can still choose a code sample during
an outage. The tradeoff is potentially outdated metadata and more
logic for cache validation and expiration.

I would test a recent cache, an expired cache, corrupt stored data,
unavailable storage, and no cache. I would also verify that a successful
retry replaces the saved-data notice with current results.


### 5. Evaluate AI

```js
render() {
  this.list.replaceChildren();

  for (const repository of this.repositories) {
    const item = document.createElement('li');

    const link = document.createElement('a');
    link.href =
      `https://github.com/AndrewLe0427/${encodeURIComponent(repository.name)}`;
    link.textContent = repository.name;

    const description = document.createElement('p');
    description.className = 'repo-description';
    description.textContent =
      repository.description || 'No description provided.';

    description.hidden = this.hasAttribute('data-compact');

    item.append(link, description);
    this.list.append(item);
  }
}
```

![AI Screenshot](ai-ss.png)

It recommended moving the hardcoded GitHub username into a
shared constant and reusing it when building repository links and
the API URL.

The recommendation is supported by the full source: `render()`
hardcodes `AndrewLe0427` in repository links, and `load()` also
hardcodes it in the API endpoint. Centralizing that value would reduce
the chance of updating one location and forgetting the other.

I would adopt this as a future refactor, with one addition: the
ordinary GitHub link in `src/projects.njk` also contains the username
and needs to remain consistent. A JavaScript constant alone would
not update that static fallback.

Tradeoff: is a small amount of indirection for a component currently
used by one account. I have kept the reviewed implementation unchanged.

Before applying the refactor, I would verify the requested API account,
generated repository-link destinations, missing-description fallback,
compact/expanded views, and saved preference. I would also verify that
the ordinary GitHub link still works without JavaScript.

## Extra Credit

Deployed SPA: https://aquamarine-kataifi-015ed1.netlify.app/explorer/

Example shareable detail view:
https://aquamarine-kataifi-015ed1.netlify.app/explorer/#topic=JavaScript&project=basketball-game

### Visitor task and views

The Project Explorer helps a recruiter or collaborator find relevant
code samples by searching project titles, summaries, and technologies.

It has two meaningful views:

1. A searchable project-results list.
2. A project-detail view showing the description, technologies,
   features, and a link to the ordinary generated project page.

Moving between these views updates the page without a full reload.

### Source files and content

- `src/explorer.njk` defines the form and both view containers.
- `src/explorer.js` handles form submission, requests, rendering,
  and URL state.
- `src/_data/projects.json` supplies the same project content used
  by the regular collection.
- `eleventy.config.js` copies the script and defines the
  `jsonForScript` filter used to embed project data.
- `src/styles.css` styles the explorer using the portfolio's
  existing theme variables.

Eleventy embeds the project data at build time. Browser JavaScript
performs searches and switches between the two views.

### Form submission and HTTP request

In `src/explorer.js`, `handleSubmit(event)` listens for the form's
`submit` event and calls `event.preventDefault()`.

The handler reads and trims the topic, shows a loading message,
and sends a request to:

https://api.oq-134b.site/validate-inputs

The fetch options include:

- Method: `POST`
- Header: `Content-Type: application/json`
- Body: `JSON.stringify({ inputs: { topic } })`

For example, searching for JavaScript sends:

    {"inputs":{"topic":"JavaScript"}}

The handler checks `response.ok`, parses the JSON response, and
validates that `data.inputs.topic` is a nonblank string.

It uses that returned topic to construct the results URL.
`renderRoute()` reads the topic from the URL and filters the
project data. Therefore, the server's returned value determines
the displayed results.

Network failures, unsuccessful HTTP statuses, unexpected response
data, and timeouts show an error. The submit button becomes
"Try again", allowing another request without reloading.

### Shareable URLs and browser history

The URL fragment stores the topic and optional project slug.

Example:

    #topic=JavaScript&project=basketball-game

`renderRoute()` runs on initial load and on `hashchange`, allowing
a shared URL, refresh, Back, and Forward to restore the view.

The detail view's "Back to results" link retains the topic, so the
search field and filtered list are restored.

The POST runs when the visitor submits the form. Opening a shared
URL or using browser history reconstructs the view from the URL
and embedded project data without repeating the POST.

### What happens without preventDefault()

The form declares `method="get"` and an action pointing to the
explorer page. Without `event.preventDefault()`, the browser would
perform its normal GET form navigation, placing the input in the
query string and reloading the page. That navigation could interrupt
the asynchronous POST and prevent the intended in-page update.

### Fallback and rendering

The explorer provides an ordinary link to the generated project
collection. The shared navigation and regular project pages remain
available when JavaScript is disabled.

Project text and search values are displayed using `textContent`.
Unknown project slugs show a recovery message and a link back to
results.

### Deployed verification

- [X ] Submitting JavaScript sends the JSON POST and displays the
      basketball project.
- [ X] Opening its explorer detail view does not reload the document.
- [ X] The detail URL works in a new tab and after refresh.
- [X ] Back and Forward restore the expected views.
- [X ] Back to results restores the search field and filtered list.
- [ X] Searching for zzzzz displays the no-results message.
- [X ] Blocking the course endpoint produces an error; unblocking
      it and selecting Try again succeeds without reloading.
- [X ] The explorer is usable with a keyboard and in both themes.
- [ X] With JavaScript disabled, the ordinary project-collection
      link and shared navigation remain available.