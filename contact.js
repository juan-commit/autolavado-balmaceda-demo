// Completar con datos verificados del negocio antes de compartir una demo.
const modernBusiness = {
  name: 'Autolavado Balmaceda',
  countryCode: '505',
  localPhoneLength: 8,
  address: 'Semáforos del Mayoreo, 7 cuadras abajo, Managua, Nicaragua',
  phone: '+50588944030',
  facebook: 'https://www.facebook.com/1537791373147387/',
  directory: 'https://www.autoyas.com/NI/Managua/1537791373147387/Autolavado-Balmaceda',
  whatsapp: '50578842278',
  demo: true,
  directions: 'https://www.google.com/maps/dir/?api=1&destination=12.1172%2C-86.240791',
  mapEmbed: 'https://maps.google.com/maps?q=12.1172%2C-86.240791&z=15&output=embed',
};

document.querySelectorAll('[data-contact]').forEach(link => {
  const field = link.dataset.contact;
  const value = modernBusiness[field];
  if (!value) return;
  link.href = field === 'phone' ? 'tel:' + value : value;
  link.hidden = false;
});

const businessAddress = document.getElementById('business-address');
if (businessAddress && modernBusiness.address) {
  businessAddress.textContent = modernBusiness.address;
}

const businessMap = document.getElementById('business-map');
if (businessMap && modernBusiness.mapEmbed) {
  businessMap.src = modernBusiness.mapEmbed;
  businessMap.hidden = false;
}

function whatsappUrl(message, recipient = '') {
  return 'https://wa.me/' + recipient + '?text=' + encodeURIComponent(message);
}
