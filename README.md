| Field | Value |
| --- | --- |
| Repository URL | https://github.com/AndrewLe0427/CSE134B_HW3 |
| Part 1 Deployed URL | https://dazzling-piroshki-af92ad.netlify.app/part1/cheese.html |
| Part 2 Deployed URL | https://dazzling-piroshki-af92ad.netlify.app/ |

## SSG exercise

Path: `ssg-exercise/`

Pages to preview: `index.html` and `background.html`

Include the commands to install dependencies, build the exercise, and preview: `ssg-exercise/README.md`.

A recruiter wants to check whether I am a good candidate for his company. He looks through hundreds of web portfolios which bores him. He needs an element of surprise to cheer him up, and a quick cat fact is what he needs.

Tracing:

1. He clicks "Hot cat fact coming up!" inside `<html-element-extension>`.
2. The click listener calls `load()`.
3. `load()` disables the button, sets the status to "Loading a cat fact...", and calls `fetch('https://catfact.ninja/fact')`.
4. The response is checked with `response.ok`, parsed as JSON, and the `fact` and `length` fields are checked for the expected types.
5. The data is stored in `currentObj` , and `render()` writes it into the page with `textContent`.

What he sees:

- Waiting: the button is disabled and the status reads "Loading a cat fact..."
- Success: the fact and its length appear, the status reads "Served!", and the button reads "Another one."
- Failure: the status reads "Could not load. Try again.", the button reads "Try again", the button is enabled again, and the rest of the portfolio keeps working.

The compact button outside the component toggles `data-compact`, and the choice is saved in `localStorage` under `cat-mode`.