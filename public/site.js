const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const narrow = window.matchMedia('(max-width: 1220px)');

function setMenu() {
  menu.hidden = !narrow.matches;
  menu.setAttribute('aria-expanded', 'false');
  nav.dataset.collapsed = String(narrow.matches);
}
setMenu();
narrow.addEventListener('change', setMenu);
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  nav.dataset.collapsed = String(open);
});

const form = document.querySelector('#enquiry');
if (form) {
  const town = new URLSearchParams(location.search).get("town");
  if (town) form.elements.suburb.value = town.slice(0, 100);
  const selection = new URLSearchParams(location.search).get('service');
  const service = form.elements.namedItem('service');
  if ([...service.options].some(option => option.value === selection)) service.value = selection;

  const job = form.elements.namedItem('job');
  const requestedJob = new URLSearchParams(location.search).get('job');
  const requested = [...job.options].find(option => option.value === requestedJob);
  if (requested?.value) {
    job.value = requested.value;
    service.value = requested.dataset.service;
  }
  function syncJobs() {
    const matching = [...job.options].filter(option => option.dataset.service === service.value);
    job.closest('label').hidden = matching.length < 2;
    for (const option of job.options) {
      option.disabled = Boolean(option.value && !matching.includes(option));
    }
    if (job.selectedOptions[0]?.disabled || matching.length < 2) job.value = '';
  }
  service.addEventListener('change', syncJobs);
  syncJobs();

  const status = document.querySelector('#form-status');
  form.querySelector('button').disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    const fields = ['name', 'contact', 'suburb', 'service', 'details'];
    if (fields.some(field => !data.get(field).trim())) {
      status.textContent = 'Please complete each field before continuing.';
      return;
    }
    const labels = ['Name', 'Contact', 'Suburb or town', 'Service', 'Job details'];
    const lines = fields.map((name, index) => labels[index] + ': ' + data.get(name).trim());
    if (job.value) lines.push('Job type: ' + job.value);
    const body = lines.join('\n');
    const recipient = form.dataset.recipient;
    if (recipient) {
      location.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent('Electrigill quote enquiry') + '&body=' + encodeURIComponent(body);
      status.textContent = 'If your email app opened, send the message there to complete your enquiry.';
      return;
    }
    try {
      await navigator.clipboard.writeText(body);
      status.textContent = 'Enquiry copied. No message was sent.';
    } catch {
      status.textContent = 'Copying is unavailable in this browser. You can select and copy your details from the form.';
    }
  });
}

const lightSwitch = document.querySelector('.switch');
if (lightSwitch) {
  lightSwitch.hidden = false;
  lightSwitch.addEventListener('click', () => {
    const dark = document.querySelector('.hero').classList.toggle('dark');
    lightSwitch.setAttribute('aria-pressed', String(!dark));
    lightSwitch.querySelector('.switch-label').textContent = dark ? 'Lights off' : 'Lights on';
  });
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('waiting');
        observer.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll('.services h2, .closing h2').forEach(heading => {
    heading.classList.add('waiting');
    observer.observe(heading);
  });
}

const heroActions = document.querySelector('.hero .actions');
if (heroActions && 'IntersectionObserver' in window) {
  const bar = document.querySelector('.mobile-actions');
  new IntersectionObserver(([entry]) => {
    bar.classList.toggle('at-top', entry.isIntersecting);
  }).observe(heroActions);
}

const circuits = document.querySelector('.house-scene + .controls .zones');
if (circuits) {
  circuits.closest('.demo').hidden = false;
  for (const button of circuits.querySelectorAll('button')) {
    const zone = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
      const off = zone.classList.toggle('off');
      button.setAttribute('aria-pressed', String(!off));
    });
  }
}

// Map the electric light contribution in the 768 × 512 reference view.
// Black preserves ambient light. White represents a surface lit by the fittings.
function diningLightMap(width, height) {
  const map = document.createElement('canvas');
  map.width = width;
  map.height = height;
  const ctx = map.getContext('2d');
  ctx.scale(width / 768, height / 512);
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, 768, 512);

  function surface(path, strength) {
    ctx.fillStyle = 'rgba(255,255,255,' + strength + ')';
    ctx.fill(new Path2D(path));
  }
  function pool(x, y, rx, ry, strength) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, 'rgba(255,255,255,' + strength + ')');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  // Reflected ceiling light, recessed spots and wall washes.
  ctx.save();
  ctx.clip(new Path2D('M0 0H768V82L260 173V300L0 338Z'));
  surface('M0 0H768V340H0Z', .6);
  pool(575, 18, 240, 145, .76);
  pool(130, 155, 280, 130, .82);
  for (const [x,y] of [[56,107],[66,107],[239,152],[257,139]]) pool(x,y,20,9,.4);
  for (const y of [207,261]) pool(124,y,53,38,1);
  pool(207,198,105,135,.88);
  pool(55,168,95,120,.8);
  ctx.strokeStyle = "rgba(255,255,255,.1)";
  ctx.lineWidth = 5;
  ctx.stroke(new Path2D('M0 128L258 172'));
  ctx.restore();

  // The sofa, rug and floor receive spill light, fading towards the glass.
  ctx.save();
  ctx.clip(new Path2D('M0 313L206 309L219 290L250 287L249 277L273 282L315 290L333 289L349 294L363 286L395 301L443 301L443 326L768 332V512H0Z'));
  pool(205,333,350,218,.85);
  pool(537,378,276,202,.8);
  ctx.restore();
  ctx.fillStyle = 'black';
  ctx.fillRect(0,274,112,37);

  // Sculpted pendant, vase and the concentrated reflection on the dining table.
  surface('M465 148C456 113 488 72 539 79Q594 85 654 118Q704 153 667 159L624 163Q556 190 559 157L507 161Q469 169 465 148Z',.72);
  pool(559,132,84,28,.15);
  pool(639,145,46,16,.1);
  pool(551,314,38,54,.8);
  ctx.save();
  ctx.clip(new Path2D('M345 355L568 309L734 321L568 390Z'));
  pool(559,348,200,50,.4);
  pool(559,350,68,22,.1);
  ctx.restore();
  return ctx.getImageData(0,0,width,height).data;
}

function setupDiningLights(room) {
  const photo = room.querySelector('img');
  const canvas = room.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !photo.naturalWidth) return;
  const {width, height} = canvas;
  ctx.drawImage(photo, 0, 0, width, height);
  const original = ctx.getImageData(0, 0, width, height).data;
  const frame = ctx.createImageData(width, height);
  const light = diningLightMap(width, height);
  const brightness = room.querySelector('#brightness');
  const tones = room.querySelectorAll('.tones button');
  const gains = { Warm:[1,1,1], Neutral:[.92,1.04,1.28], Cool:[.81,1.06,1.62] };
  let tone = gains.Warm;
  let pending = false;

  function render() {
    pending = false;
    const level = brightness.valueAsNumber / 100;
    // Keep a cool ambient component as the warmer electric light falls away.
    const red = level * tone[0] - 1;
    const green = level * tone[1] + .05 * (1-level) - 1;
    const blue = level * tone[2] + .12 * (1-level) - 1;
    for (let i = 0; i < original.length; i += 4) {
      const highlight = Math.max(0, (original[i] - 180) / 75);
      const weight = light[i] / 255 * (1 - .42 * highlight * (1 - level));
      frame.data[i] = original[i] * (1 + weight * red);
      frame.data[i+1] = original[i+1] * (1 + weight * green);
      frame.data[i+2] = original[i+2] * (1 + weight * blue);
      frame.data[i+3] = 255;
    }
    ctx.putImageData(frame, 0, 0);
  }

  function refresh() {
    room.querySelector('output').value = brightness.value + '%';
    if (!pending) requestAnimationFrame(render);
    pending = true;
  }
  for (const button of tones) {
    button.addEventListener('click', () => {
      tone = gains[button.textContent];
      for (const choice of tones) choice.setAttribute('aria-pressed', String(choice === button));
      refresh();
    });
  }
  brightness.addEventListener('input', refresh);
  render();
  photo.hidden = true;
  canvas.hidden = false;
  room.querySelector('.controls').hidden = false;
}

const room = document.querySelector('.room');
if (room) {
  const photo = room.querySelector('img');
  if (photo.complete) setupDiningLights(room);
  else photo.addEventListener('load', () => setupDiningLights(room), {once:true});
}

const board = document.querySelector('.board');
if (board) {
  const breakers = [...board.querySelectorAll('.breakers button')];
  const initial = breakers.map(button => button.getAttribute('aria-pressed'));
  function updateBoard() {
    let active = 0;
    for (const button of breakers) {
      const powered = button.getAttribute('aria-pressed') === 'true';
      document.getElementById(button.getAttribute('aria-controls')).classList.toggle('powered', powered);
      if (powered) active++;
    }
    board.querySelector('[role=status]').textContent = active === breakers.length
      ? 'Power restored to all rooms'
      : active + ' of ' + breakers.length + ' areas powered';
  }
  for (const breaker of breakers) {
    breaker.addEventListener('click', () => {
      breaker.setAttribute('aria-pressed', String(breaker.getAttribute('aria-pressed') !== 'true'));
      updateBoard();
    });
  }
  board.querySelector('.board-result button').addEventListener('click', () => {
    breakers.forEach((button, i) => button.setAttribute('aria-pressed', initial[i]));
    updateBoard();
  });
  updateBoard();
  board.hidden = false;
}

const climate = document.querySelector('.climate');
if (climate) {
  const modes = climate.querySelectorAll('button');
  const settings = {
    heat: ['22°', 'Heating towards 22 °C'],
    cool: ['19°', 'Cooling towards 19 °C'],
    off: ['–', 'Heat pump off']
  };
  for (const button of modes) {
    button.addEventListener('click', () => {
      const mode = button.dataset.mode;
      climate.dataset.mode = mode;
      for (const option of modes) option.setAttribute('aria-pressed', String(option === button));
      const [temperature, message] = settings[mode];
      climate.querySelector('.heat-pump span').textContent = temperature;
      climate.querySelector('[role=status]').textContent = message;
    });
  }
  climate.hidden = false;
}

const garage = document.querySelector('.garage');
if (garage) {
  const cable = garage.querySelector('[data-cable]');
  const power = garage.querySelector('[data-tv]');
  const status = garage.querySelector('[role=status]');
  garage.querySelector('.controls').hidden = false;

  function updateTV(connected, streaming) {
    garage.classList.toggle('connected', connected);
    garage.classList.toggle('streaming', streaming);
    cable.textContent = connected ? 'Remove cable' : 'Add cable';
    power.disabled = !connected;
    power.textContent = streaming ? 'Turn TV off' : 'Turn TV on';
    if (!connected) status.textContent = 'Add an Ethernet cable, then switch on the TV to start streaming.';
    else if (streaming) status.textContent = 'Watch your favourite games from the garage or any other room in your house.';
    else status.textContent = 'Cable connected. Turn the TV on to start streaming.';
  }

  cable.addEventListener('click', () => updateTV(!garage.classList.contains('connected'), false));
  power.addEventListener('click', () => updateTV(true, !garage.classList.contains('streaming')));
}

const kitchen = document.querySelector('.kitchen');
if (kitchen) {
  const supply = kitchen.querySelector('[data-equipment="supply"]');
  const appliances = kitchen.querySelectorAll('[data-equipment]:not([data-equipment="supply"])');
  const status = kitchen.querySelector('[role=status]');
  const prompt = status.textContent;
  kitchen.querySelector('.controls').hidden = false;

  function setEquipment(button, on) {
    button.setAttribute('aria-pressed', String(on));
    kitchen.classList.toggle(button.dataset.equipment, on);
  }

  function describeKitchen() {
    if (!kitchen.classList.contains('supply')) return prompt;
    const heating = kitchen.classList.contains('ovens');
    const extracting = kitchen.classList.contains('fans');
    if (heating && extracting) return 'The ovens are heating and the fans are drawing air up into the hood.';
    if (heating) return 'The ovens are heating. Switch on the fans to see the airflow.';
    if (extracting) return 'The fans are drawing air up into the hood. The ovens are off.';
    return 'Three-phase power is on. Try the ovens and extraction fans.';
  }

  for (const button of kitchen.querySelectorAll('[data-equipment]')) {
    button.addEventListener('click', () => {
      const on = button.getAttribute('aria-pressed') !== 'true';
      setEquipment(button, on);
      if (button === supply) {
        for (const appliance of appliances) {
          appliance.disabled = !on;
          if (!on) setEquipment(appliance, false);
        }
      }
      status.textContent = describeKitchen();
    });
  }
}

const office = document.querySelector('.office');
if (office) {
  const status = office.querySelector('[role=status]');
  const prompt = status.textContent;
  const printTest = office.querySelector('.print-test');
  office.querySelector('.controls').hidden = false;

  for (const button of office.querySelectorAll('[data-device]')) {
    button.addEventListener('click', () => {
      const connected = office.classList.toggle(button.dataset.device);
      button.setAttribute('aria-pressed', String(connected));
      office.classList.remove('printed');
      printTest.textContent = 'Print test page';
      const computer = office.classList.contains('computer');
      const printer = office.classList.contains('printer');
      printTest.disabled = !(computer && printer);
      if (computer && printer) status.textContent = 'Both devices are on the same network. Try printing a test page.';
      else if (computer) status.textContent = 'Computer online. Connect the printer to the same router.';
      else if (printer) status.textContent = 'Printer connected. Connect the computer to the same router.';
      else status.textContent = prompt;
    });
  }

  printTest.addEventListener('click', () => {
    const printed = office.classList.toggle('printed');
    printTest.textContent = printed ? 'Collect page' : 'Print test page';
    status.textContent = printed
      ? 'Test page printed. Your computer sent the job over the wired network.'
      : 'Page collected. Both devices are still connected.';
  });
}

const desks = document.querySelector('#office-lighting');
if (desks) {
  const status = desks.querySelector('[role=status]');
  const initial = status.textContent;
  desks.querySelector('.controls').hidden = false;
  for (const button of desks.querySelectorAll('[data-row]')) {
    button.addEventListener('click', () => {
      const on = desks.classList.toggle(button.dataset.row + '-on');
      button.setAttribute('aria-pressed', String(on));
      const inner = desks.classList.contains('inner-on');
      const windows = desks.classList.contains('window-on');
      if (inner && windows) status.textContent = 'Both rows are lit. Try switching off the window row while there’s plenty of daylight.';
      else if (inner) status.textContent = 'The inner desks are brighter. Daylight takes care of the window desks.';
      else if (windows) status.textContent = 'The window desks are brighter, but the inner desks are still in shadow.';
      else status.textContent = initial;
    });
  }
}

const meeting = document.querySelector('#meeting-room');
if (meeting) {
  const [ethernet, call] = meeting.querySelectorAll('button');
  const status = meeting.querySelector('[role=status]');
  const initial = status.textContent;
  meeting.querySelector('.controls').hidden = false;

  function updateMeeting() {
    const wired = meeting.classList.contains('wired');
    const calling = meeting.classList.contains('calling');
    ethernet.setAttribute('aria-pressed', String(wired));
    call.disabled = !wired;
    call.textContent = calling ? 'End call' : 'Start call';
    if (calling) status.textContent = 'Four colleagues have joined the simulated video call over Ethernet.';
    else if (wired) status.textContent = 'The meeting room is online. Start a simulated call to bring the team on screen.';
    else status.textContent = initial;
  }

  ethernet.addEventListener('click', () => {
    meeting.classList.toggle('wired');
    meeting.classList.remove('calling');
    updateMeeting();
  });
  call.addEventListener('click', () => {
    meeting.classList.toggle('calling');
    updateMeeting();
  });
}

const areaMap = document.querySelector('#area-map');
if (areaMap) {
  const select = areaMap.querySelector('select');
  const towns = areaMap.querySelectorAll('.town');
  const status = areaMap.querySelector('[role=status]');
  const fallback = status.textContent;
  document.querySelector('[aria-controls="area-map"]').addEventListener('click', () => areaMap.showModal());
  function selectTown() {
    const option = select.selectedOptions[0];
    towns.forEach(town => town.classList.toggle('selected', town.dataset.town === option.dataset.index));
    status.textContent = select.value ? option.textContent + '. Please confirm travel costs when booking.' : fallback;
    areaMap.querySelector('a').href = '/contact/' + (select.value ? '?town=' + encodeURIComponent(select.value) : '');
  }
  select.addEventListener('change', selectTown);
  towns.forEach(town => town.addEventListener('click', () => {
    select.selectedIndex = Number(town.dataset.town) + 1;
    selectTown();
  }));
}
