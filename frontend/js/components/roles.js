/**
 * "Who it's for" section: pick a kind of work, see an example key set-up.
 * Shortcuts are the Windows defaults of the app named in `app`.
 */

const ROLES = [
  { name: 'Video editors', app: 'Premiere Pro', dial: 'Move frame by frame', keys: [
    ['Cut', 'Ctrl + K'], ['Ripple delete', 'Shift + Del'], ['Play or pause', 'Space'],
    ['Mark in', 'I'], ['Mark out', 'O'], ['Export', 'Ctrl + M']] },
  { name: 'Designers', app: 'Figma', dial: 'Zoom in and out', keys: [
    ['Frame', 'F'], ['Auto layout', 'Shift + A'], ['Group', 'Ctrl + G'],
    ['Component', 'Ctrl + Alt + K'], ['Copy style', 'Ctrl + Alt + C'], ['Paste style', 'Ctrl + Alt + V']] },
  { name: 'Creatives', app: 'Photoshop', dial: 'Change brush size', keys: [
    ['Brush', 'B'], ['Eraser', 'E'], ['Undo', 'Ctrl + Z'],
    ['New layer', 'Ctrl + Shift + N'], ['Merge layers', 'Ctrl + E'], ['Transform', 'Ctrl + T']] },
  { name: 'Excel users', app: 'Excel', dial: 'Switch between sheets', keys: [
    ['AutoSum', 'Alt + ='], ['Filter', 'Ctrl + Shift + L'], ['Paste special', 'Ctrl + Alt + V'],
    ['Edit cell', 'F2'], ['Make a table', 'Ctrl + T'], ['Today’s date', 'Ctrl + ;']] },
  { name: 'Tally users', app: 'TallyPrime', dial: 'Move through entries', keys: [
    ['Contra', 'F4'], ['Payment', 'F5'], ['Receipt', 'F6'],
    ['Journal', 'F7'], ['Sales', 'F8'], ['Purchase', 'F9']] },
  { name: 'Coders', app: 'VS Code', dial: 'Scroll through code', keys: [
    ['Run', 'F5'], ['Terminal', 'Ctrl + `'], ['Commands', 'Ctrl + Shift + P'],
    ['Comment', 'Ctrl + /'], ['Format', 'Shift + Alt + F'], ['Definition', 'F12']] },
  { name: 'Gamers', app: 'Xbox Game Bar', dial: 'Volume', keys: [
    ['Save a clip', 'Win + Alt + G'], ['Record', 'Win + Alt + R'], ['Screenshot', 'Win + Alt + PrtSc'],
    ['Mic on or off', 'Win + Alt + M'], ['Game Bar', 'Win + G'], ['Push to talk', 'Your key']] },
  { name: 'Every professional', app: 'Microsoft Teams', dial: 'Volume', keys: [
    ['Mute', 'Ctrl + Shift + M'], ['Camera', 'Ctrl + Shift + O'], ['Share screen', 'Ctrl + Shift + E'],
    ['Raise hand', 'Ctrl + Shift + K'], ['Leave call', 'Ctrl + Shift + H'], ['Lock PC', 'Win + L']] }
];

export function initRoles() {
  const section = document.querySelector('.roles');
  if (!section) return;

  // ROLES is fixed text from this file, so building HTML from it is safe
  const show = role => {
    section.querySelector('.roles-app').textContent = `Example for ${role.app}`;
    section.querySelector('.roles-keys').innerHTML = role.keys
      .map(([label, combo]) => `<li><b>${label}</b><kbd>${combo}</kbd></li>`).join('');
    section.querySelector('.roles-dial').textContent = `Dial: ${role.dial.toLowerCase()}`;
  };

  const picker = section.querySelector('.roles-picker');
  picker.insertAdjacentHTML('beforeend', ROLES.map((role, i) =>
    `<label><input type="radio" name="role" value="${i}" ${i ? '' : 'checked'}><span>${role.name}</span></label>`).join(''));
  picker.addEventListener('change', e => show(ROLES[e.target.value]));
  picker.querySelector('input').checked = true; // browsers may restore an old choice on reload
  show(ROLES[0]);
}
