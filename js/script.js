/* UPES website concept interactions. Front-end only; no personal data is transmitted. */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Give text-led cards a relevant local illustration so they never read as unfinished blank panels.
  const artTypes = ['art-learning','art-research','art-careers','art-global','art-community','art-campus'];
  $$('.info-card').forEach((card, index) => card.classList.add(artTypes[index % artTypes.length]));
  $$('.metric-card').forEach((card, index) => card.classList.add(artTypes[(index + 2) % artTypes.length]));
  $$('.research-card').forEach(card => card.classList.add('art-research'));
  $$('.event-card').forEach((card, index) => card.classList.add(artTypes[(index + 4) % artTypes.length]));

  // Resilient image fallback: if an external image host is unavailable, show a bundled campus image instead of a broken image icon.
  $$('img').forEach((img, index) => {
    img.addEventListener('error', () => {
      if (img.classList.contains('alumni-real-photo')) {
        img.closest('.alumni-photo-wrap')?.classList.add('image-unavailable');
        return;
      }
      if (img.dataset.fallbackUsed === 'true') return;
      img.dataset.fallbackUsed = 'true';
      const localFallbacks = ['images/u1.jpg', 'images/u2.jpg', 'images/u3.webp', 'images/u4.webp'];
      const preferredFallback = img.dataset.fallback;
      img.src = new URL(preferredFallback || localFallbacks[index % localFallbacks.length], document.baseURI).href;
      img.classList.add('image-fallback');
    });
  });

  // Footer year
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Reveal content as it enters the viewport
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  // Mobile navigation closes after a destination is selected
  $$('#navMenu .nav-link, #navMenu .btn').forEach(link => link.addEventListener('click', () => {
    const menu = $('#navMenu');
    if (menu?.classList.contains('show') && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }));

  // Search and filter academic areas
  const schoolSearch = $('#schoolSearch');
  const schoolItems = $$('.school-item');
  const schoolCount = $('#schoolCount');
  let schoolFilter = 'all';
  function filterSchools() {
    const query = (schoolSearch?.value || '').trim().toLowerCase();
    let shown = 0;
    schoolItems.forEach(item => {
      const matchesCategory = schoolFilter === 'all' || item.dataset.category === schoolFilter;
      const matchesText = item.textContent.toLowerCase().includes(query);
      const visible = matchesCategory && matchesText;
      item.classList.toggle('is-hidden', !visible);
      if (visible) shown++;
    });
    if (schoolCount) schoolCount.textContent = `Showing ${shown} of ${schoolItems.length} academic areas`;
  }
  schoolSearch?.addEventListener('input', filterSchools);
  $$('[data-school-filter]').forEach(button => button.addEventListener('click', () => {
    schoolFilter = button.dataset.schoolFilter;
    $$('[data-school-filter]').forEach(item => item.classList.toggle('active', item === button));
    filterSchools();
  }));

  // Filter campus architecture cards
  $$('[data-campus-filter]').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.campusFilter;
    $$('[data-campus-filter]').forEach(item => item.classList.toggle('active', item === button));
    $$('.campus-item').forEach(item => item.classList.toggle('is-hidden', filter !== 'all' && item.dataset.campusCategory !== filter));
  }));

  // Image viewer for gallery and architecture images
  const viewer = $('#imageViewer');
  const viewerImage = $('#viewerImage');
  const viewerCaption = $('#viewerCaption');
  const lightboxImages = $$('[data-lightbox], .architecture-card img');
  let activeImage = 0;
  let lastFocused = null;
  function showImage(index) {
    if (!lightboxImages.length || !viewer) return;
    activeImage = (index + lightboxImages.length) % lightboxImages.length;
    const image = lightboxImages[activeImage];
    viewerImage.src = image.currentSrc || image.src;
    viewerImage.alt = image.alt || 'Campus photograph';
    viewerCaption.textContent = image.alt || '';
  }
  function openViewer(index) {
    lastFocused = document.activeElement;
    showImage(index);
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('.viewer-close', viewer)?.focus();
  }
  function closeViewer() {
    if (!viewer) return;
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocused?.focus?.();
  }
  lightboxImages.forEach((image, index) => {
    image.style.cursor = 'zoom-in';
    image.addEventListener('click', () => openViewer(index));
  });
  $('.viewer-close', viewer)?.addEventListener('click', closeViewer);
  $('.viewer-prev', viewer)?.addEventListener('click', () => showImage(activeImage - 1));
  $('.viewer-next', viewer)?.addEventListener('click', () => showImage(activeImage + 1));
  viewer?.addEventListener('click', event => { if (event.target === viewer) closeViewer(); });
  document.addEventListener('keydown', event => {
    if (!viewer?.classList.contains('open')) return;
    if (event.key === 'Escape') closeViewer();
    if (event.key === 'ArrowLeft') showImage(activeImage - 1);
    if (event.key === 'ArrowRight') showImage(activeImage + 1);
  });

  // Interest explorer tabs
  const experiences = {
    innovate: { icon: 'fa-microchip', label: 'FOR THE CURIOUS MIND', title: 'Build what comes next.', text: 'Explore technology-led learning, research, labs, projects and interdisciplinary ideas.', link: '#schools', linkText: 'Explore academic schools' },
    create: { icon: 'fa-palette', label: 'FOR THE CREATIVE THINKER', title: 'Turn imagination into impact.', text: 'Discover design, cultural expression, student events and spaces to experiment with ideas.', link: '#culture', linkText: 'Explore culture and creativity' },
    compete: { icon: 'fa-trophy', label: 'FOR THE TEAM PLAYER', title: 'Find your game. Find your people.', text: 'Explore sports, fitness, teamwork and the energy of campus competitions.', link: '#sports', linkText: 'Explore sports and wellness' },
    connect: { icon: 'fa-people-group', label: 'FOR THE COMMUNITY BUILDER', title: 'Make connections that move you.', text: 'Discover student communities, campus events, leadership and shared experiences.', link: '#events', linkText: 'Explore events and experiences' }
  };
  const tabs = $$('.lab-tab');
  const panel = $('#labPanel');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    const item = experiences[tab.dataset.lab];
    if (!item || !panel) return;
    tabs.forEach(button => {
      const selected = button === tab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    panel.innerHTML = `<div class="lab-panel-icon"><i class="fa-solid ${item.icon}"></i></div><div><span class="lab-label">${item.label}</span><h4>${item.title}</h4><p>${item.text}</p><a href="${item.link}">${item.linkText} <i class="fa-solid fa-arrow-right"></i></a></div>`;
  }));

  // Scroll progress and back-to-top control
  const progress = $('#scrollProgress');
  let ticking = false;
  function updateScrollUI() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.width = `${Math.min(100, ratio * 100)}%`;
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(updateScrollUI); ticking = true; }
  }, { passive: true });
  updateScrollUI();

  // Admissions enquiry form: prepare an email draft; never pretend data was submitted.
  const form = $('#enquiryForm');
  const message = $('#formMessage');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = new FormData(form);
    const subject = encodeURIComponent('UPES admission enquiry');
    const body = encodeURIComponent(
      `Name: ${data.get('fullName')}\nEmail: ${data.get('email')}\nMobile: ${data.get('phone')}\nArea of interest: ${data.get('interest')}\nConsent: Yes`
    );
    window.location.href = `mailto:enrollments@upes.ac.in?subject=${subject}&body=${body}`;
    if (message) message.innerHTML = '<div class="alert alert-success mb-0">Your enquiry email has been prepared. Check your email application and press Send to contact UPES. If it does not open, call 1800 102 8737.</div>';
  });

  // Academic school shortlist and side-by-side comparison (maximum three).
  const selectedSchools = [];
  const compareTray = $('#compareTray');
  const compareNames = $('#compareNames');
  const compareHint = $('#compareHint');
  function renderCompare() {
    $$('.school-item').forEach(card => {
      const button = $('.shortlist-btn', card);
      const selected = selectedSchools.some(item => item.name === $('h3', card)?.textContent.trim());
      button?.classList.toggle('selected', selected);
      button?.setAttribute('aria-pressed', String(selected));
      if (button) button.innerHTML = selected ? '<i class="fa-solid fa-check"></i> Added' : '<i class="fa-regular fa-square-plus"></i> Compare';
    });
    if (compareNames) compareNames.textContent = selectedSchools.length ? selectedSchools.map(item => item.name).join('  ·  ') : 'No schools selected';
    if (compareHint) compareHint.textContent = `${selectedSchools.length}/3 selected`;
    compareTray?.classList.toggle('visible', selectedSchools.length > 0);
  }
  $$('.school-item .shortlist-btn').forEach(button => button.addEventListener('click', () => {
    const card = button.closest('.school-item');
    const name = $('h3', card)?.textContent.trim();
    const existing = selectedSchools.findIndex(item => item.name === name);
    if (existing >= 0) selectedSchools.splice(existing, 1);
    else if (selectedSchools.length < 3) selectedSchools.push({ name, category: card.dataset.category, description: $('p', card)?.textContent.trim() || '' });
    else { if (compareHint) compareHint.textContent = 'Remove one school before adding another'; return; }
    renderCompare();
  }));
  $('#clearCompare')?.addEventListener('click', () => { selectedSchools.length = 0; renderCompare(); });
  compareTray?.addEventListener('click', event => {
    if (event.target.closest('#clearCompare') || !selectedSchools.length) return;
    let dialog = $('#compareDialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'compareDialog';
      dialog.className = 'compare-dialog';
      document.body.append(dialog);
    }
    dialog.innerHTML = `<div class="compare-dialog-head"><div><span class="eyebrow">YOUR SHORTLIST</span><h3>Compare academic areas</h3></div><button type="button" class="dialog-close" aria-label="Close">×</button></div><div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>What to compare</th>${selectedSchools.map(item => `<th>${item.name}</th>`).join('')}</tr></thead><tbody><tr><th>Focus area</th>${selectedSchools.map(item => `<td>${item.category[0].toUpperCase()+item.category.slice(1)}</td>`).join('')}</tr><tr><th>Overview</th>${selectedSchools.map(item => `<td>${item.description}</td>`).join('')}</tr><tr><th>Next step</th>${selectedSchools.map(() => '<td><a href="https://www.upes.ac.in/" target="_blank" rel="noopener">Check official programmes ↗</a></td>').join('')}</tr></tbody></table></div><p class="compare-disclaimer">This is a broad subject-area comparison, not a comparison of specific degrees, fees or eligibility. Confirm programme details on the official UPES website.</p>`;
    dialog.showModal();
    $('.dialog-close', dialog)?.addEventListener('click', () => dialog.close(), { once: true });
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); }, { once: true });
  });

  // Filter the event showcase by type.
  $$('[data-event-filter]').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.eventFilter;
    $$('[data-event-filter]').forEach(item => item.classList.toggle('active', item === button));
    $$('.event-item').forEach(item => item.classList.toggle('is-hidden', filter !== 'all' && item.dataset.eventType !== filter));
  }));


  // Global smart search: searchable pages and visible content cards, with keyboard shortcuts.
  const searchLayer = $('#siteSearch');
  const searchInput = $('#siteSearchInput');
  const searchResults = $('#siteSearchResults');
  let searchReturnFocus = null;
  const searchPages = [
    ['Home','index.html','University overview and discovery'],
    ['About UPES','about.html','University story, community and leadership'],
    ['Academics','academics.html','Schools, subjects and academic areas'],
    ['Campus','campus.html','Facilities, architecture and student spaces'],
    ['Sports','sports.html','Sports, teams and recreation'],
    ['Culture','culture.html','Clubs, cultural activities and student life'],
    ['Events','events.html','Festivals, talks and university events'],
    ['Placements','placements.html','Graduate outcomes, recruiters and alumni stories'],
    ['Campus Map','map.html','Bidholi and Kandoli campus directions'],
    ['Leadership','leadership.html','University leadership and governance'],
    ['Admissions','admissions.html','Admissions, enquiry and frequently asked questions']
  ];
  function openSiteSearch() {
    if (!searchLayer) return;
    searchReturnFocus = document.activeElement;
    searchLayer.classList.add('is-open');
    searchLayer.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
    searchInput?.focus();
    renderSiteSearch('');
  }
  function closeSiteSearch() {
    if (!searchLayer) return;
    searchLayer.classList.remove('is-open');
    searchLayer.setAttribute('aria-hidden','true');
    document.body.style.overflow='';
    searchReturnFocus?.focus?.();
  }
  function renderSiteSearch(query) {
    if (!searchResults) return;
    const q=query.trim().toLowerCase();
    const matches=searchPages.filter(([title,url,desc]) => `${title} ${desc}`.toLowerCase().includes(q));
    const cards=$$('.school-item,.event-item,.alumni-feature,.journey-card,.faq-item,.info-card,.architecture-card');
    const contentMatches=cards.map(card => {
      const text=card.textContent.replace(/\s+/g,' ').trim();
      const haystack=text.toLowerCase();
      if (!q || !haystack.includes(q)) return null;
      const anchor=card.querySelector('a[href]');
      const href=anchor?.getAttribute('href') || (card.closest('.event-item') ? 'events.html' : card.closest('.school-item') ? 'academics.html' : card.closest('.alumni-feature') ? 'placements.html' : 'index.html');
      return {title:text.slice(0,72),href,desc:text.slice(72,155)||'Explore this section'};
    }).filter(Boolean).slice(0,6);
    const pageMarkup=matches.slice(0,6).map(([title,url,desc])=>`<a class="site-search-result" href="${url}"><span class="site-search-result-icon"><i class="fa-solid fa-arrow-up-right-from-square"></i></span><span><strong>${title}</strong><small>${desc}</small></span><i class="fa-solid fa-arrow-right"></i></a>`).join('');
    const cardMarkup=contentMatches.map(item=>`<a class="site-search-result" href="${item.href}"><span class="site-search-result-icon"><i class="fa-solid fa-magnifying-glass"></i></span><span><strong>${item.title}</strong><small>${item.desc}</small></span><i class="fa-solid fa-arrow-right"></i></a>`).join('');
    searchResults.innerHTML=(pageMarkup+cardMarkup)||`<div class="search-empty"><i class="fa-regular fa-face-frown"></i><strong>No results found</strong><span>Try a broader term such as campus, events or academics.</span></div>`;
  }
  $$('[data-open-site-search]').forEach(button=>button.addEventListener('click',openSiteSearch));
  $$('[data-close-site-search]').forEach(button=>button.addEventListener('click',closeSiteSearch));
  searchLayer?.addEventListener('click',event=>{if(event.target===searchLayer)closeSiteSearch();});
  searchInput?.addEventListener('input',()=>renderSiteSearch(searchInput.value));
  document.addEventListener('keydown',event=>{
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openSiteSearch();}
    if(event.key==='Escape'&&searchLayer?.classList.contains('is-open'))closeSiteSearch();
  });


  // Culture gallery filters.
  const cultureCards = $$('.culture-photo');
  const cultureFilters = $$('[data-culture-filter]');
  cultureFilters.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.cultureFilter;
    cultureFilters.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    cultureCards.forEach(card => {
      const show = filter === 'all' || card.dataset.cultureType === filter;
      card.classList.toggle('is-hidden', !show);
    });
  }));


  // Placement explorer: filters, sorting, saved stories and accessible profile drawer.
  const alumniGrid = $('#alumniGrid');
  const alumniCards = alumniGrid ? $$('.alumni-feature', alumniGrid) : [];
  const placementFilters = $$('[data-placement-filter]');
  const placementSort = $('#placementSort');
  const placementSearch = $('#placementSearch');
  const placementCount = $('#placementResultCount');
  const placementEmpty = $('#placementEmpty');
  const shortlistButton = $('#showShortlist');
  const shortlistCount = $('#shortlistCount');
  const profileModal = $('#placementProfileModal');
  const profileContent = $('#placementProfileContent');
  const savedStories = new Set();
  let placementCategory = 'all';
  let shortlistOnly = false;
  const alumniProfiles = {
    siddhi: {
      name:'Siddhivinayak Dubey', image:'https://upeswebsitecdn-prod-hphqfhc0b8h2ffhf.a02.azurefd.net/drupal-data/2024-07/Big%20Blog%20Image_9.webp',
      label:'B.Tech CSE · Graphics & Gaming · 2018–2022',
      company:'Microsoft · ₹50 LPA offer reported in 2022',
      story:'Siddhivinayak described how practical learning helped him explain technical concepts during interviews. He also served as President of Lazarus Performing Arts, and said leading a creative team helped him grow as a team player.',
      quote:'His placement story connects technical preparation with leadership beyond the classroom.',
      url:'https://www.upes.ac.in/blog/academic-excellence/student-placed-in-microsoft-at-50-lpa-shares-how-he-aced-his-job-interview'
    },
    muskan: {
      name:'Muskan Handa', image:'https://upeswebsitecdn-prod-hphqfhc0b8h2ffhf.a02.azurefd.net/drupal-data/2024-06/BigBlogImag.jpeg',
      label:'B.Tech (Hons.) CSE · Big Data',
      company:'Microsoft · ₹50 LPA offer reported in 2022',
      story:'Muskan was selected for a full-time Software Development Engineer role. Her story focuses on self-discipline, building one skill at a time and learning to measure progress against her own goals.',
      quote:'Her advice centres on consistency, discipline and steady skill development.',
      url:'https://www.upes.ac.in/blog/placements/upes-girl-specializing-in-big-data-secures-inr-48-lpa-package-from-microsoft'
    },
    medha: {
      name:'Medha Mathur', image:'https://upeswebsitecdn-prod-hphqfhc0b8h2ffhf.a02.azurefd.net/drupal-data/2025-01/Medha%20Mathur_0.webp',
      label:'Business Analytics',
      company:'Bain & Company · Official UPES placement story',
      story:'Medha’s profile describes a career transition from dental surgery into Business Analytics, followed by a role at Bain & Company.',
      quote:'A career path can change direction when new interests and skills meet opportunity.',
      url:'https://www.upes.ac.in/placements'
    },
    abhishek: {
      name:'Abhishek Chamoli', image:'https://upeswebsitecdn-prod-hphqfhc0b8h2ffhf.a02.azurefd.net/drupal-data/2025-01/Abhishek%20Chamoli_1.webp',
      label:'B.Tech · School of Computer Science',
      company:'Multiple offers · Official UPES placement story',
      story:'UPES highlights Abhishek for securing multiple offers as a B.Tech student from the School of Computer Science.',
      quote:'The official profile highlights multiple opportunities during the placement process.',
      url:'https://www.upes.ac.in/placements'
    },
    bhumika: {
      name:'Bhumika Joshi', image:'https://upeswebsitecdn-prod-hphqfhc0b8h2ffhf.a02.azurefd.net/drupal-data/2025-01/Bhumika_2.webp',
      label:'School of Business',
      company:'Bain & Company · Official UPES placement story',
      story:'UPES describes Bhumika’s journey from classroom learning to a role at Bain & Company, highlighting education and mentorship.',
      quote:'Her story focuses on the value of learning and mentorship during career development.',
      url:'https://www.upes.ac.in/placements'
    }
  };
  function renderPlacementCards() {
    const ordered = [...alumniCards];
    const sort = placementSort?.value || 'featured';
    if (sort === 'name') ordered.sort((a,b)=>a.dataset.name.localeCompare(b.dataset.name));
    if (sort === 'company') ordered.sort((a,b)=>a.dataset.company.localeCompare(b.dataset.company));
    ordered.forEach(card=>alumniGrid?.appendChild(card));
    let shown=0;
    alumniCards.forEach(card=>{
      const categoryMatch=placementCategory==='all'||card.dataset.placementCategory===placementCategory;
      const saveMatch=!shortlistOnly||savedStories.has(card.querySelector('[data-save]')?.dataset.save);
      const query=(placementSearch?.value||'').trim().toLowerCase();
      const searchMatch=!query||`${card.dataset.name} ${card.dataset.company} ${card.textContent}`.toLowerCase().includes(query);
      const visible=categoryMatch&&saveMatch&&searchMatch;
      card.hidden=!visible;
      if(visible) shown++;
    });
    if(placementCount) placementCount.textContent=`${shown} graduate ${shown===1?'story':'stories'}`;
    if(placementEmpty) placementEmpty.hidden=shown!==0;
  }
  placementFilters.forEach(button=>button.addEventListener('click',()=>{
    placementCategory=button.dataset.placementFilter;
    shortlistOnly=false;
    shortlistButton?.classList.remove('is-active');
    placementFilters.forEach(item=>{
      const active=item===button;
      item.classList.toggle('active',active);
      item.setAttribute('aria-pressed',String(active));
    });
    renderPlacementCards();
  }));
  placementSort?.addEventListener('change',renderPlacementCards);
  placementSearch?.addEventListener('input',renderPlacementCards);
  $$('.alumni-save').forEach(button=>button.addEventListener('click',()=>{
    const id=button.dataset.save;
    if(savedStories.has(id)) savedStories.delete(id); else savedStories.add(id);
    button.classList.toggle('is-saved',savedStories.has(id));
    button.innerHTML=savedStories.has(id)?'<i class="fa-solid fa-bookmark"></i>':'<i class="fa-regular fa-bookmark"></i>';
    button.setAttribute('aria-pressed',String(savedStories.has(id)));
    if(shortlistCount) shortlistCount.textContent=String(savedStories.size);
    renderPlacementCards();
  }));
  shortlistButton?.addEventListener('click',()=>{
    shortlistOnly=!shortlistOnly;
    shortlistButton.classList.toggle('is-active',shortlistOnly);
    shortlistButton.innerHTML=shortlistOnly?'<i class="fa-solid fa-bookmark"></i> Showing shortlist <b id="shortlistCount">'+savedStories.size+'</b>':'<i class="fa-regular fa-bookmark"></i> My shortlist <b id="shortlistCount">'+savedStories.size+'</b>';
    if(shortlistOnly) {
      placementCategory='all';
      placementFilters.forEach(item=>{
        const active=item.dataset.placementFilter==='all';
        item.classList.toggle('active',active);
        item.setAttribute('aria-pressed',String(active));
      });
    }
    renderPlacementCards();
  });
  function closePlacementProfile(){
    profileModal?.classList.remove('is-open');
    profileModal?.setAttribute('aria-hidden','true');
    document.body.style.overflow='';
  }
  $$('[data-profile]').forEach(button=>button.addEventListener('click',()=>{
    const profile=alumniProfiles[button.dataset.profile];
    if(!profile||!profileContent||!profileModal) return;
    profileContent.innerHTML=`<img src="${profile.image}" alt="${profile.name}" loading="lazy"><span class="eyebrow">GRADUATE JOURNEY</span><h2 id="placementProfileName">${profile.name}</h2><p>${profile.label}</p><div class="profile-highlight">${profile.company}</div><p>${profile.story}</p><p class="profile-quote">${profile.quote}</p><a href="${profile.url}" target="_blank" rel="noopener">Read the original UPES story <i class="fa-solid fa-arrow-up-right-from-square"></i></a>`;
    profileModal.classList.add('is-open');
    profileModal.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
  }));
  $('.placement-profile-close')?.addEventListener('click',closePlacementProfile);
  profileModal?.addEventListener('click',event=>{if(event.target===profileModal)closePlacementProfile();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closePlacementProfile();});
  if(alumniCards.length) renderPlacementCards();



  // Interactive career preparation stepper.
  const careerSteps = [
    {title:'Discover your direction',text:'Explore career interests, pathways and the skills valued across different industries. Start with a realistic view of the roles you want to pursue.',tags:['Career guidance','Self-assessment','Goal setting']},
    {title:'Build your toolkit',text:'Strengthen your profile through domain knowledge, communication, aptitude, resume development and personal branding.',tags:['Technical skills','Resume building','Communication']},
    {title:'Practise with purpose',text:'Prepare for selection processes through mock interviews, aptitude practice, employability workshops and feedback.',tags:['Mock interviews','Aptitude practice','Interview feedback']},
    {title:'Meet the industry',text:'Connect learning with professional environments through internships, industry mentoring, tech talks and recruiter interactions.',tags:['Internships','Industry mentoring','Recruiter connects']}
  ];
  const stepButtons=$$('.placement-step');
  function activateCareerStep(index){
    const step=careerSteps[index];
    if(!step)return;
    stepButtons.forEach((button,i)=>{
      const active=i===index;
      button.classList.toggle('active',active);
      button.setAttribute('aria-selected',String(active));
      button.tabIndex=active?0:-1;
    });
    const number=$('#placementStepNumber'),title=$('#placementStepTitle'),body=$('#placementStepText'),tags=$('#placementStepTags');
    if(number)number.textContent=`STAGE 0${index+1}`;
    if(title)title.textContent=step.title;
    if(body)body.textContent=step.text;
    if(tags)tags.innerHTML=step.tags.map(tag=>`<span>${tag}</span>`).join('');
  }
  stepButtons.forEach((button,index)=>{
    button.addEventListener('click',()=>activateCareerStep(index));
    button.addEventListener('keydown',event=>{
      if(event.key==='ArrowDown'||event.key==='ArrowRight'){event.preventDefault();const next=(index+1)%stepButtons.length;stepButtons[next].focus();activateCareerStep(next);}
      if(event.key==='ArrowUp'||event.key==='ArrowLeft'){event.preventDefault();const prev=(index-1+stepButtons.length)%stepButtons.length;stepButtons[prev].focus();activateCareerStep(prev);}
    });
  });



  // Pinterest-style campus inspiration board: filters, save pins, quick preview and shuffle.
  const pinGrid=$('#pinboardGrid');
  const pinCards=pinGrid?$$('.pin-card',pinGrid):[];
  const pinFilters=$$('[data-pin-filter]');
  const pinCount=$('#pinboardCount');
  const pinModal=$('#pinboardModal');
  let activePinFilter='all';
  function applyPinFilter(){
    let visible=0;
    pinCards.forEach(card=>{
      const show=activePinFilter==='all'||card.dataset.pinCategory===activePinFilter;
      card.classList.toggle('is-filtered',!show);
      if(show)visible++;
    });
    if(pinCount)pinCount.textContent=`${visible} ${visible===1?'moment':'moments'} to explore`;
  }
  pinFilters.forEach(button=>button.addEventListener('click',()=>{
    activePinFilter=button.dataset.pinFilter;
    pinFilters.forEach(item=>{
      const active=item===button;
      item.classList.toggle('active',active);
      item.setAttribute('aria-pressed',String(active));
    });
    applyPinFilter();
  }));
  function closePinModal(){
    pinModal?.classList.remove('is-open');
    pinModal?.setAttribute('aria-hidden','true');
    document.body.style.overflow='';
  }
  $$('.pin-open').forEach(button=>button.addEventListener('click',()=>{
    const card=button.closest('.pin-card');
    if(!card||!pinModal)return;
    const image=card.querySelector('img');
    const modalImage=$('#pinModalImage');
    if(modalImage){modalImage.src=image?.currentSrc||image?.src||'';modalImage.alt=image?.alt||card.dataset.title||'';}
    const title=$('#pinModalTitle'),description=$('#pinModalDescription'),link=$('#pinModalLink');
    if(title)title.textContent=card.dataset.title||'Explore UPES';
    if(description)description.textContent=card.dataset.description||'Discover more about life at UPES.';
    if(link)link.href=card.dataset.link||'campus.html';
    pinModal.classList.add('is-open');
    pinModal.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
  }));
  $('.pin-modal-close')?.addEventListener('click',closePinModal);
  pinModal?.addEventListener('click',event=>{if(event.target===pinModal)closePinModal();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closePinModal();});
  $('#pinboardShuffle')?.addEventListener('click',()=>{
    if(!pinGrid)return;
    const visible=pinCards.filter(card=>!card.classList.contains('is-filtered'));
    for(let i=visible.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [visible[i],visible[j]]=[visible[j],visible[i]];
    }
    visible.forEach(card=>pinGrid.appendChild(card));
    visible.forEach((card,index)=>{
      card.animate([{opacity:.45,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,delay:index*25,easing:'ease-out'});
    });
  });
  if(pinCards.length)applyPinFilter();


  // Smooth in-page navigation, respecting reduced-motion settings
  $$('a[href^="#"]').forEach(anchor => anchor.addEventListener('click', event => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    const target = $(href);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }));
});

/* Programme finder: live keyword search + study-level filters */
(function(){
 const grid=document.getElementById('courseExplorerGrid');
 if(!grid)return;
 const cards=[...grid.querySelectorAll('.course-explorer-card')];
 const search=document.getElementById('courseExplorerSearch');
 const buttons=[...document.querySelectorAll('[data-course-level]')];
 const empty=document.getElementById('courseExplorerEmpty');
 let level='all';
 function update(){
  const q=(search?.value||'').trim().toLowerCase();let count=0;
  cards.forEach(card=>{const terms=((card.dataset.courseTerms||'')+' '+card.textContent).toLowerCase();const levels=(card.dataset.courseLevels||'').split(/\\s+/);const visible=terms.includes(q)&&(level==='all'||levels.includes(level));card.hidden=!visible;if(visible)count++;});
  if(empty)empty.hidden=count!==0;
 }
 search?.addEventListener('input',update);
 buttons.forEach(btn=>btn.addEventListener('click',()=>{level=btn.dataset.courseLevel;buttons.forEach(b=>{const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});update();}));
 update();
})();


/* University experience slideshow: autoplay, manual controls, keyboard-safe buttons */
document.addEventListener('DOMContentLoaded',function(){
 const root=document.querySelector('[data-showcase-slider]'); if(!root)return;
 const slides=[...root.querySelectorAll('.showcase-slide')],dots=[...root.querySelectorAll('.showcase-dots button')];
 const prev=root.querySelector('[data-showcase-prev]'),next=root.querySelector('[data-showcase-next]');
 if(!slides.length)return; let index=0,timer=null; const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function show(n){index=(n+slides.length)%slides.length;slides.forEach((s,i)=>{s.classList.toggle('active',i===index);s.setAttribute('aria-hidden',i===index?'false':'true')});dots.forEach((d,i)=>{d.classList.toggle('active',i===index);d.setAttribute('aria-pressed',i===index?'true':'false')})}
 function stop(){if(timer)clearInterval(timer);timer=null} function start(){stop();if(!reduced&&!document.hidden)timer=setInterval(()=>show(index+1),6000)}
 prev?.addEventListener('click',()=>{show(index-1);start()});next?.addEventListener('click',()=>{show(index+1);start()});dots.forEach((d,i)=>d.addEventListener('click',()=>{show(i);start()}));
 root.addEventListener('mouseenter',stop);root.addEventListener('mouseleave',start);root.addEventListener('focusin',stop);root.addEventListener('focusout',start);document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 let x=0;root.addEventListener('touchstart',e=>{x=e.changedTouches[0].clientX},{passive:true});root.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>45){show(index+(dx<0?1:-1));start()}},{passive:true});show(0);start();
});

/* Admissions planner: client-side checklist only; no personal data is collected. */
document.addEventListener('DOMContentLoaded',()=>{
 const level=document.getElementById('plannerLevel'),qualification=document.getElementById('plannerQualification'),exam=document.getElementById('plannerExam'),button=document.getElementById('buildChecklist'),list=document.getElementById('plannerChecklist'),title=document.getElementById('plannerResultTitle');
 if(!level||!qualification||!exam||!button||!list)return;
 button.addEventListener('click',()=>{
  const l=level.value,q=qualification.value,e=exam.value;
  const levelName={ug:'Undergraduate',pg:'Postgraduate',doctoral:'Doctoral / PhD'}[l];
  const items=['Shortlist the exact programme, specialisation and intake.'];
  if(l==='ug')items.push(q==='school'?'Keep Class 10 and Class 12 marksheets or equivalent records ready.':'Check whether your previous qualification is accepted for the chosen undergraduate programme.');
  if(l==='pg')items.push(q==='graduate'?'Keep your bachelor’s degree marksheets, transcript and provisional/final degree ready.':'Check the programme’s required undergraduate qualification and subject background.');
  if(l==='doctoral')items.push(q==='postgraduate'?'Keep your master’s degree records, research interests and any required proposal ready.':'Review the required postgraduate qualification and research prerequisites.');
  items.push(e==='taken'?'Keep your entrance-test scorecard and application details ready.':e==='notrequired'?'Verify directly whether an entrance test is required for your selected programme.':'Check accepted entrance tests, test dates and whether an alternative selection route is available.');
  items.push('Review the current programme-specific eligibility, selection process and deadlines on the official UPES website.','Prepare identity documents, photographs and any programme-specific certificates.','Check tuition fees, scholarships, payment deadlines and applicable conditions.','Complete the official application and save your application reference for follow-up.');
  title.textContent=levelName+' application checklist';
  list.innerHTML=items.map(item=>'<li><i class="fa-regular fa-circle-check" aria-hidden="true"></i><span></span></li>').join('');
  [...list.querySelectorAll('li span')].forEach((node,index)=>node.textContent=items[index]);
 });
});

/* Interest-led academic discovery: a useful first step before browsing the catalogue. */
document.addEventListener('DOMContentLoaded', () => {
  const directions = {
    technology: { eyebrow:'TECHNOLOGY & ENGINEERING', title:'Build what’s next.', text:'Explore computing, artificial intelligence, data science and engineering pathways.', image:'images/schools/computer-science.webp', alt:'Students exploring technology and computing', query:'computer science', href:'#course-explorer' },
    business: { eyebrow:'BUSINESS & MANAGEMENT', title:'Lead ideas forward.', text:'Explore business, management, finance, analytics and entrepreneurship pathways.', image:'images/schools/business.webp', alt:'Business and management learning', query:'business', href:'#course-explorer' },
    design: { eyebrow:'DESIGN & CREATIVE PRACTICE', title:'Make things matter.', text:'Explore product, interaction, fashion and communication design disciplines.', image:'images/schools/design.webp', alt:'Design students and creative practice', query:'design', href:'#course-explorer' },
    law: { eyebrow:'LAW & PUBLIC POLICY', title:'Question the system.', text:'Explore legal education, justice, advocacy, governance and contemporary policy.', image:'images/schools/law.webp', alt:'Law and policy learning', query:'law', href:'#course-explorer' },
    health: { eyebrow:'HEALTH & LIFE SCIENCES', title:'Improve wellbeing.', text:'Explore health sciences, life sciences, public health and healthcare innovation.', image:'images/schools/health-sciences.webp', alt:'Health sciences learning', query:'health', href:'#course-explorer' },
    society: { eyebrow:'HUMANITIES & SOCIAL SCIENCES', title:'Understand people.', text:'Explore humanities, psychology, social sciences and interdisciplinary questions.', image:'images/schools/business.webp', alt:'Interdisciplinary university learning', query:'liberal', href:'#course-explorer' }
  };
  const buttons = [...document.querySelectorAll('[data-interest]')];
  const eyebrow = document.getElementById('futureResultEyebrow');
  const title = document.getElementById('futureResultTitle');
  const text = document.getElementById('futureResultText');
  const image = document.getElementById('futureResultImage');
  const link = document.getElementById('futureResultLink');
  buttons.forEach(button => button.addEventListener('click', () => {
    const item = directions[button.dataset.interest];
    if (!item) return;
    buttons.forEach(option => { const active = option === button; option.classList.toggle('active', active); option.setAttribute('aria-pressed', String(active)); });
    if (eyebrow) eyebrow.textContent = item.eyebrow;
    if (title) title.textContent = item.title;
    if (text) text.textContent = item.text;
    if (image) { image.src = item.image; image.alt = item.alt; }
    if (link) link.onclick = () => { const search = document.getElementById('courseExplorerSearch'); if (search) { search.value = item.query; search.dispatchEvent(new Event('input', { bubbles:true })); } };
  }));
});

/* Interactive four-chapter UPES experience explorer */
document.addEventListener('DOMContentLoaded', () => {
  const worlds = {
    learn: { number:'01', eyebrow:'01 / LEARN IT', title:'Curiosity becomes capability.', text:'Explore academic schools, laboratories, studios and faculty-led learning that help you build a strong foundation in the subjects you care about.', image:'images/schools/computer-science.webp', alt:'Computer science learning and technology', label:'THE CLASSROOM IS JUST THE START', tags:['Academic schools','Labs & studios','Research'], link:'#schools', cta:'Explore academic pathways' },
    apply: { number:'02', eyebrow:'02 / APPLY IT', title:'Ideas are made to be tested.', text:'Move from concepts to practice through projects, practical challenges, industry perspectives and collaborative problem-solving.', image:'images/schools/engineering.webp', alt:'Engineering and practical learning', label:'MAKE. TEST. IMPROVE.', tags:['Live projects','Industry connect','Innovation'], link:'#industry-model', cta:'Explore industry learning' },
    express: { number:'03', eyebrow:'03 / EXPRESS IT', title:'Give your ideas a stage.', text:'Find communities for design, performance, debate, culture and student-led initiatives. Bring your perspective and make something memorable.', image:'images/u4.webp', alt:'Students participating in a university cultural event', label:'YOUR VOICE BELONGS HERE', tags:['Culture & clubs','Creative showcases','Student events'], link:'#culture', cta:'Explore culture & clubs' },
    live: { number:'04', eyebrow:'04 / LIVE IT', title:'Make campus part of your story.', text:'Discover campus spaces, sport, friendships and the everyday experiences that help university feel bigger than a timetable.', image:'images/campus-hero.webp', alt:'UPES campus and green surroundings', label:'A PLACE TO BELONG', tags:['Campus life','Sports','Student community'], link:'#campus-visual', cta:'Explore campus life' }
  };
  const tabs = [...document.querySelectorAll('.world-tab')];
  const panel = document.getElementById('world-panel');
  if (!tabs.length || !panel) return;
  const image = document.getElementById('worldImage');
  const label = document.getElementById('worldImageLabel');
  const eyebrow = document.getElementById('worldEyebrow');
  const title = document.getElementById('worldTitle');
  const text = document.getElementById('worldText');
  const tags = document.getElementById('worldTags');
  const link = document.getElementById('worldLink');
  function activate(tab, moveFocus=false) {
    const item = worlds[tab.dataset.world];
    if (!item) return;
    tabs.forEach(button => { const active = button === tab; button.classList.toggle('active', active); button.setAttribute('aria-selected', String(active)); button.tabIndex = active ? 0 : -1; });
    panel.setAttribute('aria-labelledby', tab.id);
    image.style.opacity = '0.25';
    const next = new Image();
    next.onload = () => { image.src = item.image; image.alt = item.alt; image.style.opacity = '1'; };
    next.onerror = () => { image.style.opacity = '1'; };
    next.src = item.image;
    label.textContent = item.label; eyebrow.textContent = item.eyebrow; title.textContent = item.title; text.textContent = item.text;
    tags.innerHTML = item.tags.map(tag => `<span>${tag}</span>`).join('');
    link.href = item.link; link.innerHTML = `${item.cta} <i class="fa-solid fa-arrow-right"></i>`;
    if (moveFocus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.tabIndex = index === 0 ? 0 : -1;
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowDown','ArrowUp','ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else next = (index - 1 + tabs.length) % tabs.length;
      activate(tabs[next], true);
    });
  });
});
