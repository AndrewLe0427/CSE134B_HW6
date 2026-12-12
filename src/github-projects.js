class GitHubProjects extends HTMLElement {
  constructor() {
    super();

    this.repositories = [];
    this.built = false;
  }

  static get observedAttributes() {
  return ['data-compact'];
}

attributeChangedCallback(name, oldValue, newValue) {
  if (
    name === 'data-compact' &&
    oldValue !== newValue &&
    this.built
  ) {
    this.render();
  }
}

  connectedCallback() {
    if (this.built) {
      return;
    }

    this.built = true;

    this.status = document.createElement('p');
    this.status.setAttribute('role', 'status');

    this.list = document.createElement('ul');

    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.textContent = 'Refresh repositories';

    this.button.addEventListener('click', () => {
      this.load();
    });

    this.replaceChildren(
      this.status,
      this.list,
      this.button
    );

    this.load();
  }

  async load() {
    this.dataset.state = 'loading';
    this.status.textContent = 'Loading repositories...';

    this.button.disabled = true;
    this.button.textContent = 'Loading...';

    this.repositories = [];
    this.list.replaceChildren();
    this.list.setAttribute('aria-busy', 'true');

    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 12000);

    try {
      const response = await fetch(
        'https://api.github.com/users/AndrewLe0427/repos?per_page=6&sort=updated&direction=desc',
        {
          signal: controller.signal
        }
      );

      if (!response.ok) {
        throw new Error(`GitHub returned HTTP ${response.status}`);
      }

      const data = await response.json();

      const validData =
        Array.isArray(data) &&
        data.every((repository) => {
          return (
            repository !== null &&
            typeof repository === 'object' &&
            typeof repository.name === 'string' &&
            /^[A-Za-z0-9_.-]{1,100}$/.test(repository.name) &&
            (
              repository.description === null ||
              typeof repository.description === 'string'
            )
          );
        });

      if (!validData) {
        throw new Error('Unexpected repository data.');
      }

      this.repositories = data.slice(0, 6);
      this.render();

      if (this.repositories.length === 0) {
        this.dataset.state = 'empty';
        this.status.textContent = 'No public repositories found.';
      } else {
        this.dataset.state = 'success';
        this.status.textContent =
          `Loaded ${this.repositories.length} public repositories.`;
      }

      this.button.textContent = 'Refresh repositories';
    } catch (error) {
      this.dataset.state = 'error';

      this.status.textContent =
        'Could not load repositories. Try again, or use the GitHub link below.';

      this.button.textContent = 'Try again';

      console.error('Repository request failed:', error);
    } finally {
      clearTimeout(timeout);

      this.button.disabled = false;
      this.list.setAttribute('aria-busy', 'false');
    }
  }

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
}

customElements.define('github-projects', GitHubProjects);

const repoPanel = document.getElementById('github-repositories');
const repoToggle = document.getElementById('toggle-repo-view');

const REPO_VIEW_KEY = 'github-repo-view';

if (repoPanel && repoToggle) {
  function applyRepoView(compact) {
    repoPanel.toggleAttribute('data-compact', compact);

    repoToggle.setAttribute(
      'aria-pressed',
      String(compact)
    );
  }

  let savedCompact = false;

  try {
    savedCompact =
      localStorage.getItem(REPO_VIEW_KEY) === 'compact';
  } catch {
    // Use expanded view if browser storage is unavailable.
  }

  applyRepoView(savedCompact);

  repoToggle.addEventListener('click', () => {
    const compact =
      !repoPanel.hasAttribute('data-compact');

    applyRepoView(compact);

    try {
      localStorage.setItem(
        REPO_VIEW_KEY,
        compact ? 'compact' : 'expanded'
      );
    } catch {
      // Changing the current view still works without storage.
    }
  });

  repoToggle.hidden = false;
}