/* Pawmigo shared visuals: line icons (no emoji), pet cosmetics, overlay themes, shop catalogue.
   Loaded by index.html, overlay.html and pet.html. */
(function(){
  const P = {
    book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M8 7h7"/>',
    pencil:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    palette:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="14.5" cy="7" r="1.2"/>',
    note:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>',
    headphones:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    star:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6-4.5-4.2 6.1-.8z"/>',
    flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
    clip:'<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7"/>',
    clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4"/>',
    bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
    puzzle:'<path d="M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3z"/>',
    lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
    check:'<path d="M5 12l5 5L20 7"/>',
    checkCircle:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    back:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-2"/>',
    cup:'<path d="M4 8h13v5a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M12 2v3"/>',
    treat:'<path d="M7 10a3 3 0 1 1 3-4h4a3 3 0 1 1 3 4 3 3 0 1 1-3 4h-4a3 3 0 1 1-3-4z"/>',
    sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff:'<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s3.5 6 10 6a9.7 9.7 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    paw:'<circle cx="7" cy="9" r="2"/><circle cx="12" cy="6.5" r="2"/><circle cx="17" cy="9" r="2"/><path d="M12 12c-3 0-5.5 3-5.5 5.3 0 1.8 1.5 2.7 3 2.2 1.1-.4 1.6-.6 2.5-.6s1.4.2 2.5.6c1.5.5 3-.4 3-2.2C17.5 15 15 12 12 12z"/>',
    bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    folder:'<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    steps:'<path d="M8 20c-2 0-3-1.5-3-3.5S6 13 7.5 13 10 14 10 16s-.5 4-2 4zM16 11c-2 0-3-1.5-3-3.5S14 4 15.5 4 18 5 18 7s-.5 4-2 4z"/>',
    speak:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
    hand:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5A5.5 5.5 0 0 1 5 16.5V12a1.5 1.5 0 0 1 3 0"/>',
    move:'<circle cx="12" cy="4.5" r="2"/><path d="M5 9l7 2 7-2M12 11v4l-4 6M12 15l4 6"/>',
    tidy:'<path d="M14 3l-4 9M7 13h8l1 8H6z"/><path d="M9 17v4M12 17v4"/>',
    question:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 .5c0 1.7-2.5 2-2.5 4M12 17.5v.1"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    skip:'<path d="M5 5l10 7-10 7zM19 5v14"/>',
    chat:'<path d="M21 12a8 8 0 0 1-12 7l-5 1 1.5-4A8 8 0 1 1 21 12z"/>',
    circle:'<circle cx="12" cy="12" r="8"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-6-6-9 9"/>',
    pause:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>',
    scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 8.5L20 20M8.5 15.5L20 4"/>',
    music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    wind:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
    drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    tree:'<path d="M12 21v-5M7 16h10l-3-4h2l-4-5h2l-2-4-2 4h2l-4 5h2z"/>',
    camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    play:'<path d="M7 4l13 8-13 8z"/>',
    arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
    expand:'<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    minus:'<path d="M5 12h14"/>',
    x:'<path d="M6 6l12 12M18 6L6 18"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    shop:'<path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/><path d="M10 20v-5h4v5"/>',
    bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.8.6 1.5 1.6 1.5 2.6h4c0-1 .7-2 1.5-2.6A6 6 0 0 0 12 3z"/>',
    out:'<path d="M14 4h6v6M20 4l-8 8M10 5H5v14h14v-5"/>',
    in:'<path d="M10 14H4v6M4 20l8-8M14 5h5v14H5v-5"/>',
    wave:'<path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>',
    hat:'<path d="M12 3l6 15H6z"/><path d="M4 20h16"/>'
  };
  window.ICONS = P;
  window.ic = (name, extra = "") => `<svg class="ic ${extra}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[name] || P.star}</svg>`;

  /* Cosmetics drawn on top of the pet (256 x 256 art space, focused pose). */
  const ink = "#523C34";
  const ACC = {
    partyHat:`<g transform="translate(0 -4)"><path d="M128 14 L102 76 L154 76 Z" fill="#8F88F0" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M116 44 L140 44 M110 60 L146 60" stroke="#FFD362" stroke-width="5"/><circle cx="128" cy="14" r="8" fill="#FFD362" stroke="${ink}" stroke-width="2.5"/></g>`,
    bow:`<g transform="translate(160 76)"><path d="M0 0 L-18 -12 L-18 12 Z M0 0 L18 -12 L18 12 Z" fill="#F28DB2" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><circle r="6" fill="#F7B4CD" stroke="${ink}" stroke-width="2.5"/></g>`,
    crown:`<path d="M98 76 L102 40 L116 58 L128 34 L140 58 L154 40 L158 76 Z" fill="#FFD362" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><circle cx="128" cy="62" r="5" fill="#8F88F0"/><circle cx="110" cy="66" r="3.5" fill="#F28DB2"/><circle cx="146" cy="66" r="3.5" fill="#7FC8A9"/>`,
    glasses:`<g fill="rgba(255,255,255,.25)" stroke="#2B2540" stroke-width="4"><circle cx="102" cy="112" r="15"/><circle cx="151" cy="112" r="15"/></g><path d="M117 110 Q126 104 136 110" fill="none" stroke="#2B2540" stroke-width="4"/>`,
    scarf:`<path d="M94 144 Q127 160 160 143 L162 156 Q128 174 96 157 Z" fill="#5B52D6" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M146 154 L152 190 L138 188 L136 158 Z" fill="#7C74E8" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`,
    flower:`<g transform="translate(92 80)">${[0,72,144,216,288].map(a => `<ellipse rx="7" ry="11" transform="rotate(${a}) translate(0 -10)" fill="#FFB3C8" stroke="${ink}" stroke-width="2"/>`).join("")}<circle r="6" fill="#FFD362" stroke="${ink}" stroke-width="2"/></g>`
  };
  window.accessorySVG = id => ACC[id] ? `<svg class="acc" viewBox="0 0 256 256" aria-hidden="true">${ACC[id]}</svg>` : "";

  /* Shop catalogue (simulation). Prices in treats. */
  window.SHOP = [
    { id:"partyHat", type:"hat", name:"Party hat", price:2 },
    { id:"bow", type:"hat", name:"Pink bow", price:2 },
    { id:"flower", type:"hat", name:"Flower clip", price:3 },
    { id:"glasses", type:"face", name:"Smart glasses", price:3 },
    { id:"scarf", type:"neck", name:"Cozy scarf", price:4 },
    { id:"crown", type:"hat", name:"Golden crown", price:6 },
    { id:"theme-mint", type:"theme", name:"Mint overlay", price:2, theme:"mint" },
    { id:"theme-sky", type:"theme", name:"Sky overlay", price:2, theme:"sky" },
    { id:"theme-peach", type:"theme", name:"Peach overlay", price:3, theme:"peach" },
    { id:"pet-bunny", type:"pet", name:"Bunny friend", price:15, level:4, soon:true }
  ];
  window.THEMES = { lavender:["#EEEBFD","#FFFFFF"], mint:["#DDF5EA","#FFFFFF"], sky:["#DDEEFF","#FFFFFF"], peach:["#FFE7DA","#FFFFFF"] };
})();
