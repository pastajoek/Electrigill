import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const configPath = new URL('./business.local.json', import.meta.url);
const config = await readFile(configPath, 'utf8').then(JSON.parse).catch(error => {
  if (error.code === 'ENOENT') return {};
  throw error;
});
const { phone = '', email = '', siteUrl = '' } = config;
const dial = phone.replace(/[^+\d]/g, '');
if (phone && (!/^\+?\d{6,15}$/.test(dial) || !/^[+\d ().-]+$/.test(phone))) throw new Error('Enter a valid public phone number.');
if (email && !/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email)) throw new Error('Enter a valid enquiry email.');
const canonical = siteUrl ? new URL(siteUrl) : null;
if (canonical && (canonical.protocol !== 'https:' || canonical.pathname !== '/' || canonical.search || canonical.hash || canonical.username || canonical.password)) {
  throw new Error('siteUrl must be the public HTTPS origin.');
}
const escape = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const mark = '<img src="/favicon.svg" alt="" width="42" height="38">Electrigill';
const call = dial ? 'tel:' + dial : '/after-hours/';
const nav = [
  ['/', 'Home'], ['/general-electrical/', 'General electrical'], ['/lighting/', 'Lighting design'],
  ['/data-comms/', 'Data & comms'], ['/commercial/', 'Commercial'],
  ['/about/', 'About'], ['/after-hours/', 'After-hours']
];
const dataService = 'Data and communications cabling';
const phaseService = 'Three-phase power';
const kitchenService = 'Commercial kitchen wiring';
const services = [
  {
    icon: 'plug', content: () => electricalExamples + workList('Electrical installations and maintenance', electricalWork), label: 'General electrical', href: '/general-electrical/', image: 'electrical.webp',
    alt: 'Illustrative image of an electrician at a residential switchboard',
    description: 'Fault finding, repairs, switchboard upgrades and power installations across Christchurch.',
    detail: 'Get help with an electrical fault, plan a switchboard upgrade or add power where you need it.',
    topic: 'General electrical'
  },
  {
    icon: 'lightbulb', content: () => lightingExamples + workList('Lighting for your property', lightingWork), label: 'Lighting design & installation', href: '/lighting/', image: 'lighting.webp',
    alt: 'Illustrative image of warm pendant and recessed lighting in a modern dining room',
    description: 'Plan how you want a space to feel and work, then bring the lighting design to life.',
    detail: 'Talk through where you need light, how you use the space and what you want the lighting to feel like.',
    topic: 'Lighting design and installation'
  },
  {
    icon: 'ethernet-port', content: () => dataExamples,
    label: 'Data & comms cabling', href: '/data-comms/', image: 'garage.webp',
    description: 'Data cabling and Ethernet outlets for garages, home offices and workplaces in Christchurch.',
    detail: 'Wired network connections for your home, garage or workplace in Christchurch.'
  },
  {
    icon: 'factory', content: () => commercialExamples,
    label: 'Commercial electrical', href: '/commercial/', image: 'kitchen.webp',
    description: 'Three-phase electrical installations and commercial kitchen wiring for Christchurch workshops, cafés and restaurants.',
    detail: 'Three-phase power and kitchen wiring for Christchurch workshops, cafés and restaurants.'
  }
];
const requestLink = topic => '/contact/?service=' + encodeURIComponent(topic);
const link = (href, label, kind = 'primary') => `<a class="button ${kind}" href="${href}">${label}</a>`;
const heading = (title, description) => `<section class="page-intro"><div class="wrap"><a class="back" href="/">← Home</a><h1>${title}</h1><p>${description}</p></div></section>`;
const icon = name => `<svg class="icon" aria-hidden="true"><use href="/icons.svg#${name}"/></svg>`;
const arrow = icon('arrow-right');
const urgent = dial ? 'Call ' + escape(phone) : 'After-hours help';
const serviceCards = services.map(item => `
  <a class="service-card" href="${item.href}">
    <img src="/images/${item.image}" alt="" width="900" height="600">
    <div class="card-copy">
      ${icon(item.icon)}
      <h3>${item.label}</h3>
      <span class="round">${icon('arrow-up-right')}</span>
    </div>
  </a>`).join('');
const faultService = 'Fault finding and repairs';
const boardService = 'Switchboard and RCD upgrades';
const powerService = 'Power installations';
const installations = [
  ['EV charger installation', 'Tell us where you park and which vehicle you drive. We’ll check your switchboard capacity and plan a charging point within easy reach.', 'ev-charger'],
  ['Smoke alarm installation', 'We can help you choose alarm locations, replace ageing units and install interconnected smoke alarms so a warning carries through the house.', 'alarm-smoke'],
  ['Bathroom and kitchen extraction fans', 'Steam lingering after a shower or cooking smells spreading through the house? We can size the fan for the room and plan a duct route to the outdoors.', 'fan'],
  [boardService, 'We can assess an older fuse board and fit residual current devices (RCDs). These cut power when they detect current leaking from a circuit, reducing the risk of electric shock.'],
  ['Additional power points and USB outlets', 'Put sockets and USB charging outlets where you use them, from bedside tables to office desks. We’ll check the circuit can handle the extra load.', 'plug-2'],
  ['Rental property electrical maintenance', 'We help landlords and property managers trace faults, replace damaged fittings and plan repairs between tenancies.', 'key-round'],
];
const buildingService = 'New builds and renovations';
const outdoorService = 'Outdoor and security lighting';
const electricalWork = [...installations,
  [buildingService, 'Share your floor plan before the walls are lined. We can plan the switchboard, wiring, power points, lighting and data outlets together.', 'house-plus'],
  [outdoorService, 'Light the path to your door, add motion sensors to a driveway or put garden lights on a separate switch.', 'lamp-wall-down']
];
const lightingWork = [
  [outdoorService, 'We can aim fittings along paths and entrances, position motion sensors and limit glare into bedrooms and neighbouring properties.'],
  [buildingService, 'Bring your plans and furniture layout. We’ll position lights over work surfaces, group fittings by activity and plan switches before wiring begins.']
];
function workList(title, items) {
  return `<section class="wrap section work-list" id="more-services">
    <h2>${title}</h2>
    <div>${items.map(([name,copy]) => `<article>
      <h3><a href="${requestLink(name)}" aria-label="Request a quote for ${name}">${name}${icon('arrow-up-right')}</a></h3>
      <p>${copy}</p>
    </article>`).join('')}</div>
  </section>`;
}
const serviceOptions = [services[0].topic, faultService, powerService, ...installations.map(([name]) => name), buildingService, services[1].topic, outdoorService, dataService, phaseService, kitchenService, 'Other or unsure'];
const jobs = [
  ['search', 'Fault finding', faultService], ['wrench', 'Electrical repairs', faultService],
  ['panel-top', boardService, boardService], ['cable', powerService, powerService],
  ['lightbulb', 'Lighting design', services[1].topic], ['lamp', 'Lighting installation', services[1].topic],
  ['ethernet-port', 'Data & comms cabling', dataService], ['factory', phaseService, phaseService],
  ['chef-hat', kitchenService, kitchenService]
];

const circuitDemo = `
  <div class="demo" hidden>
    <div class="house-scene" role="img" aria-label="Illustration of a home with independently switched lighting circuits">
      <div id="living" class="zone"></div>
      <div id="eaves" class="zone"></div>
      <div id="garden" class="zone off"></div>
    </div>
    <div class="controls">
      <h3>Try the lighting zones</h3>
      <p>Switch the living room, eaves and garden lights on or off.</p>
      <div class="zones" role="group" aria-label="Lighting zones">
        ${[['living','Living room'],['eaves','Eaves'],['garden','Garden']].map(([id,label]) =>
          `<button type="button" aria-controls="${id}" aria-pressed="${id !== 'garden'}"><span class="track"></span>${label}</button>`).join('')}
      </div>
    </div>
  </div>`;

const lightingControls = `
  <div class="controls" hidden>
    <h3>Set the mood</h3>
    <p>Dim the pendant and ceiling lights. Watch the pool of light on the table and the glow along the walls.</p>
    <div class="tones" role="group" aria-label="Light colour">
      ${['Warm','Neutral','Cool'].map(tone =>
        `<button type="button" aria-pressed="${tone === 'Warm'}">${tone}</button>`).join('')}
    </div>
    <label for="brightness">Brightness <output for="brightness">100%</output></label>
    <input id="brightness" type="range" min="15" max="100" step="5" value="100">
  </div>`;
const boardRooms = ['Kitchen','Lounge','Laundry','Garage'];
const boardDemo = `
  <div class="demo board" id="switchboard" hidden>
    <div class="power-house" aria-hidden="true">
      ${boardRooms.map(name => `<div id="power-${name}">
        <span class="room-photo"></span><span class="room-name">${name}</span>
      </div>`).join('')}
    </div>
    <div class="panel">
      <div class="breakers" role="group" aria-label="Simulated switchboard">
        ${boardRooms.map(name =>
          `<button type="button" aria-pressed="false" aria-controls="power-${name}" aria-label="${name} power">
            <span class="indicator"></span><span class="rocker"></span>
            <span class="state" aria-hidden="true"></span>${name}
          </button>`).join('')}
      </div>
    </div>
    <div class="controls">
      <h3>Restore power to the house</h3>
      <p>Try each switch to see the lights and appliances come back on in that part of the house.</p>
      <div class="board-result"><span role="status"></span><button type="button">Start again</button></div>
    </div>
  </div>`;

const climateDemo = `
  <div class="demo climate" data-mode="heat" hidden>
    <div class="climate-scene" aria-hidden="true">
      <div class="heat-pump"><span>22°</span></div>
      <div class="airflow"><i></i><i></i><i></i><i></i><i></i></div>
    </div>
    <div class="controls">
      <h3>Try the heat pump</h3>
      <div class="modes" role="group" aria-label="Heat pump mode">
        <button type="button" data-mode="heat" aria-pressed="true">Heat</button>
        <button type="button" data-mode="cool" aria-pressed="false">Cool</button>
        <button type="button" data-mode="off" aria-pressed="false">Off</button>
      </div>
      <span role="status">Heating towards 22 °C</span>
    </div>
  </div>`;

function example(title, copy, topic, demo) {
  return `<section class="wrap section detail-grid example">
    <div><h2>${title}</h2><p>${copy}</p>
      ${link(requestLink(topic), 'Request a quote ' + arrow)}
    </div>
    <figure class="detail-image">${demo}</figure>
  </section>`;
}

const electricalExamples = example(
  'Power out in part of the house?',
  'If the kitchen sockets stop working while the rest of the house still has power, the fault may be on one circuit. Electrigill can trace the cause, repair the fault and check whether your switchboard needs upgrading. If a breaker keeps tripping, leave it off and call an electrician.',
  faultService, boardDemo
) + example(
  'Heating or cooling cutting out?',
  'A heat pump that loses power in either mode may have a supply problem. Electrigill can check the electrical circuit and connections, repair wiring faults and advise on power requirements for a new unit.',
  services[0].topic, climateDemo
);

const lightingExamples = example(
  'Too many lights on one switch?',
  'Outdoor and security lighting can illuminate the garden path without lighting up the whole house. Electrigill can group your fittings into separate zones and install switches where you need them, so you can control each area independently.',
  services[1].topic, circuitDemo
) + example(
  'Too dim for tasks, too bright for dinner?',
  'The same room can need bright light for homework and a softer glow at dinner. Electrigill can help you choose the colour of the light, position fittings to reduce glare and install compatible dimmers.',
  services[1].topic, `<div class="demo room" id="dining-lights">
    <img src="/images/lighting.webp" width="900" height="600" alt="${services[1].alt}">
    <canvas width="900" height="600" hidden role="img" aria-label="${services[1].alt}"></canvas>
    ${lightingControls}
  </div>`
) + example(
  'Some desks in shadow, others in daylight?',
  'In an open-plan office, the desks by the windows can be bright while the team across the aisle struggles to read plans. Electrigill can position LED panels over workstations and wire each row separately so you only light the desks that need it.',
  services[1].topic, `<div class="demo workplace" id="office-lighting">
    <div class="work-scene">
      <img loading="lazy" src="/images/desks.webp" width="1080" height="720" alt="Shaded desks on the left and bright windows on the right of an open-plan office.">
      <div class="desk-light inner" aria-hidden="true"></div>
      <div class="desk-light window" aria-hidden="true"></div>
    </div>
    <div class="controls" hidden>
      <h3>Balance the office lighting</h3>
      <p role="status">Try lighting the inner desks first. Compare the two rows with both panels on.</p>
      <div class="work-actions">
        <button type="button" aria-pressed="false" data-row="inner"><span class="track"></span>Inner desks</button>
        <button type="button" aria-pressed="false" data-row="window"><span class="track"></span>Window desks</button>
      </div>
    </div>
  </div>`
);

const garageDemo = `
  <div class="demo garage" id="garage-tv">
    <div class="garage-scene">
      <img src="/images/garage.webp" alt="Garage workshop with a wall-mounted TV above the bench">
      <div class="tv-screen" aria-hidden="true"></div>
      <div class="network-line" aria-hidden="true"></div>
    </div>
    <div class="controls" hidden>
      <h3>Connect the garage TV</h3>
      <p role="status">Add an Ethernet cable, then switch on the TV to start streaming.</p>
      <div class="tv-buttons">
        <button type="button" data-cable>Add cable</button>
        <button type="button" data-tv disabled>Turn TV on</button>
      </div>
    </div>
  </div>`;

const officeDemo = `
  <div class="demo office" id="home-office">
    <div class="office-scene">
      <img src="/images/office.webp" alt="A cutaway of three rooms. The office computer and a printer in the middle room connect through the walls and ceiling to the main router in the lounge across the house.">
      <svg class="office-routes" viewBox="0 0 1536 1024" aria-hidden="true">
        <g class="web-search" transform="translate(146 483)">
          <rect width="269" height="143" fill="#f8fbff"/>
          <rect width="269" height="24" fill="#c5d6ea"/>
          <circle cx="12" cy="12" r="5" fill="#f65e57"/>
          <circle cx="27" cy="12" r="5" fill="#ffb629"/>
          <circle cx="42" cy="12" r="5" fill="#25bb73"/>
          <rect x="57" y="5" width="195" height="14" rx="7" fill="white"/>
          <g stroke="#1764cf" fill="none" stroke-width="5">
            <circle cx="134" cy="60" r="25"/>
            <ellipse cx="134" cy="60" rx="11" ry="25"/>
            <line x1="109" y1="60" x2="159" y2="60"/>
          </g>
          <rect x="36" y="95" width="196" height="33" rx="16" fill="#fff" stroke="#87a4c8" stroke-width="3"/>
          <circle cx="55" cy="109" r="7" fill="none" stroke="#244770" stroke-width="4"/>
          <line x1="60" y1="114" x2="67" y2="121" stroke="#244770" stroke-width="4"/>
          <text x="79" y="119" font-size="23" fill="#284569">Search</text>
        </g>
        <path class="computer-wire" pathLength="1" d="M418 540 H457 Q481 540 481 516 V94 Q481 70 505 70 H1014 Q1038 70 1038 94 V605 Q1038 629 1062 629 H1108"/>
        <path class="printer-wire" pathLength="1" d="M633 513 H534 Q510 513 510 489 V137 Q510 113 534 113 H985 Q1009 113 1009 137 V635 Q1009 659 1033 659 H1108"/>
      </svg>
      <span class="router-label">Main router</span>
      <div class="test-sheet" aria-hidden="true"></div>
    </div>
    <div class="controls" hidden>
      <h3>Connect your home office</h3>
      <p role="status">Connect each device to see its cable run through the walls and ceiling to the main router.</p>
      <div class="office-devices">
        <button type="button" data-device="computer" aria-pressed="false"><span class="track"></span>Computer</button>
        <button type="button" data-device="printer" aria-pressed="false"><span class="track"></span>Printer</button>
      </div>
      <button type="button" class="print-test" disabled>Print test page</button>
    </div>
  </div>`;

const dataExamples = example(
  'Wi-Fi dropping out in the garage?',
  'Distance and walls can weaken the signal from your router. Electrigill can assess the route to your garage and install a wired network point so your smart TV can stream over Ethernet. The TV still needs its own power socket.',
  dataService, garageDemo
) + example(
  'Where else do you need a connection?',
  "For new builds and renovations, we can plan data outlets before the walls are lined. In existing homes and offices, we can run cabling back to your router or network cabinet. With Electrigill’s experience, we can give you a competitive quote.",
  dataService, officeDemo
) + example(
  'Video calls freezing in the meeting room?',
  'When busy office Wi-Fi interrupts a meeting, a wired connection gives your video system a direct route to the network. Electrigill can run Ethernet from your network cabinet, fit a data outlet behind the display and test the connection.',
  dataService, `<div class="demo workplace" id="meeting-room">
    <div class="work-scene">
      <img loading="lazy" src="/images/meeting.webp" width="1080" height="720" alt="Boardroom with a video conferencing display and a network cabinet to its left.">
      <svg viewBox="0 0 1536 1024" aria-hidden="true">
        <path d="M218 338 V445 Q218 478 251 478 H368" pathLength="1" fill="none" stroke="currentColor" stroke-width="15" stroke-linecap="round"/>
      </svg>
      <div class="call-screen" aria-hidden="true"><span>● Online</span></div>
    </div>
    <div class="controls" hidden>
      <h3>Connect the meeting room</h3>
      <p role="status">Add an Ethernet cable from the cabinet, then start a simulated video call.</p>
      <div class="work-actions">
        <button type="button" aria-pressed="false"><span class="track"></span>Ethernet</button>
        <button type="button" disabled>Start call</button>
      </div>
    </div>
  </div>`
);

const kitchenDemo = `
  <div class="demo kitchen" id="kitchen-demo">
    <div class="kitchen-scene">
      <img src="/images/kitchen.webp" alt="Four commercial ovens and an extraction hood above a kitchen range">
      <div class="oven-glow" aria-hidden="true"></div>
      <div class="extraction" aria-hidden="true">
        <i></i><i></i><i></i>
      </div>
    </div>
    <div class="controls" hidden>
      <h3>Power up the kitchen</h3>
      <p role="status">Switch on three-phase power to enable the ovens and extraction fans.</p>
      <div class="zones" role="group" aria-label="Simulated kitchen controls">
        <button type="button" data-equipment="supply" aria-pressed="false"><span class="track"></span>Three-phase power</button>
        <button type="button" data-equipment="ovens" aria-pressed="false" disabled><span class="track"></span>Ovens</button>
        <button type="button" data-equipment="fans" aria-pressed="false" disabled><span class="track"></span>Extraction fans</button>
      </div>
    </div>
  </div>`;

const commercialExamples = example(
  'Three-phase power',
  'Adding machinery, a large oven or other high-demand equipment? Electrigill can check your existing supply and switchboard capacity, plan the circuits and install three-phase wiring and outlets. Send us the equipment model or power requirements so we can assess what your premises need.',
  phaseService, '<img src="/images/power.webp" alt="Industrial three-phase outlets in a workshop">'
) + example(
  'Commercial kitchen wiring',
  'Fitting out a café or upgrading a restaurant kitchen? We can wire kitchen extraction fans and their controls, then plan power points, dedicated circuits and isolation switches around your ovens, refrigeration and dishwashers. Share your kitchen layout, appliance list and trading hours so we can plan the work around service.',
  kitchenService, kitchenDemo
);

const nearbyTowns = 'Rolleston, Lincoln, Prebbleton, West Melton, Kaiapoi and Rangiora';
const faq = [
  ['How do I get a quote?', 'Choose the type of work and include your suburb and a short description. For repairs, describe what stopped working. For lighting, tell us about the space and what you’d like to change.'],
  ['Can I get help after hours?', 'After-hours callouts are subject to availability. Check the callout fee, travel costs and timing before booking. <a href="/after-hours/">See after-hours information</a>.'],
  ['What should I prepare for a lighting project?', 'Think about where you work, read or relax, and where you find the light too bright or too dim. Existing floor plans or photos can help us discuss placement and fittings.'],
  ['Do you travel outside Christchurch?', `Yes. We serve ${nearbyTowns}. For jobs further afield, tell us your location and what you need so we can confirm availability and discuss travel costs.`],
  ['Can I add more power points to an existing room?', 'Usually, yes. Tell us where you need them and what you plan to plug in. We’ll check the circuit capacity and cable route, especially for appliances that draw a lot of power.'],
  ['Can you run a network cable to a detached garage?', 'We can assess the route between buildings and recommend a suitable connection. Tell us the approximate distance and whether there’s a driveway or paving in the way. <a href="/data-comms/#garage-tv">See the garage example</a>.'],
  ['Can you check whether my equipment needs three-phase power?', 'Yes. Send the model number or a photo of the equipment’s rating plate if it’s easy to see. We can check the supply requirements and assess your switchboard before installation. <a href="/commercial/">Explore commercial electrical services</a>.'],
  ['Will I lose power during a switchboard upgrade?', 'A switchboard upgrade usually requires a temporary power shutdown. Tell us about any equipment that needs continuous power so we can discuss timing before work begins.']
];
const fixes = [
  ['What if a socket smells burnt or feels hot?', 'Stop using it and keep everyone away. Don’t touch the plug or socket. Get urgent help from an electrician. If there’s smoke, fire or immediate danger, get out, stay out and call <a href="tel:111">111</a>.'],
  ['Why does the same breaker keep tripping?', 'An overloaded circuit, a faulty appliance or damaged wiring could be responsible. Leave the breaker off and note what was running when it tripped. An electrician can test the circuit and locate the fault.'],
  ['What should I check if the whole house loses power?', 'Check your local lines company’s outage map on your phone or ask a neighbour if they’ve lost power too. If only your property is affected, contact your electricity retailer or an electrician. Stay well clear of fallen lines and call <a href="tel:111">111</a> if you see one.'],
  ['Why do my LED lights flicker when dimmed?', 'Try raising the brightness. If the flicker stops, the dimmer and lamps may be incompatible at low settings. Electrigill can check the fittings and match them to a suitable dimmer. If lights flicker across several rooms, get the supply checked promptly.'],
  ['My heat pump won’t start. What can I check?', 'Check the remote batteries, cancel any timer and make sure the unit is in the right mode. For heating, set the temperature above the room temperature. Allow a few minutes for it to start. If it stays off, note any error code before calling for help.'],
  ['My bathroom extractor fan barely clears the steam. Why?', 'Dust on the grille or too little incoming air can reduce airflow. With the fan switched off, wipe the outside of the grille with a dry cloth. Try leaving the door slightly ajar next time. If steam still lingers, we can check the fan and ducting.']
];

function questionList(items) {
  return items.map(([q, a]) => `<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('');
}

// Approximate town centres. These categories are a guide, not live drive times.
const towns = [
  ['Christchurch',172.636,43.532,'city',23,4],
  ['Amberley',172.73,43.155,'check',0, -19],
  ['Darfield',172.116,43.489,'near',0,-20],
  ['Kaiapoi',172.657,43.382,'near',16,5],
  ['Leeston',172.296,43.762,'near',-14,6],
  ['Lincoln',172.484,43.64,'near',0,31],
  ['Little River',172.789,43.77,'check',0,33],
  ['Lyttelton',172.72,43.603,'city',22,7],
  ['Oxford',172.19,43.297,'check',0,-21],
  ['Prebbleton',172.513,43.58,'near',-16,-5],
  ['Rangiora',172.596,43.303,'near',-15,-10],
  ['Rolleston',172.381,43.595,'near',-15,15],
  ['West Melton',172.371,43.525,'near',0,-19],
  ['Woodend',172.665,43.321,'near',17,-5],
];
const townLabels = {city:'Christchurch city', near:'Surrounding towns', check:'Enquire about coverage'};
const areaMap = `
<dialog id="area-map" aria-labelledby="map-title">
  <form method="dialog"><h2 id="map-title">Christchurch and surrounds</h2><button aria-label="Close map" autofocus>×</button></form>
  <p>Choose a location on the map or from the list to add it to your quote request. We welcome enquiries from further afield.</p>
  <div class="map-key">${Object.entries(townLabels).map(([key,label]) => `<span class="${key}">${label}</span>`).join('')}</div>
  <svg class="canterbury" viewBox="0 0 700 585" role="group" aria-label="Indicative service map. Choose a town to check coverage.">
    <!-- Coastline simplified from Natural Earth 1:10m land, public domain. Roads are schematic. -->
    <path fill="#eef0e4" stroke="#8bbdc8" stroke-width="2" d="M0 0H700L609,5 543,21 527,29 513,46 476,74 469,87 458,115 446,133 444,139 445,148 449,157 445,173 443,190 442,226 439,230 436,240 437,254 446,296 460,336 459,347 453,339 447,338 445,342 449,352 456,357 486,366 472,372 440,374 425,379 412,391 418,396 432,399 442,402 453,389 471,384 488,384 496,386 498,396 503,406 508,411 510,409 512,391 516,374 529,382 532,388 533,400 532,418 533,422 540,420 544,415 548,407 552,400 558,397 566,398 573,401 579,407 580,416 594,400 600,397 602,409 608,416 615,421 620,429 621,435 619,440 618,445 617,448 618,452 622,459 624,462 625,481 624,500 620,519 614,536 608,527 596,543 587,541 584,555 584,560 580,554 575,553 571,555 567,560 565,551 558,536 557,527 557,516 558,511 557,506 552,497 549,488 550,478 550,470 543,467 536,469 532,476 534,484 540,490 533,508 533,527 538,545 553,569 552,571 540,568 508,568 501,564 490,551 479,554 473,550 463,536 444,516 443,507 452,495 444,495 430,502 390,508 377,515 348,518 305,533 285,536 281,534 283,527 288,522 294,519 307,516 381,491 389,490 396,488 392,483 379,474 372,472 357,475 348,471 345,467 339,458 335,453 322,447 309,449 297,454 283,457 275,464 270,481 268,501 268,518 269,528 270,532 269,535 263,543 258,546 217,552 211,551 201,554 192,564 169,572 159,581 108,605 14,674H0Z"/>
    <path fill="#c1e4ed" d="M275 453 Q309 427 350 449 L398 491 365 510 312 527 285 509Z"/>
    <g fill="none" stroke-linecap="round">
      <path stroke="#b4dbe5" stroke-width="7" d="M0 136 Q127 208 268 221 T435 227 M0 391L188 552"/>
      <path stroke="#c6c6b8" stroke-width="5" d="M0 249L135 290 260 314 375 314 390 319 430 367 M40 585L224 473 265 361 390 319 400 217 404 176 436 64 459 0 M0 155L172 160 370 164 404 176 M370 164L400 217 M224 473L315 390 330 351 390 319 M260 314L265 361 315 390 M390 319L370 405 416 445 465 479"/>
    </g>
    <g fill="#396679" font-size="18" font-style="italic" text-anchor="middle">
      <text x="573" y="246">Pegasus Bay</text>
      <text x="335" y="476">Te Waihora</text>
      <text x="335" y="497">Lake Ellesmere</text>
    </g>
    ${towns.map(([name,lon,lat,key,dx,dy],i)=>`
      <g class="town ${key}" data-town="${i}" transform="translate(${Math.round((lon-171.84)*490)} ${Math.round((lat-43.06)*675)})">
        <circle r="18" fill="transparent"/>
        <circle class="pin" r="${i ? 10 : 15}"/>
        <text x="${dx}" y="${dy}" text-anchor="${dx<0?'end':dx?'start':'middle'}">${name}</text>
      </g>`).join('')}
  </svg>
  <label for="town">Choose a location</label>
  <select id="town"><option value="">Select a town or suburb</option>
    ${towns.map(([name,,,key],i)=>`<option value="${name}" data-index="${i}">${name} — ${townLabels[key]}</option>`).join('')}
    <option value="">Somewhere else</option>
  </select>
  <p role="status">If your location isn’t listed, include your suburb or town in your enquiry.</p>
  ${link('/contact/', 'Request a quote ' + arrow)}
</dialog>`;

// Placeholder material is only rendered in the unindexed preview.
const preview = !canonical;
const sampleReviews = [
  ['Fault finding', 'Anna', 'Halswell', 'We kept losing power to the kitchen. Patrick found the fault and showed us which appliance was causing the trouble.'],
  ['Lighting design', 'Ben', 'Lincoln', 'The kitchen used to be dark where we chopped vegetables. Now we can see the whole bench and dim the lights over dinner.'],
  ['Commercial electrical', 'Leah', 'Christchurch Central', 'We needed extra power points before the new desks arrived. Patrick worked around our opening hours and left the office tidy.']
];
const reviews = preview ? `
<section class="wrap section reviews" id="reviews">
  <h2>Customer reviews</h2>
  <p class="fine">Preview only. These fictional examples will be replaced with genuine customer feedback.</p>
  <div class="review-grid">${sampleReviews.map(([job,name,area,quote]) => `
    <figure>
      <div><span aria-hidden="true">★★★★★</span> Sample review</div>
      <blockquote>“${quote}”</blockquote>
      <figcaption><strong>${name} · ${area}</strong><br>${job}</figcaption>
    </figure>`).join('')}
  </div>
</section>` : '';

const credentials = preview ? `
  <aside class="credentials">
    <h3>Sample NZ credentials</h3>
    <p>Examples only. Patrick’s qualification and registration details are awaiting verification.</p>
    <ul>
      <li>New Zealand Certificate in Electrical Trade (Level 4)</li>
      <li>Electrical Workers Registration Board (EWRB) registration as an electrician</li>
      <li>Current New Zealand practising licence</li>
    </ul>
  </aside>` : '';

function ownerProfile(full = false) {
  return `<section class="wrap section owner" id="patrick-gill">
    ${preview ? `<figure><img src="/images/sample-electrician.webp" alt="AI-generated sample portrait of an electrician" width="960" height="640" loading="lazy"><figcaption>Sample photo · AI-generated</figcaption></figure>` : ''}
    <div>
      <p class="location">Meet your electrician</p>
      <h2>Patrick Gill</h2>
      <p><strong>Owner of Electrigill · Qualified electrician</strong></p>
      <p>Patrick is based in Christchurch and has experience in both residential and commercial electrical work. He helps homeowners and businesses with fault finding, switchboard upgrades, power installations and lighting design.</p>
      ${full ? `<p>Planning a renovation or a workplace fit-out? Patrick can help you decide where to put power points, how to light work areas and which circuits your equipment needs.</p>${credentials}` : link('/about/', 'More about Patrick ' + arrow, 'secondary')}
    </div>
  </section>`;
}

const emergencyContact = dial
  ? link('tel:' + dial, icon('phone') + 'Call Patrick Gill on ' + escape(phone))
  : preview ? `<div class="sample-mobile"><strong>${icon('phone')} Patrick Gill · 021 555 01XX</strong>Sample mobile number only. Calls are unavailable in this preview.</div>` : '';

const home = `<section class="hero">
  <div class="wrap hero-content">
    <p class="location">Christchurch electricians</p>
    <h1>Power where you need it.<br><span>Light where you want it.</span></h1>
    <p class="lead">We handle electrical repairs, switchboard upgrades, lighting design and installation across Christchurch.</p>
    <div class="actions">${link('/contact/', 'Request a quote ' + arrow)}${link(call, icon('phone') + urgent, 'outline')}</div>
    <button hidden type="button" class="switch" aria-label="House lights" aria-pressed="true"><span class="track"></span><span class="switch-label">Lights on</span></button>
  </div>
</section>
<div class="trust"><div class="wrap">
  <a href="/about/">${icon('house')}Based in Christchurch</a>
  <a href="#coverage">${icon('map-pin')}City and surrounding areas</a>
  <a href="/after-hours/">${icon('clock-3')}After-hours callouts</a>
</div></div>
<section class="wrap section services" aria-labelledby="services">
  <h2 id="services">Our services</h2>
  <div class="service-grid">${serviceCards}</div>
  <h2 class="job-heading">What do you need help with?</h2>
  <div class="jobs">${jobs.map(([symbol, name, topic]) => `<a href="${requestLink(topic)}&amp;job=${encodeURIComponent(name)}">${icon(symbol)}${name}${icon('arrow-up-right')}</a>`).join('')}</div>
  <details class="more-jobs" id="additional-services" open><summary>More installations and maintenance ${icon('plus')}</summary>
    <div class="jobs">${electricalWork.filter(([name]) => name !== boardService).map(([name,,symbol]) => `<a href="${requestLink(name)}">${icon(symbol)}${name}${icon('arrow-up-right')}</a>`).join('')}</div>
  </details>
</section>
${ownerProfile()}
${reviews}
<section class="coverage" id="coverage"><div class="wrap coverage-inner">
  <div><p class="location">Service area</p><h2>Christchurch and surrounding Canterbury</h2><p>Based in Christchurch, we provide electrical services throughout the city and in nearby towns, including ${nearbyTowns}.</p><p>Further afield? Get in touch to discuss your job.</p><button type="button" class="button primary" aria-haspopup="dialog" aria-controls="area-map">Check your location ${arrow}</button><noscript><a href="/contact/">Ask about your location</a></noscript></div>
  <div class="area-diagram" aria-label="Indicative travel area"><span>Surrounding area</span><strong>${icon('map-pin')} Christchurch</strong></div>
</div></section>
${areaMap}
<section class="wrap section questions" id="common-questions">
  <h2>Common questions</h2>
  <div>${questionList(faq)}</div>
</section>
<section class="wrap section questions" id="electrical-fixes">
  <div class="fix-intro">
    <h2>Common electrical fixes</h2>
    <p>Start with these simple checks. Leave wiring, socket repairs and switchboard work to a licensed electrician.</p>
    <a href="/after-hours/">After-hours help ${arrow}</a>
  </div>
  <div>${questionList(fixes)}</div>
</section>
<section class="wrap closing"><h2>Tell us about your job</h2>${link('/contact/', 'Request a quote ' + arrow)}</section>`;
const pages = [
  ['/', 'Christchurch Electrician & Lighting Design',
    'Electrigill offers fault finding, repairs, switchboard upgrades, power installations and lighting design across Christchurch, plus after-hours callouts.',
    home],
  ...services.map(item => [
    item.href, item.label + ' Christchurch', item.description,
    heading(item.label, item.detail) + item.content()
  ]),
  ['/after-hours/', 'After-hours Electrical Callouts Christchurch',
    'After-hours electrical callouts in Christchurch and nearby areas. Check availability and coverage before booking.',
    heading('After-hours electrical callouts', 'Electrigill takes after-hours callouts in Christchurch and nearby areas, subject to availability.') +
    `<section class="wrap section reading"><h2>Emergency electrical contact</h2>
    <p>If there’s a fire or immediate danger, get to safety and call <a href="tel:111">111</a>.</p>
    ${emergencyContact}
    <p>For an urgent electrical fault, have your location and a description of the problem ready. Confirm availability, travel costs and after-hours charges before booking.</p>
    <p>If the outage affects your neighbourhood, check with your electricity lines company.</p>
    ${link('/contact/', 'Planned work enquiries', 'secondary')}</section>`],
  ['/about/', 'About Electrigill',
    'Electrigill provides general electrical work and lighting design and installation in Christchurch and nearby areas.',
    heading('About Electrigill', 'General electrical work and lighting design and installation in Christchurch and nearby areas.') +
    ownerProfile(true) +
    `<section class="wrap section reading"><h2>Planning your job</h2><p>Tell us what you need and where the job is located. We’ll discuss the scope, coverage and how the work can be assessed before you book.</p><p>You can check an electrical worker’s practising licence through the <a href="https://www.ewrb.govt.nz/for-consumers/how-to-check-your-electrical-workers-licence/">Electrical Workers Registration Board</a>.</p>${link('/contact/', 'Request a quote ' + arrow)}</section>`],
  ['/contact/', 'Request an Electrical Quote',
    'Tell Electrigill about your Christchurch electrical or lighting project. Include your suburb and a brief job description.',
    heading('Request a quote', 'Tell us where the job is and what you need help with.') +
    `<section class="wrap section detail-grid contact-grid">
    <form id="enquiry" data-recipient="${escape(email)}">
      <noscript><p>This form needs JavaScript to prepare your enquiry.${email ? ' You can also email <a href="mailto:' + escape(email) + '">' + escape(email) + '</a>.' : ''}</p></noscript>
      <div class="fields"><label>Your name<input name="name" autocomplete="name" required maxlength="100"></label>
      <label>Email or phone<input name="contact" required maxlength="120"></label>
      <label>Suburb or town<input name="suburb" autocomplete="address-level2" required maxlength="100"></label>
      <label>Service<select name="service">${serviceOptions.map(name => `<option>${name}</option>`).join('')}</select></label></div>
      <label>Job type<select name="job"><option value="">Choose a job (optional)</option>${jobs.map(([,name,topic])=>`<option data-service="${topic}">${name}</option>`).join('')}</select></label>
      <label>Tell us about the job<textarea name="details" required maxlength="1200" rows="5"></textarea></label>
      <p class="fine">${email ? 'This opens your email app with your enquiry filled in.' : 'Preview only. Copy your enquiry to keep a draft. Online delivery is unavailable.'} See our <a href="/privacy/">privacy notice</a>.</p>
      <button class="button primary" type="submit" disabled>${email ? 'Open email app' : 'Copy enquiry'}</button>
      <p id="form-status" role="status"></p>
    </form>
    <aside class="contact-aside"><h2>Service area</h2><p>We serve Christchurch and nearby towns, including ${nearbyTowns}. Further afield? Tell us where the job is so we can confirm availability and travel costs.</p><h2>Emergency electrical contact</h2>${emergencyContact}<p><a href="/after-hours/">After-hours callout information</a>. The quote form is for planned work.</p></aside>
    </section>`],
  ['/privacy/', 'Privacy Notice',
    'How the Electrigill website handles information entered into its quote form.',
    heading('Privacy notice', 'How we handle the information you enter when requesting a quote.') +
    `<section class="wrap section reading"><h2>Your enquiry</h2><p>The form prepares your enquiry in your browser. Using it does not submit the details to this website.</p>
    ${email ? `<p>If you send the enquiry from your email app, Electrigill receives the information you choose to include and uses it to respond and discuss the work. To ask about access to or correction of that information, email <a href="mailto:${escape(email)}">${escape(email)}</a>.</p>` : '<p>The current form lets you copy your enquiry. Your details stay on your device.</p>'}
    <p>Limit your enquiry to contact information and details relevant to the work.</p></section>`]
];
const output = new URL('./dist/', import.meta.url);
await mkdir(output, { recursive: true });
await cp(new URL('./public/', import.meta.url), output, { recursive: true });
if (preview) await cp(new URL('./preview/sample-electrician.webp', import.meta.url), new URL('images/sample-electrician.webp', output));
else await rm(new URL('images/sample-electrician.webp', output), { force: true });
for (const [path, title, description, body] of pages) {
  const dir = new URL('.' + path, output);
  await mkdir(dir, { recursive: true });
  const fullTitle = title + ' | Electrigill';
  const navHtml = nav.map(([href, label]) => `<a href="${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  await writeFile(new URL('index.html', dir), `<!doctype html>
<html lang="en-NZ"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(fullTitle)}</title><meta name="description" content="${escape(description)}">
${canonical ? '<link rel="canonical" href="' + escape(new URL(path, canonical).href) + '">' : '<meta name="robots" content="noindex, nofollow">'}
<link rel="preload" href="/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/site.css"><script src="/site.js" defer></script></head>
<body><a class="skip" href="#main">Skip to content</a><header class="header"><div class="wrap header-inner">
<a class="brand" href="/" aria-label="Electrigill home">${mark}</a>
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation" hidden>Menu</button>
<nav id="navigation" aria-label="Main navigation">${navHtml}</nav>
${link('/contact/', 'Request a quote ' + arrow)}</div></header>
<main id="main">${body}</main>
<footer class="footer"><div class="wrap footer-inner"><a class="brand" href="/" aria-label="Electrigill home">${mark}</a><p>Christchurch, New Zealand</p><nav aria-label="Footer"><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a></nav></div>
<p class="wrap footer-note">Images and interactive demonstrations are for illustrative purposes only.</p></footer>
<div class="mobile-actions">${link(call,icon('phone') + urgent,'outline')}${link('/contact/', 'Request a quote ' + arrow)}</div>
</body></html>`);
}
await writeFile(new URL('robots.txt', output), canonical
  ? 'User-agent: *\nAllow: /\nSitemap: ' + new URL('/sitemap.xml', canonical).href + '\n'
  : 'User-agent: *\nDisallow: /\n');
if (canonical) {
  const urls = pages.map(([path]) => '<url><loc>' + escape(new URL(path, canonical).href) + '</loc></url>').join('\n');
  await writeFile(new URL('sitemap.xml', output), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n');
} else {
  await rm(new URL('sitemap.xml', output), { force: true });
}
console.log('Built ' + pages.length + ' pages into dist/.');
