// function updateBudget(val) {
//     const v = parseInt(val);
//     document.getElementById('budget-value').textContent = '$' + v.toLocaleString();
//     const pct = ((v - 500) / (5000 - 500)) * 100;
//     document.getElementById('budget-slider').style.background =
//         `linear-gradient(to right, #1A264A 0%, #1A264A ${pct}%, #d5dadf ${pct}%)`;
// }

/* checkbox visual state */
document.querySelectorAll('.option-item input').forEach(inp => {
    inp.addEventListener('change', () => {
        if (inp.type === 'radio') {
            document.querySelectorAll(`input[name="${inp.name}"]`).forEach(r => {
                r.closest('.option-item').classList.toggle('checked', r.checked);
            });
        } else {
            inp.closest('.option-item').classList.toggle('checked', inp.checked);
        }
    });
});

/* scroll-reveal */
const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            updateProgress();
        }
    });
}, { threshold: 0.12 });
document.querySelectorAll('.section').forEach(s => observer.observe(s));

// function updateProgress() {
//     const total = document.querySelectorAll('.section').length;
//     const visible = document.querySelectorAll('.section.visible').length;
//     document.getElementById('progress-label').textContent = `${visible} of ${total} sections`;
//     document.getElementById('progress-fill').style.width = ((visible / total) * 100) + '%';
// }


function isSectionCompleted(section) {

    const fields = section.querySelectorAll(
        'input, textarea, select'
    );

    let hasValue = false;

    fields.forEach(field => {

        // checkbox / radio
        if (
            (field.type === 'checkbox' ||
                field.type === 'radio') &&
            field.checked
        ) {
            hasValue = true;
        }

        // normal fields
        else if (
            field.type !== 'checkbox' &&
            field.type !== 'radio' &&
            field.value.trim() !== ''
        ) {
            hasValue = true;
        }
    });

    return hasValue;
}

function updateProgress() {

    const sections =
        document.querySelectorAll('.section');

    const total = sections.length;

    let completed = 0;

    sections.forEach(section => {

        if (isSectionCompleted(section)) {
            completed++;
        }
    });

    document.getElementById(
        'progress-label'
    ).textContent =
        `${completed} of ${total} sections`;

    document.getElementById(
        'progress-fill'
    ).style.width =
        ((completed / total) * 100) + '%';
}

/* update progress when typing */

document
    .querySelectorAll(
        'input, textarea, select'
    )
    .forEach(field => {

        field.addEventListener(
            'input',
            updateProgress
        );

        field.addEventListener(
            'change',
            updateProgress
        );
    });

/* initial load */
updateProgress();

/* drag-to-rank */
// let dragSrc = null;
// const list = document.getElementById('priority-list');
// list.querySelectorAll('.priority-item').forEach(item => {
//     item.addEventListener('dragstart', () => { dragSrc = item; item.classList.add('dragging'); });
//     item.addEventListener('dragend', () => { item.classList.remove('dragging'); updatePriorityNumbers(); });
//     item.addEventListener('dragover', e => { e.preventDefault(); if (item !== dragSrc) list.insertBefore(dragSrc, item); });
// });
// function updatePriorityNumbers() {
//     const items = list.querySelectorAll('.priority-item');
//     const order = [];
//     items.forEach((item, i) => {
//         item.querySelector('.priority-num').textContent = i + 1;
//         order.push(item.dataset.value);
//     });
//     document.getElementById('priorities-input').value = order.join(',');
// }
// updatePriorityNumbers();

/* submit */
async function handleSubmit() {
    if (!validateForm()) {
        return;
    }

    const form = document.getElementById('questionnaire');
    const btn = document.querySelector('.submit-btn');

    // Collect all form data
    const data = new FormData(form);
    const payload = { _replyto: data.get('email') || '', _subject: 'SML Brand Discovery Questionnaire — Stacey Martin Lifestyle' };

    // Text inputs & textareas
    form.querySelectorAll('input[name], textarea[name], select[name]').forEach(el => {
        if (el.type === 'checkbox' || el.type === 'radio') return;
        if (el.value) payload[el.name] = el.value;
    });

    // Checkboxes — group by name
    const checkGroups = {};
    form.querySelectorAll('input[type="checkbox"]:checked').forEach(el => {
        if (!checkGroups[el.name]) checkGroups[el.name] = [];
        checkGroups[el.name].push(el.value);
    });
    Object.assign(payload, checkGroups);
    /* Radio buttons */
    form.querySelectorAll(
        'input[type="radio"]:checked'
    ).forEach(el => {

        payload[el.name] = el.value;
    });

    // Priority order
    const priorities = [];
    document.querySelectorAll('.priority-item').forEach(item => {
        priorities.push(item.dataset.value || item.querySelector('.priority-text')?.textContent?.trim());
    });
    if (priorities.length) payload['priorities'] = priorities.join(' → ');

    // Budget slider
    const budgetEl = document.getElementById('budget-display');
    if (budgetEl) payload['budget'] = budgetEl.textContent;

    btn.textContent = 'Sending…';
    btn.style.opacity = '0.6';
    btn.disabled = true;

    try {
        const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw4ztrOxKiZkZVx43OHpB6z2qLcIdjPYtlJN8gL1qr0zHWXwacyMvzY0j10Z-tMdc6x/exec';

        const res = await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            body: JSON.stringify(payload),
        });

        if (res.ok || res.type === 'opaque') {
            form.style.display = 'none';
            document.getElementById('success').style.display = 'block';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            throw new Error('Server error');
        }
    } catch (err) {
        btn.textContent = 'Send to STAFF United team →';
        btn.style.opacity = '1';
        btn.disabled = false;
        alert('There was a problem sending your answers. Please try again or contact info@staffunitedgroup.com.');
    }
}

function validateForm() {
    const form = document.getElementById('questionnaire');

    // Kiểm tra tất cả field có thuộc tính required
    const requiredFields = form.querySelectorAll('[required]');

    for (const field of requiredFields) {
        const value = (field.value || '').trim();

        if (!value) {
            const label =
                field.closest('.question')
                    ?.querySelector('.question-label')
                    ?.innerText.replace('*', '')
                    .trim() || 'this field';

            alert(`Please complete: ${label}`);
            field.focus();
            field.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
            return false;
        }
    }

    // Kiểm tra email hợp lệ
    const emailInput = form.querySelector('[name="email"]');

    if (emailInput && emailInput.value.trim()) {
        const email = emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address.');
            emailInput.focus();
            emailInput.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
            return false;
        }
    }

    return true;
}

/* init budget display */
// updateBudget(1000);

// Tự động focus vào input khi chọn Other
const channelsOtherCheckbox = document.getElementById('channels-other-checkbox');
const channelsOtherInput = document.getElementById('channels-other-input');

if (channelsOtherCheckbox && channelsOtherInput) {
    channelsOtherCheckbox.addEventListener('change', function () {
        if (this.checked) {
            setTimeout(() => channelsOtherInput.focus(), 100);
        } else {
            channelsOtherInput.value = '';
        }
    });
}




/* =========================================
   REQUIRE INPUT WHEN "OTHER" IS SELECTED
   ========================================= */

function setupOtherField(checkboxId, inputId) {
    const checkbox = document.getElementById(checkboxId);
    const input = document.getElementById(inputId);

    if (!checkbox || !input) return;

    function updateState() {
        if (checkbox.checked) {
            input.required = true;
            input.disabled = false;

            // Focus vào input
            setTimeout(() => input.focus(), 50);
        } else {
            input.required = false;
            input.disabled = false; // giữ enabled để vẫn submit được nếu cần
            input.value = '';
            input.setCustomValidity('');
        }
    }

    // Khi user gõ thì bỏ thông báo lỗi
    input.addEventListener('input', function () {
        input.setCustomValidity('');
    });

    // Khi submit mà chưa nhập
    input.addEventListener('invalid', function () {
        if (checkbox.checked && !input.value.trim()) {
            input.setCustomValidity('Please specify.');
        } else {
            input.setCustomValidity('');
        }
    });

    checkbox.addEventListener('change', updateState);

    // Khởi tạo trạng thái ban đầu
    updateState();
}

const servicesOtherCheckbox =
    document.getElementById(
        'services-other-checkbox'
    );

const servicesOtherInput =
    document.getElementById(
        'services-other-input'
    );

if (
    servicesOtherCheckbox &&
    servicesOtherInput
) {

    servicesOtherInput.disabled = true;
    servicesOtherInput.style.opacity = '.45';

    servicesOtherCheckbox.addEventListener(
        'change',
        function () {

            servicesOtherInput.disabled =
                !this.checked;

            servicesOtherInput.style.opacity =
                this.checked ? '1' : '.45';

            if (this.checked) {
                servicesOtherInput.focus();
            } else {
                servicesOtherInput.value = '';
            }
        }
    );
}



const platformsOtherCheckbox =
    document.getElementById(
        'platforms-other-checkbox'
    );

const platformsOtherInput =
    document.getElementById(
        'platforms-other-input'
    );

if (
    platformsOtherCheckbox &&
    platformsOtherInput
) {

    platformsOtherInput.disabled = true;
    platformsOtherInput.style.opacity = '.45';

    platformsOtherCheckbox.addEventListener(
        'change',
        function () {

            platformsOtherInput.disabled =
                !this.checked;

            platformsOtherInput.style.opacity =
                this.checked ? '1' : '.45';

            if (this.checked) {
                platformsOtherInput.focus();
            } else {
                platformsOtherInput.value = '';
            }
        }
    );
}



/* =========================================
   REGISTER ALL OTHER FIELDS
   ========================================= */

setupOtherField('channels-other-checkbox', 'channels-other-input');
setupOtherField('website-pages-other-checkbox', 'website-pages-other-input');
setupOtherField('kpis-other-checkbox', 'kpis-other-input');
setupOtherField('brand-assets-other-checkbox', 'brand-assets-other-input');
setupOtherField('current-flows-other-checkbox', 'current-flows-other-input');
setupOtherField('ig-best-content-other-checkbox', 'ig-best-content-other-input');
setupOtherField('b2b-concern-other-radio', 'b2b-concern-other-input');

/* =========================================
   DATE PICKER — OPEN ON INPUT CLICK
========================================= */

/* =========================================
   DATE PICKER — OPEN ANYWHERE
========================================= */

/* =========================================
   DATE PICKER — OPEN ANYWHERE
========================================= */

document
    .querySelectorAll('input[type="date"]')
    .forEach(input => {

        input.addEventListener('click', () => {

            input.showPicker?.();
        });
    });