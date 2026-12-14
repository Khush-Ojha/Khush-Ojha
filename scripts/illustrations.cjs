'use strict';
// Decorative line drawings for the four project slots.
const copies=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const ring=r=>`<circle r="${r}"/>`;
const repeat=(n,s)=>copies(n,i=>`<g transform="rotate(${360*i/n})">${s}</g>`);
function rotor(live){
  return `<g transform="translate(375 100) rotate(-16)">
    <g>${live?'<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="42s" repeatCount="indefinite"/>':''}
    ${[18,22,28,38,42,67,69,74,79].map(ring).join('')}
    <g opacity=".38">${[46,52,58,64].map(ring).join('')}</g>
    ${repeat(24,'<path d="M0 -45Q6 -54 15 -64"/><circle cx="3" cy="-43" r="1.05"/>')}
    ${repeat(12,'<path d="M-4 -22L-7 -35H7L4 -22Z"/>')}
    ${repeat(6,'<circle cy="-13.2" r="2.55"/>')}
    ${ring(7.4)}${ring(5)}</g>
    <path stroke-width="1.6" fill="#070809" d="M-71 -29L-63 -36 -50 -32 -44 -22 -39 1 -44 25 -62 32 -70 26 -76 10 -76 -13Z"/>
    <path d="M-65 -24L-55 -20 -50 -4 -51 13 -65 21 -69 10 -69 -11Z M-73 0h22M-74 -4h22"/>
    ${repeat(72,'<path d="M0 -79v3"/>')}
  </g>`;
}
function wing(live){
  return `<g transform="translate(365 99) rotate(-22) skewX(-9)">
    ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
      ${copies(6,i=>`<path transform="translate(0 ${i*8-10})" d="M8 -5 Q35 8 57 -1T94 -4L94 1Q77 -2 51 6T8 1Z"/>`)}
      <path d="M96 -21l-2 64 -11 9 -2 -8 3 -62 4 -8ZM90 -18v55M22 3L28 42M37 2L42 43M64 -7V36"/>
      <path opacity=".6" d="M69 -8V30M65 -14l29 -3M10 -38l63 -26M12 -29L60 -53 77 -59"/>
    </g>`).join('')}
    <path fill="#070809" stroke-width="1.25" d="M-23 -82L-17 -43 -10 32 -5 41 H5L10 32 17 -43 23 -82Z"/>
    <path d="M-13 -64L-6 30 -2 35H2L6 30 13 -64M-6 -68L0 0 6 -68"/>
    ${copies(3,i=>`<path d="M${-93+i*27} -75q-12 41 -6 73t-5 59" stroke="#e0eeff" stroke-dasharray="10 40" stroke-width=".86" opacity=".86" stroke-dashoffset="${i*13}">${live?`<animate attributeName="stroke-dashoffset" from="${i*13}" to="${i*13-100}" dur="5s" repeatCount="indefinite"/>`:''}</path>`)}
    <path stroke-dasharray="4 6" d="M0 -93V70M-115 64H115M-95 58V69M95 58V69"/>
  </g>`;
}
function coil(live){
  return `<g transform="translate(358 92) rotate(33)">
    <g>${live?'<animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 .87;1 1;1 1" keyTimes="0;.15;.34;.63;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1" dur="8s" repeatCount="indefinite"/>':''}<path d="M-16 -46H16V21H-16ZM-11 21V48H11V21M-4 48V67H4V48"/>
    <g stroke-width=".7" opacity=".7">${copies(11,i=>`<path d="M-15 ${i*4-40}q15 5 30 0"/>`)}</g>
    ${[-1,1].map(s=>`<g transform="scale(1 ${s})">
      <rect x="-28" y="48" width="56" height="5" rx="2"/><rect x="-25" y="53" width="50" height="5" rx="2"/>
      <path d="M-20 58L-13 62H13L20 58M-8 62V68Q-16 82 0 86Q16 82 8 68V62"/>
      <circle cy="76" r="5.4"/><circle cy="76" r="7.5"/>
    </g>`).join('')}
    ${copies(8,i=>`<path transform="translate(0 ${i*11.5-44})" fill="#0a0a0c" d="M-24 -4C-37 -1 -22 1 6 5S27 11 19 12L24 15C40 7 8 4 -12 1Q-24 0 -19 -2Z"/>`)}
    </g><g opacity=".7" stroke-dasharray="4 4"><path d="M-61 -76H55M-61 76H55M-47 -85V85M39 -48V48"/></g>
    <path d="M-51 69l4 7 4 -7M-51 -69l4 -7 4 7"/>
  </g>`;
}
function wheel(live){
  return `<g transform="translate(366 95) rotate(-18)">
    <g>${live?'<animateTransform attributeName="transform" type="rotate" values="0;21;0;-9;0" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1" dur="14s" repeatCount="indefinite"/>':''}
    <path d="M-50 -37L-36 -50H36L50 -37 45 36 29 46H-29L-45 36Z" fill="#08090b"/>
    <rect x="-23" y="-32" width="46" height="29" rx="3"/><rect x="-20" y="-29" width="40" height="23" rx="2"/>
    ${copies(13,i=>`<circle cx="${4*i-24}" cy="-40" r="1.2" fill="#e1f0ff" opacity=".58">${live?`<animate attributeName="opacity" values=".58;1;.58;.1;.58" dur="4s" begin="${i*.12}s" repeatCount="indefinite"/>`:''}</circle>`)}
    <g transform="translate(0 23)">${ring(10)}${ring(6)}${repeat(12,'<path d="M0 7v3"/>')}</g>
    ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
      <path d="M46 -38Q73 -54 79 -27Q86 1 78 23Q70 48 46 35L45 24Q65 28 63 1Q67 -33 47 -24Z"/>
      <path d="M49 -33Q73 -47 75 -24M75 18Q70 39 48 31M67 -13L81 -15M66 13L80 15"/>
      ${copies(4,i=>`<circle cx="34" cy="${i*12-28}" r="4"/><circle cx="34" cy="${i*12-28}" r="2.8"/>`)}
      <g transform="translate(24 23)">${ring(9)}${ring(6.8)}${repeat(8,'<path d="M0 8V6"/>')}</g>
      <path d="M5 9V4H20V9Z M7 6.5H19"/>
    </g>`).join('')}
  </g></g>`;
}
function illustration(i,live){
  return `<g stroke="#bfd2e7" stroke-width=".98" stroke-linejoin="round" fill="none" opacity=".82">
    <g opacity=".37" stroke-width=".8">
      <path stroke-dasharray="8 5 2 5" d="M240 95H418M363 0V186"/>
      <circle cx="364" cy="95" r="86" stroke-dasharray="3 6"/>
      <path d="M257 9v10m-5 -5h10m21 143v10m-5 -5h10"/>
    </g>
    ${[rotor,wing,coil,wheel][i%4](live)}
  </g>`;
}
module.exports={illustration};
