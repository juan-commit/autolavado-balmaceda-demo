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
  button.className = 'button service-whatsapp';
  button.href = '#cotizar';
  button.innerHTML = '<svg class="wa-icon" width="22" height="22" aria-hidden="true" focusable="false"><use href="#fa-whatsapp"/></svg><span>Agendar por WhatsApp</span>';
  button.setAttribute('aria-label', 'Agendar por WhatsApp: ' + item.name);
  button.title = 'Agendar por WhatsApp';
  button.addEventListener('click', () => {
    form.elements.service.value = item.name;
    preview.hidden = true;
    requestAnimationFrame(() => {
      const vehicle = form.elements.vehicle;
      vehicle.focus({ preventScroll: true });
      vehicle.scrollIntoView({ block: 'center', behavior: 'auto' });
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
for (const link of document.querySelectorAll('[data-section-link][hidden]')) {
  link.hidden = document.querySelector(link.hash).hidden;
}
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
