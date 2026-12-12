// Attac
const form = document.getElementById('contact-form');
const text_area_box = Array.from(form.querySelectorAll('input:not([type="hidden"]), textarea'));

const comments = document.getElementById('comments');
const info = document.getElementById('char-info');
const messages = document.getElementById('messages');

const form_errors = [];
const labels = { name: 'Name', email: 'Email', comments: 'Comments' };
const warnAt = 100;

let attempt = 0; // counts failed submissions
let batchOpen = false; // flag

function messageFor(text_area)
{
    const state = text_area.validity;

    if (state.valueMissing)
    {
        return `Enter your ${labels[text_area.name].toLowerCase()}.`;
    }

    if (state.typeMismatch)
    {
        return 'Email is not valid.';
    }

    if (state.tooShort)
    {
        return `Enter at least ${text_area.minLength} characters. Currently: ${text_area.value.length}.`;
    }

    return '';
}

function check(text_area)
{
    text_area.setCustomValidity("");
    text_area.setCustomValidity(messageFor(text_area));
}

function render(text_area)
{
    const display_error = document.getElementById(`${text_area.id}-error`);
    const message = text_area.validationMessage;
    display_error.textContent = message ? `${labels[text_area.name]}: ${message}` : '';
    display_error.hidden = !message;
}

function updateCount()
{
    const remain_characters = comments.maxLength - comments.value.length;

    info.classList.toggle('warning', remain_characters <= warnAt);

    if (remain_characters === 0)
    {
        info.textContent = 'Limit reached.';
    }
    else if (remain_characters <= warnAt)
    {
        info.textContent = `You have ${remain_characters} characters remaining.`;
    }
    else
    {
        info.textContent = `${remain_characters} characters remaining.`;
    }
}

messages.hidden = false;
text_area_box.forEach(check);
updateCount();

text_area_box.forEach((text_area) =>
{
    text_area.addEventListener('input', () =>
    {
        text_area.dataset.edited = 'true';
        check(text_area);   
        
        if (text_area.dataset.show)
        {
            render(text_area);
        }
    });

    text_area.addEventListener('blur', () =>
    {
        if (text_area.dataset.edited)
        {
            text_area.dataset.show = 'true';
            check(text_area);
            render(text_area);
        }
    });

    text_area.addEventListener('invalid', () =>
    {
        if (!batchOpen)
        {
            batchOpen = true;
            attempt += 1;
            setTimeout(() => { batchOpen = false; }, 0);
        }

        check(text_area);
        form_errors.push({ text_area: text_area.name, error: text_area.validationMessage, attempt });
        text_area.dataset.show = 'true';
        render(text_area);
    });
});

comments.addEventListener('input', updateCount);

form.addEventListener('submit', () =>
{
    let history = form.querySelector('input[name="form-errors"]');

    if (!history)
    {
        history = document.createElement('input');
        history.type = 'hidden';
        history.name = 'form-errors';
        form.appendChild(history);
    }

    history.value = JSON.stringify(form_errors);
});