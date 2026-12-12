(() => {
  const service = document.querySelector('#service');
  const requested = new URLSearchParams(location.search).get('service');
  const examples = ['Sourcewall','Diani Elite Taxi','MedMarket Pharmacy','Siema Majani & Associates','Batteriq','BB Bread','Smart Solutions Realtors','Israel Universal Church','GridX Africa','Kish Kids Baby Shop','Born2Fro','Frostwood CRM'];
  const example = new URLSearchParams(location.search).get('example');
  const source = examples.includes(example) ? example : null;
  const packages = ['logo-design','company-profile-design','business-launch'];
  function measure(event, fields = {}) {
    const details = {page_path: location.pathname, ...fields};
    if (typeof window.gtag === 'function') window.gtag('event', event, details);
    else (window.dataLayer ||= []).push({event, ...details});
    document.dispatchEvent(new CustomEvent('xt:conversion-intent', {detail:{event, ...details}}));
  }
  if (service && packages.includes(requested)) {
    const choice = service.querySelector('option[value="' + requested + '"]');
    if (choice) choice.defaultSelected = choice.selected = true;
    const note = service.form.elements.message;
    if (source && note && !note.value) note.value = 'Design reference: ' + source + '. ';
  }
  if (service) {
    document.addEventListener('xt:lead-saved', event => {
      if (event.detail?.form_id !== 'contact-form' || !packages.includes(service.value)) return;
      measure('brand_enquiry_saved', {package:service.value, example:service.value===requested ? source : null});
    });
  }
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    if (!anchor || !anchor.closest('.xt-design')) return;
    const dest = new URL(anchor.href);
    const method = dest.hostname === 'wa.me' ? 'whatsapp' : dest.pathname === '/contact' ? 'form' : null;
    if (!method) return;
    measure('brand_enquiry_click', {
      method, package:anchor.dataset.brandAction || location.pathname.slice(1),
      example:anchor.dataset.example || null
    });
  });
  const quiz = document.querySelector('#brand-quiz');
  if (quiz) {
    const result = quiz.querySelector('.brand-result');
    const options = {
      launch:['Start with the launch package','Get your identity, company profile and starter website together for KES 38,000. Marketing is separate.','#business-launch','See the package'],
      identity:['Start with your brand identity','Set the logo, colours and type before commissioning new materials. The logo and guidelines package costs KES 10,000.','/logo-design','Explore logo design'],
      profile:['Put your work in a company profile','Use your existing identity to introduce your services and project examples. Company profile design costs KES 8,000.','/company-profile-design','Explore company profiles'],
      website:['Plan your website','Use the content and styles you already have to choose the pages, contact options and features your customers need.','/pricing#packages','Compare website packages'],
      marketing:['Bring customers to your website','Start with a channel your buyers already use. Plan a social campaign or review how customers find you in search.','/services#social-media-management','Explore marketing services'],
      review:['Review your customer journey','Check whether your ads, website and profile tell the same story. Try an enquiry on your phone and look for points where customers get stuck.','/contact','Request a review']
    };
    quiz.addEventListener('change', () => { result.hidden = true; });
    quiz.addEventListener('submit', event => {
      event.preventDefault();
      const missing = ['identity','profile','website','marketing'].filter(name => !quiz.elements[name].checked);
      const key = missing.includes('identity') && missing.includes('profile') && missing.includes('website') ? 'launch' : missing[0] || 'review';
      const [heading, explanation, href, label] = options[key];
      result.querySelector('h3').textContent = heading;
      result.querySelector('p').textContent = explanation;
      const next = result.querySelector('[data-next-step]');
      next.href = href;
      next.textContent = label + ' →';
      const chat = result.querySelector('[data-brand-action]');
      chat.dataset.brandAction = key;
      chat.href = 'https://wa.me/254722753819?text=' + encodeURIComponent('Hi Xclusive Tech, I took the brand quiz. Can we discuss this recommendation? ' + heading);
      result.hidden = false;
      result.focus();
      measure('brand_quiz_complete', {recommendation:key});
    });
  }
  const gallery = document.querySelector('.dw-gallery');
  if (!gallery) return;
  const groups = gallery.querySelectorAll('[data-group]');
  const filters = gallery.querySelectorAll('[data-filter]');
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      for (const option of filters) option.setAttribute('aria-pressed', String(option === filter));
      for (const group of groups) {
        group.hidden = filter.dataset.filter !== 'all' && filter.dataset.filter !== group.dataset.group;
      }
    });
  }
  const dialog = gallery.querySelector('dialog');
  const photo = dialog.querySelector('img');
  const chatLink = dialog.querySelector('.dw-example-link');
  const quoteLink = document.createElement('a');
  quoteLink.className = 'dw-example-link';
  quoteLink.textContent = 'Use this example in my enquiry';
  dialog.append(quoteLink);
  let images, current;
  function show(index) {
    current = (index + images.length) % images.length;
    const source = images[current];
    photo.src = source.src;
    photo.alt = source.alt;
    photo.className = source.className;
    dialog.querySelector('footer span').textContent = (current + 1) + ' / ' + images.length;
  }
  for (const button of gallery.querySelectorAll('.dw-project')) {
    button.addEventListener('click', () => {
      images = button.querySelectorAll('img');
      const project = button.querySelector('.dw-name').textContent;
      dialog.querySelector('strong').textContent = project;
      const service = button.closest('.dw-profiles')
        ? 'company profile design (KES 8,000)'
        : 'logo design and brand guidelines (KES 10,000)';
      const message = `Hi Xclusive Tech, I liked the ${project} example. Can we discuss ${service} for my business?`;
      const product = button.closest('.dw-profiles') ? 'company-profile-design' : 'logo-design';
      for (const link of [chatLink,quoteLink]) {
        link.dataset.brandAction = product;
        link.dataset.example = project;
      }
      quoteLink.href = '/contact?' + new URLSearchParams({service:product, example:project}) + '#contact-form';
      measure('brand_preview_open', {package:product,example:project});
      chatLink.href = 'https://wa.me/254722753819?text=' + encodeURIComponent(message);
      dialog.querySelector('footer').hidden = images.length === 1;
      show(0);
      dialog.showModal();
    });
  }
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.querySelector('[data-prev]').onclick = () => show(current - 1);
  dialog.querySelector('[data-next]').onclick = () => show(current + 1);
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
})();
