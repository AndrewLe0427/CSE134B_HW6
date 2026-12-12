(() => {
  const projects = JSON.parse(
    document.getElementById('explorer-data').textContent
  );

  const app = document.getElementById('project-explorer');
  const form = document.getElementById('explorer-form');
  const input = document.getElementById('explorer-topic');
  const submit = document.getElementById('explorer-submit');
  const status = document.getElementById('explorer-status');
  const listView = document.getElementById('explorer-list-view');
  const detailView = document.getElementById('explorer-detail-view');
  const results = document.getElementById('explorer-results');
  const heading = document.getElementById('explorer-heading');

  let pending = null;

  function route(topic, project) {
    const params = new URLSearchParams({ topic });

    if (project) {
      params.set('project', project);
    }

    return `#${params}`;
  }

  function busy(value) {
    form.setAttribute('aria-busy', String(value));
    submit.disabled = value;
    input.readOnly = value;
  }

  function renderRoute(moveFocus = false) {
    if (pending) {
      pending.abort();
    }

    pending = null;
    busy(false);

    submit.textContent = 'Find projects';
    status.textContent = '';

    const params = new URLSearchParams(location.hash.slice(1));
    const topic = (params.get('topic') || 'all').trim() || 'all';
    const slug = params.get('project');

    input.value = topic;
    listView.hidden = Boolean(slug);
    detailView.hidden = !slug;

    // Detail view
    if (slug) {
      const project = projects.find(item => item.slug === slug);
      const title = document.getElementById('explorer-detail-title');
      const body = document.getElementById('explorer-detail-body');

      document.getElementById('explorer-back').href = route(topic);

      body.replaceChildren();

      title.textContent = project
        ? project.title
        : 'Project not found';

      if (project) {
        for (const text of [
          project.summary,
          project.description,
          `Built with: ${project.technologies.join(', ')}`
        ]) {
          const paragraph = document.createElement('p');
          paragraph.textContent = text;
          body.append(paragraph);
        }

        const features = document.createElement('ul');

        for (const feature of project.features) {
          const item = document.createElement('li');
          item.textContent = feature;
          features.append(item);
        }

        const link = document.createElement('a');

        link.href =
          `${app.dataset.projectBase}${encodeURIComponent(project.slug)}/`;

        link.textContent = 'Open the full project page';

        body.append(features, link);
      } else {
        body.textContent =
          'This project is unavailable. Use Back to results to choose another.';
      }

      document.title = `${title.textContent} | Project Explorer`;

      if (moveFocus) {
        title.focus();
      }

      return;
    }

    // Search results view
    const needle = topic.toLowerCase();

    const matches = projects.filter(project =>
      needle === 'all' ||
      [project.title, project.summary, ...project.technologies]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    );

    heading.textContent = `Results for: ${topic}`;

    document.getElementById('explorer-count').textContent =
      matches.length
        ? `${matches.length} project(s) found. Choose a project to see its details.`
        : 'No projects match. Try another keyword or search for all.';

    results.replaceChildren();

    for (const project of matches) {
      const item = document.createElement('li');

      const link = document.createElement('a');
      link.href = route(topic, project.slug);
      link.textContent = project.title;

      const summary = document.createElement('p');
      summary.textContent = project.summary;

      item.append(link, summary);
      results.append(item);
    }

    document.title = 'Project Explorer | Andrew Le';

    if (moveFocus) {
      heading.focus();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const topic = input.value.trim();

    if (!topic) {
      status.textContent =
        'Enter a keyword, or use all to see every project.';
      input.focus();
      return;
    }

    if (pending) {
      pending.abort();
    }

    const controller = new AbortController();
    pending = controller;

    const timeout = setTimeout(() => controller.abort(), 12000);

    busy(true);
    submit.textContent = 'Searching...';
    status.textContent = 'Validating your search...';

    try {
      const response = await fetch(
        'https://api.oq-134b.site/validate-inputs',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            inputs: { topic }
          }),
          signal: controller.signal
        }
      );

      if (!response.ok) {
        throw new Error(`Request failed (HTTP ${response.status}).`);
      }

      const data = await response.json();
      const returnedTopic = data?.inputs?.topic;

      if (
        typeof returnedTopic !== 'string' ||
        !returnedTopic.trim() ||
        returnedTopic.length > 80
      ) {
        throw new Error(
          'The server returned an unexpected search value.'
        );
      }

      if (pending !== controller) {
        return;
      }

      // The API's returned value determines the displayed results.
      const nextRoute = route(returnedTopic.trim());

      if (location.hash === nextRoute) {
        renderRoute(true);
      } else {
        location.hash = nextRoute;
      }
    } catch (error) {
      if (pending !== controller) {
        return;
      }

      status.textContent = controller.signal.aborted
        ? 'The request timed out. Select Try again.'
        : `${error.message} Select Try again.`;

      submit.textContent = 'Try again';
    } finally {
      clearTimeout(timeout);

      if (pending === controller) {
        pending = null;
        busy(false);
      }
    }
  }

  form.addEventListener('submit', handleSubmit);

  window.addEventListener('hashchange', () => renderRoute(true));

  app.hidden = false;
  renderRoute();
})();