const form = document.getElementById('contact-form');
const fields = form.querySelector('fieldset');
const requiredFields = [...form.querySelectorAll('[required]')];
const formStatus = document.getElementById('form-status');

const requiredMessages = {
    name: 'Введите имя.',
    email: 'Введите email.',
    message: 'Напишите сообщение.',
    agreement: 'Подтвердите согласие на обработку данных.',
};

function validateField(field) {
    let message = '';

    if (field.validity.valueMissing || !field.value.trim()) {
        message = requiredMessages[field.name];
    } else if (field.validity.typeMismatch) {
        message = 'Введите email в формате name@example.com.';
    }

    const hint = document.getElementById(field.id + '-hint');
    if (hint.textContent !== message) {
        hint.textContent = message;
    }
    field.setAttribute('aria-invalid', String(Boolean(message)));

    return !message;
}

for (const field of requiredFields) {
    const eventType = field.type === 'checkbox' ? 'change' : 'input';
    field.addEventListener(eventType, () => {
        validateField(field);
        formStatus.textContent = '';
    });
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (fields.disabled) {
        return;
    }

    const invalidFields = requiredFields.filter((field) => !validateField(field));
    if (invalidFields.length) {
        formStatus.textContent = '';
        invalidFields[0].focus();
        return;
    }

    const data = new FormData(form);
    const request = new FeedbackRequest(
        data.get('name').trim(),
        data.get('email'),
        data.get('topic'),
        data.get('message').trim(),
        data.has('agreement')
    );

    fields.disabled = true;
    formStatus.textContent = 'Отправляем сообщение…';

    try {
        const response = await fetch(form.action, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request),
            signal: AbortSignal.timeout(10000),
        });

        if (!response.ok) {
            throw new Error('HTTP ' + response.status);
        }

        request.print();
        form.reset();
        for (const field of requiredFields) {
            field.removeAttribute('aria-invalid');
        }
        formStatus.textContent = 'Сообщение отправлено.';
    } catch {
        formStatus.textContent = 'Не удалось отправить сообщение. Попробуйте ещё раз.';
    } finally {
        fields.disabled = false;
    }
});
