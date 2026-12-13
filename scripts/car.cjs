'use strict';

// The local x axis is the car's direction of travel. Mirror the running gear
// around that axis so the wheels stay symmetric through every corner.
function car(i) {
  const [shell, side, stripe, wing, helmet] = [
    ['#ffffff', '#bcbcbc', '#242424', '#f3f3f3', '#ffffff'],
    ['#dddddd', '#787878', '#fafafa', '#9b9b9b', '#ebebeb'],
    ['#989898', '#494949', '#ffffff', '#dedede', '#ffffff'],
    ['#fafafa', '#535353', '#121212', '#808080', '#bcbcbc'],
    ['#696969', '#333333', '#eeeeee', '#ffffff', '#ffffff']
  ][i];
  const id = 'formula' + i;
  const tire = (x, y, w, h) => `<g transform="translate(${x} ${y})">
    <rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="1.3" fill="url(#${id}T)" stroke="#ababab" stroke-width=".52"/>
    <path d="M${1-w/2} ${h/2-1.1}h${w-2}" stroke="#5f5f5f" stroke-width=".48"/>
  </g>`;
  const runningGear = `
    <path d="M-21 1L-17.5 9 -10 2M-17.5 9V1M10 1L15 10 19 1M15 10V1" fill="none" stroke="#0b0b0b" stroke-width="2.1"/>
    <path d="M-21 1L-17.5 9 -10 2M10 1L15 10 19 1M15 9V1" fill="none" stroke="#999" stroke-width=".7"/>
    ${tire(-17.4,9.05,8.5,7.3)}
    ${tire(15.5,9.65,8.1,5.95)}
    <path d="M-13 1V8.85H7.3L8.5 6.3V1Z" fill="#0c0c0c" stroke="#9b9b9b" stroke-width=".6"/>
    <path d="M-14 2Q-11 7.8 -2 8L5.8 7.7 7.3 5.3 5.5 3Z" fill="${side}"/>
    <path d="M-13 2Q-9 6.8 4.9 7L6.3 5 1 3Z" fill="${shell}"/>
    <path d="M-8.8 3L-1 5.5H4.4L3.3 4.2Z" fill="${stripe}"/>
    <path d="M6.6 3L7.5 7 4.5 7 5.2 4Z" fill="#111"/>
    <path d="M7.8 6.2H10L10.6 8.1H8Z" fill="${wing}"/>
    <path d="M-29 8.9H-22.8V7.35H-29Z" fill="#ccc"/>
    <path d="M20.9 11.85L22 4.8 24 .7H29L26 11.85Z" fill="${wing}" stroke="#ddd" stroke-width=".5"/>
    <path d="M22.1 11.4L23.2 5.5 25.2 1.6M24.5 11.4L25.6 5.6 27.1 1.6" stroke="#181818" stroke-width=".86" fill="none"/>
    <path d="M20.5 11.8H26.4" stroke="#eee" stroke-width="1.15"/>
  `;
  return `<g stroke-linejoin="round">
    <defs>
      <linearGradient id="${id}T">
        <stop stop-color="#050505"/><stop offset=".32" stop-color="#2b2b2b"/>
        <stop offset=".55" stop-color="#151515"/><stop offset="1" stop-color="#030303"/>
      </linearGradient>
      <linearGradient id="${id}B" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="${side}"/><stop offset=".32" stop-color="${shell}"/>
        <stop offset=".62" stop-color="${shell}"/><stop offset="1" stop-color="${side}"/>
      </linearGradient>
    </defs>
    <path d="M-27 -3H16L27 -1.7V1.7L16 3H-27Z" fill="#090909"/>
    <rect x="-28.7" y="-8.25" width="5.35" height="16.5" fill="${wing}" stroke="#aaa" stroke-width=".6"/>
    <path d="M-26.8 -8V8" stroke="#171717" stroke-width="1.3"/>
    ${runningGear}
    <g transform="scale(1 -1)">${runningGear}</g>
    <path d="M-24 -1.4L-12 -3 -5 -4.35H5L10 -2.4 27 -1.25V1.25L10 2.4 5 4.35H-5L-12 3 -24 1.4Z" fill="url(#${id}B)" stroke="#c5c5c5" stroke-width=".48"/>
    <path d="M-22 0L-7 -1.25H-4V1.25H-7Z" fill="${stripe}"/>
    <path d="M10 0H25" stroke="${stripe}" stroke-width="1.25"/>
    <path d="M-4 -2.75Q-5 0 -4 2.75L3 3Q6 3 8 0Q6 -3 3 -3Z" fill="#0b0b0b"/>
    <circle cx=".7" r="2.15" fill="${helmet}"/>
    <path d="M1.7 -1.7Q2.8 0 1.7 1.7" fill="none" stroke="#303030" stroke-width=".95"/>
    <path d="M.8 -3.4Q5.8 -3.3 6 0Q5.8 3.3 .8 3.4M6 0H10" fill="none" stroke="#f3f3f3" stroke-width=".95"/>
  </g>`;
}

module.exports = {car};
