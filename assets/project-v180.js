'use strict';
const field = id => document.getElementById(id);
const tips = {
  build: 'List the pages you need and what visitors should be able to do.',
  design: 'Describe your audience, brand personality and where the designs will appear.',
  commerce: 'Include your product count, delivery areas and payment options.',
  automation: 'Describe a repetitive task, the apps involved and the expected result.'
};
const kinds = [...document.querySelectorAll('[data-kind]')];
const [goal, who, website, hours, rate, costs, draft, feedback] =
  ['goal','who','website','hours','rate','costs','draft','feedback'].map(field);
function update() {
  feedback.textContent = '';
  for (const input of [goal, who]) input.setCustomValidity(input.value.trim() ? '' : 'Please enter details.');
  hours.required = Boolean(rate.value || Number(costs.value));
  rate.required = Boolean(hours.value || Number(costs.value));
  const priced = hours.value && rate.value && [hours,rate,costs].every(input => input.validity.valid);
  const price = priced ? 'PKR ' + (hours.value * rate.value + Number(costs.value)).toLocaleString('en-PK') : '';
  field('estimate').textContent = price || (hours.required || rate.required ? 'Enter valid hours, rate and costs.' : '');
  draft.textContent = [
    'Hello VWEB.DEV,',
    'Project: ' + kinds.find(btn => btn.getAttribute('aria-pressed') === 'true').textContent,
    'From: ' + (who.value.trim() || '…'),
    'Goal: ' + (goal.value.trim() || '…'),
    'Timeline: ' + field('when').value,
    website.value && 'Website: ' + website.value,
    price && 'My planning estimate: ' + price + ' (' + hours.value + ' hours × PKR ' + rate.value + ' + PKR ' + (costs.value || '0') + ')',
    'Please advise on scope, timing and pricing.'
  ].filter(Boolean).join('\n');
}
function select(kind) {
  for (const btn of kinds) btn.setAttribute('aria-pressed', String(btn.dataset.kind === kind));
  field('tip').textContent = tips[kind];
  update();
}
for (const btn of kinds) btn.onclick = () => select(btn.dataset.kind);
const requested = new URLSearchParams(location.search).get('service');
select(Object.hasOwn(tips, requested) ? requested : 'build');
field('details').oninput = update;
field('details').onsubmit = event => event.preventDefault();
field('share').onclick = () => {
  if (field('details').reportValidity())
    window.open('https://wa.me/923214433994?text=' + encodeURIComponent(draft.textContent), '_blank', 'noopener,noreferrer');
};
field('copy').onclick = async () => {
  if (!field('details').reportValidity()) return;
  try {
    await navigator.clipboard.writeText(draft.textContent);
    feedback.textContent = 'Brief copied.';
  } catch {
    feedback.textContent = 'Select the enquiry text above and copy it manually.';
  }
};
