const form = document.querySelector('#quote-form');
const preview = document.querySelector('#quote-preview');
const message = document.querySelector('#quote-message');
const whatsapp = document.querySelector('#quote-whatsapp');
const params = new URLSearchParams(location.search);
const campaignLink = params.get('origen') === 'retorno';
const proposal = modernBusiness.demo && params.get('vista') === 'propuesta';
let source = campaignLink ? 'retorno' : '';

form.elements.service.add(new Option('Seleccioná un servicio', ''));
for (const item of catalog.services) {
  form.elements.service.add(new Option(item.name, item.name));
}

function serviceCard(item) {
  const card = document.createElement('article');
  card.className = 'card menu-card';
  card.dataset.category = item.category;
  const image = new Image();
  image.src = './assets/' + item.photo;
  image.alt = '';
  image.loading = 'lazy';
  image.className = 'menu-photo ' + item.category;
  const body = document.createElement('div');
  const title = document.createElement('h3');
  const price = document.createElement('p');
  const benefits = document.createElement('ul');
  const detail = document.createElement('p');
  const button = document.createElement('a');
  benefits.className = 'menu-benefits';
  for (const text of item.benefits) {
    const bullet = document.createElement('li');
    bullet.textContent = text;
    benefits.append(bullet);
  }
  title.textContent = item.name;
  detail.textContent = item.description;
  price.className = 'menu-price';
  price.textContent = proposal ? 'Desde C$ ' + item.samplePrice + ' · Ejemplo' : 'Cotización según vehículo';
  button.className = 'button';
  button.href = '#cotizar';
  button.innerHTML = '<svg class="wa-icon" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 18 3.5 21l3.7-.9A9 9 0 1 0 5 18Z"/><path d="M9 8.5c.5 2.7 2.3 4.7 5.2 5.7l1.4-1.4 1.7 1.1c-.2 1.4-1.1 2.2-2.5 2-3.7-.6-7-3.8-7.1-6.5-.1-.9.5-1.5 1.2-1.7Z"/></svg><span>Agendar por WhatsApp</span><span aria-hidden="true">↗</span>';
  button.setAttribute('aria-label', 'Agendar por WhatsApp: ' + item.name);
  button.addEventListener('click', () => {
    form.elements.service.value = item.name;
    preview.hidden = true;
    requestAnimationFrame(() => {
      const vehicle = form.elements.vehicle;
      vehicle.focus({ preventScroll: true });
      vehicle.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
  });
  body.append(title, price, detail, benefits, button);
  card.append(image, body);
  return card;
}

const cards = catalog.services.map(serviceCard);
document.querySelector('#menu-grid').append(...cards);
document.querySelector('#retorno').hidden = !campaignLink;
document.querySelector('#promocion').hidden = !proposal;
document.querySelector('#suggested-hours').hidden = !proposal;
document.querySelector('#whatsapp-float').href = whatsappUrl(
  (modernBusiness.demo ? '[DEMO] ' : '') +
    'Hola, Balmaceda. Quisiera consultar disponibilidad para mi vehículo.', modernBusiness.whatsapp
);
document.querySelector('#coupon-whatsapp').href = whatsappUrl(
  '[DEMO] Quisiera consultar el ejemplo de cupón del 20 % para pulido de focos o limpieza profunda.'
);
const filters = [...document.querySelectorAll('[data-filter]')];
for (const filter of filters) {
  filter.addEventListener('click', () => {
    const category = filter.dataset.filter;
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    for (const card of cards) card.hidden = category !== 'todos' && card.dataset.category !== category;
  });
}
document.querySelector('[data-origin="retorno"]').addEventListener('click', () => {
  source = 'retorno';
  preview.hidden = true;
});
form.addEventListener('input', () => { preview.hidden = true; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const { service, vehicle, detail } = form.elements;
  const lines = [
    'Hola, Autolavado Balmaceda. Quisiera consultar precio y disponibilidad.',
    'Servicio: ' + service.value,
    'Vehículo: ' + vehicle.value,
  ];
  if (detail.value.trim()) lines.push('Detalle: ' + detail.value.trim());
  if (source === 'retorno') lines.push('Llegué desde la campaña de retorno.');
  if (modernBusiness.demo) lines.unshift('[DEMO]');
  message.textContent = lines.join('\n');
  whatsapp.href = whatsappUrl(message.textContent, modernBusiness.whatsapp);
  preview.hidden = false;
  whatsapp.focus({ preventScroll: true });
  whatsapp.scrollIntoView({ block: 'nearest', behavior: 'instant' });
});

