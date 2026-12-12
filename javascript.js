const API = 'https://catfact.ninja/fact';

class HTMLElementExtension extends HTMLElement
{
    constructor()
    {
        super();
        this.currentObj = null;
        this.alreadyBuilt = false;
    }

    static get observedAttributes()
    {
        return ['data-compact'];
    }

    attributeChangedCallback()
    {
        if (this.alreadyBuilt)
        {
            this.render();
        }
    }

    connectedCallback()
    {
        if (this.alreadyBuilt)
        {
            return;
        }

        this.alreadyBuilt = true;

        this.heading = document.createElement('h3');
        this.heading.textContent = 'Cat Facts';

        this.fact = document.createElement('p');
        this.detail = document.createElement('p');

        this.status = document.createElement('p');
        this.status.setAttribute('role', 'status');
        this.status.textContent = 'Get a cat fact! No cap!';

        this.next = document.createElement('button');
        this.next.type = 'button';
        this.next.textContent = 'Hot cat fact coming up!';

        this.next.addEventListener('click', () =>
        {
            this.load()
        });

        this.appendChild(this.heading);
        this.appendChild(this.fact);
        this.appendChild(this.detail);
        this.appendChild(this.next);
        this.appendChild(this.status);

        this.render();
    }

    render()
    {
        if (!this.currentObj)
        {
            this.detail.textContent = 'Try clicking the button below';
            this.detail.hidden = this.hasAttribute('data-compact');
            return;
        }

        this.fact.textContent = this.currentObj.fact;
        this.detail.textContent = `Length: ${this.currentObj.length} characters`;
        this.detail.hidden = this.hasAttribute('data-compact');
    }

     async load()
    {
        this.next.disabled = true;
        this.status.textContent = 'Loading a cat fact...';

        try
        {
            const response = await fetch(API);

            if (!response.ok)
            {
                throw new Error(`HTTP status ${response.status}`);
            }

            const data = await response.json();

            if (typeof data?.fact !== 'string' || typeof data?.length !== 'number')
            {
                throw new Error('Expected fact and length');
            }

            this.currentObj = data;
            this.render();
            this.next.textContent = 'Another one.';
            this.status.textContent = 'Served!';
        }
        catch (error)
        {
            console.error('Could not load.', error);
            this.next.textContent = 'Try again';
            this.status.textContent = 'Could not load. Try again.';
        }
        finally
        {
            this.next.disabled = false;
        }
    }
}

customElements.define('html-element-extension', HTMLElementExtension);

const STORAGE_KEY = 'cat-mode';
const MODES = ['compact', 'expanded'];
const DEFAULT_MODE = 'expanded';

function readMode()
{
    try
    {
        const saved = localStorage.getItem(STORAGE_KEY);
        return MODES.includes(saved) ? saved : DEFAULT_MODE;
    }
    catch (error)
    {
        return DEFAULT_MODE;
    }
}

function saveMode(mode)
{
    try
    {
        localStorage.setItem(STORAGE_KEY, mode);
    }
    catch (error)
    {
        console.warn('Panel mode could not be saved.');
    }
}

document.addEventListener('DOMContentLoaded', () =>
{
    const panel = document.querySelector('html-element-extension');
    const compactToggle = document.getElementById('toggle');

    if (!panel || !compactToggle)
    {
        return;
    }

    const applyMode = function(mode)
    {
        const compact = mode === 'compact';
        panel.toggleAttribute('data-compact', compact);
        compactToggle.textContent = compact ? 'Switch to expanded view' : 'Switch to compact view';
        compactToggle.setAttribute('aria-pressed', String(compact));
    };

    applyMode(readMode());

    compactToggle.addEventListener('click', function()
    {
        const mode = panel.hasAttribute('data-compact') ? 'expanded' : 'compact';
        applyMode(mode);
        saveMode(mode);
    });
});
