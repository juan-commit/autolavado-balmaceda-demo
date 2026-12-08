const storageKey = 'balmaceda-clientes-v1';
const services = [...catalog.services, ...catalog.combos].map(item => item.name);
const byId = id => document.getElementById(id);
const register = byId('registro');
const search = byId('busqueda');
const repeat = byId('recompra');

const login = byId('login');
const sessionKey = 'balmaceda-admin-demo';
const credentials = { user: 'admin', password: 'autolavado-demo' };

function signedIn() {
  return sessionStorage.getItem(sessionKey) === '1';
}

function showAccess() {
  const active = signedIn();
  byId('acceso').hidden = active;
  byId('panel-clientes').hidden = !active;
}

byId('ejemplo-acceso').addEventListener('click', () => {
  login.elements.user.value = credentials.user;
  login.elements.password.value = credentials.password;
});

login.addEventListener('submit', event => {
  event.preventDefault();
  const notice = byId('acceso-estado');
  if (login.elements.user.value.trim() !== credentials.user ||
      login.elements.password.value !== credentials.password) {
    notice.textContent = 'Revisá el usuario y la contraseña de la demo.';
    return;
  }
  sessionStorage.setItem(sessionKey, '1');
  login.reset();
  notice.textContent = '';
  showAccess();
  byId('panel-heading').focus();
});

byId('salir').addEventListener('click', () => {
  sessionStorage.removeItem(sessionKey);
  selectedPlate = '';
  register.reset();
  search.reset();
  repeat.reset();
  byId('ficha').hidden = true;
  byId('recordatorio').hidden = true;
  byId('whatsapp-recordatorio').removeAttribute('href');
  byId('registro-estado').textContent = '';
  byId('busqueda-estado').textContent = '';
  showAccess();
  login.elements.user.focus();
});

const normalizePlate = input => input.toUpperCase().replace(/[^A-Z0-9]/g, '');
const normalizePhone = input => {
  const digits = input.replace(/[^0-9]/g, '');
  const { countryCode, localPhoneLength } = modernBusiness;
  return digits.startsWith(countryCode) && digits.length === countryCode.length + localPhoneLength
    ? digits.slice(countryCode.length) : digits;
};
let selectedPlate = '';
const read = () => JSON.parse(localStorage.getItem(storageKey) || '[]');
const save = clients => localStorage.setItem(storageKey, JSON.stringify(clients));

for (const form of [register, repeat]) {
  form.elements.service.add(new Option('Seleccioná un servicio', ''));
  for (const name of services) form.elements.service.add(new Option(name, name));
}

function visit(form) {
  return {
    date: new Date().toISOString(),
    service: form.elements.service.value,
    returnVisit: Boolean(form.elements.returnVisit?.checked && !form.elements.returnVisit.disabled),
  };
}

function loadExample() {
  register.elements.name.value = 'Ana Demo';
  register.elements.plate.value = 'DEMO123';
  register.elements.phone.value = '0000 0001';
  register.elements.service.value = services[1];
  register.elements.consent.checked = true;
  byId('registro-estado').textContent = 'Ejemplo cargado. Guardá la primera visita.';
}

function refreshReturnCount(clients) {
  const count = clients.flatMap(client => client.visits).filter(entry => entry.returnVisit).length;
  byId('return-count').textContent = 'Retornos completados registrados: ' + count;
}

function showClient(client, status) {
  selectedPlate = client.plate;
  byId('ficha').hidden = false;
  byId('recordatorio').hidden = true;
  byId('whatsapp-recordatorio').removeAttribute('href');
  byId('cliente-nombre').textContent = client.name;
  byId('cliente-datos').textContent = [client.plate, client.phone, client.consent ? 'Permiso simulado' : 'Sin permiso de seguimiento'].filter(Boolean).join(' · ');
  const items = [...client.visits].reverse().map(entry => {
    const item = document.createElement('li');
    const date = new Date(entry.date).toLocaleDateString('es-NI');
    item.textContent = [date, entry.service, entry.returnVisit ? "Retorno de campaña" : ""].filter(Boolean).join(' · ');
    return item;
  });
  byId('historial').replaceChildren(...items);
  const latest = client.visits.at(-1);
  repeat.elements.service.value = latest.service;
  repeat.elements.returnVisit.checked = false;
  repeat.elements.returnVisit.disabled = !client.consent;
  byId('reminder').hidden = !client.consent;
  byId('busqueda-estado').textContent = status + ' ' + client.visits.length + (client.visits.length === 1 ? ' visita.' : ' visitas.');
}

byId('example').addEventListener('click', () => loadExample());

register.addEventListener('submit', event => {
  event.preventDefault();
  if (!signedIn()) return;
  const status = byId('registro-estado');
  const name = register.elements.name.value.trim();
  const plate = normalizePlate(register.elements.plate.value);
  const phone = normalizePhone(register.elements.phone.value);
  const entry = visit(register);
  if (!name || !plate || !entry.service) {
    status.textContent = 'Ingresá un nombre, una placa y un servicio.';
    return;
  }
  try {
    const clients = read();
    const known = clients.find(client => client.plate === plate);
    if (known) {
      status.textContent = 'Este cliente ya tiene una ficha. Podés registrar la compra en su historial.';
      showClient(known, 'Ficha existente.');
      return;
    }
    const client = { name, plate, phone, consent: register.elements.consent.checked, visits: [entry] };
    save([...clients, client]);
    register.reset();
    search.elements.query.value = plate;
    status.textContent = 'Primera visita guardada para ' + plate + '.';
    showClient(client, 'Cliente registrado.');
  } catch {
    status.textContent = 'El navegador no pudo guardar la visita.';
  }
});

search.addEventListener('submit', event => {
  event.preventDefault();
  if (!signedIn()) return;
  const query = search.elements.query.value.trim();
  const phone = /^[+\d\s()-]+$/.test(query) ? normalizePhone(query) : '';
  try {
    const client = read().find(item => item.plate === normalizePlate(query) || (phone && item.phone === phone));
    if (client) {
      showClient(client, 'Cliente encontrado.');
      return;
    }
    byId('busqueda-estado').textContent = 'No hay un cliente con esa placa o teléfono.';
  } catch {
    byId('busqueda-estado').textContent = 'El navegador no pudo abrir el historial.';
  }
  selectedPlate = '';
  byId('ficha').hidden = true;
});

repeat.addEventListener('submit', event => {
  event.preventDefault();
  if (!signedIn()) return;
  const status = byId('busqueda-estado');
  const entry = visit(repeat);
  if (!entry.service) {
    status.textContent = 'Seleccioná un servicio.';
    return;
  }
  try {
    const clients = read();
    const client = clients.find(item => item.plate === selectedPlate);
    if (!client) {
      status.textContent = 'Buscá el cliente otra vez para registrar la visita.';
      return;
    }
    entry.returnVisit &&= client.consent;
    client.visits.push(entry);
    save(clients);
    refreshReturnCount(clients);
    showClient(client, entry.returnVisit ? 'Retorno completado.' : 'Visita registrada.');
  } catch {
    status.textContent = 'El navegador no pudo guardar la recompra.';
  }
});

byId('reminder').addEventListener('click', () => {
  if (!signedIn()) return;
  const client = read().find(item => item.plate === selectedPlate);
  if (!client?.consent) return;
  const menuLink = new URL('./index.html?origen=retorno#servicios', location.href);
  const message = 'Hola, ' + client.name + '. Ya estamos atendiendo en Balmaceda. ' +
    'Podés ver el menú aquí: ' + menuLink.href + '\n\n' +
    'Si querés cotizar, respondé con el tipo de vehículo y el servicio que buscás.';
  const phone = client.phone || '';
  const recipient = !modernBusiness.demo && /^[1-9]\d{7}$/.test(phone) ? modernBusiness.countryCode + phone : '';
  byId('mensaje').value = message;
  byId('whatsapp-recordatorio').href = whatsappUrl('[DEMO] ' + message, recipient);
  byId('whatsapp-label').textContent = recipient ? 'Abrir WhatsApp' : 'Elegir contacto en WhatsApp';
  byId('recordatorio').hidden = false;
});

showAccess();
refreshReturnCount(read());
