/* Vehli Janta — hand-drawn icon set.
   Every icon is a soft tinted blob with a rounded ink drawing on top.
   48×48 viewBox, stroke-based, no emoji, no icon pack. */
(function () {
  const S = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  const F = 'fill="currentColor"';
  const D = 'fill="var(--deep,#00000022)"'; // darker tint fill (set per icon)

  // [label, inner svg]
  const I = {
    museum: ['Museum', `<g ${S}><path d="M9 18 24 9l15 9z"/><path d="M9 38h30M11 34.5h26"/><path d="M14.5 21v11M21 21v11M27 21v11M33.5 21v11"/></g><circle cx="24" cy="14.6" r="1.6" ${F}/>`],
    globe: ['Globe & pin', `<g ${S}><circle cx="22" cy="27" r="12"/><ellipse cx="22" cy="27" rx="5" ry="12"/><path d="M10 27h24M12 21h20M12 33h20"/></g><path d="M35 5.5c-3 0-5.4 2.3-5.4 5.2 0 3.8 5.4 8.6 5.4 8.6s5.4-4.8 5.4-8.6c0-2.9-2.4-5.2-5.4-5.2z" ${D} stroke="currentColor" stroke-width="2"/><circle cx="35" cy="10.7" r="1.7" ${F}/>`],
    phone: ['Phone case', `<g ${S}><rect x="14.5" y="6.5" width="19" height="35" rx="5.5"/><circle cx="20.2" cy="12.6" r="2"/></g><g ${D} stroke="currentColor" stroke-width="1.8"><circle cx="24" cy="23.4" r="2.8"/><circle cx="28.4" cy="27" r="2.8"/><circle cx="26.6" cy="32" r="2.8"/><circle cx="21.4" cy="32" r="2.8"/><circle cx="19.6" cy="27" r="2.8"/></g><circle cx="24" cy="28.2" r="2" ${F}/>`],
    crochet: ['Yarn & hook', `<g ${S}><circle cx="20" cy="28" r="11"/><path d="M10.5 23c6 .5 12 5.5 13.6 14.6M12.4 34.8c3.5-6.3 10.6-10.4 17.8-10M15.4 18.6c5.5 2.6 8.6 8.8 9 16.6"/><path d="M40 7 32.6 33"/><path d="M40 7c1.5-1.2 3.4.2 2.4 2l-1.2 1"/></g>`],
    knit: ['Knitting', `<g ${S}><circle cx="24" cy="31" r="9.5"/><path d="M15.5 28c5 1.6 12 1.6 17 0M15.5 34c5 1.6 12 1.6 17 0"/><path d="M11 12 32 41M37 12 16 41"/></g><circle cx="10" cy="10.5" r="2.6" ${D} stroke="currentColor" stroke-width="2"/><circle cx="38" cy="10.5" r="2.6" ${D} stroke="currentColor" stroke-width="2"/>`],
    sewing: ['Needle & thread', `<g ${S}><path d="M11 39 36 10"/><path d="M33.5 13.6l1.6-1.8"/><path d="M36 10c6 4 3 12-5 14.5S18 32 23 38.5s13 1.5 14-3"/></g><circle cx="15.5" cy="15.5" r="6" ${D} stroke="currentColor" stroke-width="2"/><g ${F}><circle cx="13.8" cy="13.8" r="1"/><circle cx="17.2" cy="13.8" r="1"/><circle cx="13.8" cy="17.2" r="1"/><circle cx="17.2" cy="17.2" r="1"/></g>`],
    tablet: ['Drawing tablet', `<g ${S}><rect x="7" y="10" width="28" height="29" rx="4.5"/><path d="M12 29c2.6-7.5 5.4-7.5 7.4 0s4.8 7.5 7.4 0"/><path d="M12 18.5h8"/><path d="M33 40 42.5 14"/><path d="M42.5 14l.8-2.6"/></g>`],
    pot: ['Cooking pot', `<g ${S}><path d="M10 24h28v7.5a8.5 8.5 0 0 1-8.5 8.5h-11A8.5 8.5 0 0 1 10 31.5z"/><path d="M8 24h32"/><path d="M10 28H6M38 28h4"/><path d="M17 17.5c-1.6-1.8 1.6-3.4 0-5.6M24 17c-1.6-1.8 1.6-3.4 0-5.6M31 17.5c-1.6-1.8 1.6-3.4 0-5.6"/></g>`],
    piano: ['Piano keys', `<g ${S}><rect x="6.5" y="13" width="35" height="23" rx="3.5"/><path d="M13.5 13v23M20.5 13v23M27.5 13v23M34.5 13v23"/></g><g ${F}><rect x="11.2" y="13" width="4.6" height="12.5" rx="1.2"/><rect x="18.2" y="13" width="4.6" height="12.5" rx="1.2"/><rect x="32.2" y="13" width="4.6" height="12.5" rx="1.2"/></g>`],
    hand: ['Signing hand', `<g ${S}><path d="M17 41c-3.3-3-6.3-8.4-7.6-13.4-.5-2 1.8-3.2 3.3-1.8L16 29V13a2.3 2.3 0 0 1 4.6 0v10V9.4a2.3 2.3 0 0 1 4.6 0V23V11a2.3 2.3 0 0 1 4.6 0v12.5v-7.6a2.3 2.3 0 0 1 4.6 0V31c0 5.6-3.8 10-9.5 10z"/><path d="M38.5 9.5l3-2.4M39.6 15.4h3.8"/></g>`],
    calendar: ['Calendar', `<g ${S}><rect x="8.5" y="11" width="31" height="28" rx="4.5"/><path d="M8.5 19h31M17 7v7M31 7v7"/></g><circle cx="29.5" cy="30" r="4.6" ${D} stroke="currentColor" stroke-width="2"/><g ${F}><circle cx="15" cy="25" r="1.3"/><circle cx="21" cy="25" r="1.3"/><circle cx="27" cy="25" r="1.3"/><circle cx="15" cy="31" r="1.3"/><circle cx="21" cy="31" r="1.3"/><circle cx="15" cy="36" r="1.3"/></g>`],
    brush: ['Paintbrush', `<g ${S}><path d="M38 7 25 24.5"/><path d="M27.4 21.4l3.4 2.6"/><path d="M24.6 24.4c-4.2-.6-7.6 2.4-7.8 6.4-.2 3.2-2.4 5.4-5 6.4 6.4 1.6 13.6-.4 14.8-6.6z"/></g><circle cx="35" cy="33" r="3.2" ${D}/><circle cx="39.5" cy="26.5" r="2" ${D}/><circle cx="12" cy="13" r="2.6" ${D}/>`],
    bee: ['Bee', `<ellipse cx="22" cy="20" rx="4.6" ry="7" transform="rotate(-24 22 20)" ${D} stroke="currentColor" stroke-width="2"/><ellipse cx="30.5" cy="19.5" rx="4.6" ry="7" transform="rotate(24 30.5 19.5)" ${D} stroke="currentColor" stroke-width="2"/><g ${S}><ellipse cx="27" cy="30" rx="11" ry="7.5"/><path d="M23 22.8v14.4M29.4 22.6v14.8"/><path d="M38 30h3.4"/><circle cx="14" cy="29" r="4"/><path d="M12 25.6c-.8-3-2.6-4.4-4.8-4.4M14.6 25.2c.2-3 1.4-5 3.4-5.8"/></g>`],
    nib: ['Calligraphy nib', `<g ${S}><path d="M17 7h14l4.5 14L24 42 12.5 21z"/><path d="M24 26v16"/><circle cx="24" cy="22.5" r="2.6"/><path d="M17 12.5h14"/></g>`],
    headphones: ['Headphones', `<g ${S}><path d="M9.5 31v-5a14.5 14.5 0 0 1 29 0v5"/><rect x="6.5" y="28" width="7.5" height="12" rx="3.2"/><rect x="34" y="28" width="7.5" height="12" rx="3.2"/></g><path d="M22 17.5v6.2M26 15.5v10.2M30 18.5v4.2M18 19.5v2.2" ${S}/>`],
    note: ['Music note', `<g ${S}><path d="M19.5 35V12.5l17-4V31"/><path d="M19.5 18l17-4"/></g><ellipse cx="15" cy="35" rx="5" ry="4" ${D} stroke="currentColor" stroke-width="2.2"/><ellipse cx="32" cy="31" rx="5" ry="4" ${D} stroke="currentColor" stroke-width="2.2"/>`],
    book: ['Open book', `<g ${S}><path d="M24 14.5c-4.4-3.2-10.4-4.2-16-3.2v25c5.6-1 11.6 0 16 3.2 4.4-3.2 10.4-4.2 16-3.2v-25c-5.6-1-11.6 0-16 3.2z"/><path d="M24 14.5v25"/><path d="M12 18c2.8-.3 5.6.1 8 1.2M12 23.5c2.8-.3 5.6.1 8 1.2M28 19.2c2.4-1.1 5.2-1.5 8-1.2M28 24.7c2.4-1.1 5.2-1.5 8-1.2"/></g>`],
    pothi: ['Pothi with ribbon', `<g ${S}><rect x="11" y="8" width="26" height="32" rx="3.5"/><path d="M15 8v32"/></g><path d="M29 8v13l3.2-2.6L35.4 21V8z" ${D} stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><g ${S}><path d="M20 27c3-2.4 9-2.4 12 0M20 32c3-2.4 9-2.4 12 0"/></g>`],
    harmonium: ['Harmonium', `<g ${S}><rect x="7" y="21" width="34" height="16" rx="3"/><path d="M7 27.5h34"/><path d="M12.5 27.5v4M17 27.5v4M21.5 27.5v4M26 27.5v4M30.5 27.5v4M35 27.5v4"/><path d="M10 21l3-6.5 3 6.5 3-6.5 3 6.5 3-6.5 3 6.5 3-6.5 3 6.5 3-6.5 3 6.5"/></g>`],
    lamp: ['Diva lamp', `<g ${S}><path d="M9 28c2 7 8 10 15 10s13-3 15-10z"/><path d="M18 38.5l-2 3.5h16l-2-3.5"/></g><path d="M24 7c-3.6 4.6-5.2 8.4-5.2 11.4a5.2 5.2 0 0 0 10.4 0C29.2 15.4 27.6 11.6 24 7z" ${D} stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>`],
    telescope: ['Telescope', `<g ${S}><path d="m8.5 23.5 22-10 3 6.6-22 10z"/><path d="m30.5 13.5 5-2.3 3 6.6-5 2.3"/><path d="M22 26.5 16 41M22 26.5 28 41"/></g><path d="M40 6.5l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z" ${F}/>`],
    map: ['Folded map', `<g ${S}><path d="M7 12.5 17 9l14 3.6 10-3.6v26.5L31 39l-14-3.6-10 3.6z"/><path d="M17 9v26.4M31 12.6V39"/></g><path d="M22 20.5l3.6 3.6M25.6 20.5 22 24.1" ${S}/><path d="M11 30c2-1 3-3 6-3" ${S} stroke-dasharray="1 3.4"/>`],
    plant: ['Little plant', `<g ${S}><path d="M15.5 29h17l-2.4 11.5H17.9z"/><path d="M24 29V17"/><path d="M24 21c-1.5-5.5-6-8-11-7.5.6 5.2 5 8.3 11 7.5z"/><path d="M24 18c1-5.2 5.4-8.4 10.6-8-.2 5.4-4.6 8.6-10.6 8z"/></g>`],
    mug: ['Cozy mug', `<g ${S}><path d="M11 19h21v13.5a7.5 7.5 0 0 1-7.5 7.5h-6a7.5 7.5 0 0 1-7.5-7.5z"/><path d="M32 23h3a4.5 4.5 0 0 1 0 9h-3"/><path d="M17 14c-1.6-2 1.6-3.6 0-6M24 14c-1.6-2 1.6-3.6 0-6"/></g><path d="M18 27.5c1.4-1.6 3.6-1.6 3.6.4 0-2 2.2-2 3.6-.4.8 2-3.6 5-3.6 5s-4.4-3-3.6-5z" ${F}/>`],
    moon: ['Sleepy moon', `<path d="M30 9.5A14.5 14.5 0 1 0 38.5 34 12 12 0 0 1 30 9.5z" ${D} stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><g ${S}><path d="M33 8h5l-5 5h5M39.5 17h3.5l-3.5 3.5h3.5"/></g>`],
    camera: ['Camera', `<g ${S}><rect x="6.5" y="15" width="35" height="23" rx="4.5"/><path d="M17 15l2.4-4.5h9.2L31 15"/><circle cx="24" cy="26.5" r="6.5"/></g><circle cx="35.5" cy="20.5" r="1.6" ${F}/>`],
    scissors: ['Scissors', `<g ${S}><circle cx="13" cy="35" r="5"/><circle cx="25" cy="38.5" r="5"/><path d="M16.6 31.6 38 9M22.4 34.2 29 9.5"/></g>`],
    pencil: ['Pencil', `<g ${S}><path d="M32.5 8.5 39.5 15.5 18 37l-9 2 2-9z"/><path d="M28.5 12.5l7 7M11 30l7 7"/></g>`],
    flower: ['Flower', `<g ${D} stroke="currentColor" stroke-width="2"><circle cx="24" cy="12.5" r="5"/><circle cx="31.4" cy="18" r="5"/><circle cx="28.6" cy="26.6" r="5"/><circle cx="19.4" cy="26.6" r="5"/><circle cx="16.6" cy="18" r="5"/></g><circle cx="24" cy="20.4" r="3.4" ${F}/><g ${S}><path d="M24 31.5V43M24 38c3-3.4 6.4-4 9-3.4"/></g>`],
    mountain: ['Mountains', `<g ${S}><path d="M4.5 38 18 15l13.5 23z"/><path d="M24 26.5 31 16l12.5 22"/><path d="M13 23.5l2.6 2 2.4-2.6 2.4 2.6 2.6-2"/></g><circle cx="36" cy="9.5" r="3.4" ${D} stroke="currentColor" stroke-width="2"/>`],
    heart: ['Soft heart', `<path d="M24 39S8 30 8 19a8 8 0 0 1 16-2.2A8 8 0 0 1 40 19c0 11-16 20-16 20z" ${D} stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 19a4 4 0 0 1 4-4" ${S}/>`],
    star: ['Sparkle', `<path d="M24 6.5c1.6 9 4.6 12 13.5 13.5C28.6 21.6 25.6 24.6 24 33.5 22.4 24.6 19.4 21.6 10.5 20 19.4 18.5 22.4 15.5 24 6.5z" ${D} stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M37 32.5c.7 3.4 1.8 4.4 5 5-3.2.6-4.3 1.6-5 5-.7-3.4-1.8-4.4-5-5 3.2-.6 4.3-1.6 5-5z" ${F}/>`],
    bag: ['Crochet bag', `<g ${S}><path d="M11 20h26l-3 19.5H14z"/><path d="M17.5 20c0-7.5 13-7.5 13 0"/></g><g ${F}><circle cx="17" cy="25.5" r="1.2"/><circle cx="22" cy="25.5" r="1.2"/><circle cx="27" cy="25.5" r="1.2"/><circle cx="32" cy="25.5" r="1.2"/><circle cx="19.5" cy="30.5" r="1.2"/><circle cx="24.5" cy="30.5" r="1.2"/><circle cx="29.5" cy="30.5" r="1.2"/><circle cx="17.5" cy="35" r="1.2"/><circle cx="22" cy="35" r="1.2"/><circle cx="26.5" cy="35" r="1.2"/><circle cx="31" cy="35" r="1.2"/></g>`],
    compass: ['Math compass', `<g ${S}><circle cx="24" cy="9" r="3"/><path d="M22.4 11.6 13 40M25.6 11.6 35 40"/><path d="M16 31c5 2.6 11 2.6 16 0"/></g>`],
    leaf: ['Leaf', `<path d="M10 38C9 22 19 10 39 9c1 20-11 30-27 29z" ${D} stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 38 30 18M19 29h7M23 25v-7" ${S}/>`],
    cat: ['Sleepy cat', `<g ${S}><path d="M8 36c0-9 7-15 16-15s16 6 16 15z"/><path d="M12 25 10 15l7 5M36 25l2-10-7 5"/><path d="M17.5 29.5c1.2 1 2.8 1 4 0M26.5 29.5c1.2 1 2.8 1 4 0"/><path d="M40 36c3 0 4-3 2-5"/></g>`],
    snow: ['Snowflake', `<g ${S}><path d="M24 7v34M9.3 15.5l29.4 17M9.3 32.5l29.4-17"/><path d="M20 10.5 24 14l4-3.5M20 37.5l4-3.5 4 3.5M10.6 20.8l5.2 1-1.7 5M37.4 27.2l-5.2-1 1.7-5M14.1 21l1.7 5-5.2 1M33.9 27l-1.7-5 5.2-1"/></g>`],
    balloon: ['Hot-air balloon', `<path d="M24 4.5c-8 0-13.5 5.8-13.5 12.8 0 7 5.8 11.2 9.3 15.7h8.4c3.5-4.5 9.3-8.7 9.3-15.7 0-7-5.5-12.8-13.5-12.8z" ${D} stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><g ${S}><path d="M24 4.5c-3.6 3.8-4.6 16.5-4.2 28.5M24 4.5c3.6 3.8 4.6 16.5 4.2 28.5"/><path d="M19.8 33l1 4.6M28.2 33l-1 4.6"/><rect x="20" y="37.6" width="8" height="5.6" rx="1.6"/><path d="M5 30c1.6-2.6 5-2.6 6.4 0M36.6 38c1.4-2.2 4.4-2.2 5.8 0"/></g><path d="M40.5 7l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" ${F}/>`],
    chai: ['Chai glass', `<g ${S}><path d="M14 13h20l-2.6 26a3 3 0 0 1-3 2.6h-8.8a3 3 0 0 1-3-2.6z"/></g><path d="M15.4 22h17.2l-1.8 17.2a2 2 0 0 1-2 1.8h-9.6a2 2 0 0 1-2-1.8z" ${D}/><path d="M20 8c-1.4-1.6 1.4-3 0-5M27 8c-1.4-1.6 1.4-3 0-5" ${S}/>`]
  };

  const TINTS = {
    peach:  ['#F6C8A9', '#E59A6E'],
    rose:   ['#F2C1C8', '#DC8796'],
    butter: ['#F5DE9A', '#E3B94A'],
    sage:   ['#CCD9B8', '#93AC78'],
    sky:    ['#C3D9E6', '#7FA9C2'],
    lilac:  ['#D9CBEA', '#A891C9'],
    clay:   ['#E8BCA0', '#C47F5C'],
    mint:   ['#BFE3D3', '#71B597']
  };

  const BLOBS = [
    'M24 3.5c9.6 0 18.6 5.6 20.2 14.4 1.6 9-3 18.4-10.4 22.8-7.6 4.6-18.6 4.4-24.6-1.6C3.2 33 1.6 23.6 5 15.4 8.2 7.6 15.6 3.5 24 3.5z',
    'M25.4 4c8.4.4 16.8 6.4 18.4 15.2 1.6 8.6-2.6 17.6-10 21.8-7.8 4.4-19.4 3.6-24.8-2.8C3.6 31.8 2.4 22 6.6 14.6 10.4 8 17 3.6 25.4 4z',
    'M23 4.2c8.8-.6 18.4 3.6 21 12.4 2.6 8.8-1.4 19.6-9.6 24.2-8 4.4-19.6 3.4-25.2-3C3.8 31.6 2.6 21.4 6.6 14 9.8 8.2 15.8 4.6 23 4.2z'
  ];

  function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }

  /** Returns an <svg> string. key = icon id, tint = tint name. */
  function iconSVG(key, tint = 'peach', size = 48, opts = {}) {
    const def = I[key] || I.star;
    const [bg, deep] = TINTS[tint] || TINTS.peach;
    const h = hash(key + tint);
    const blob = BLOBS[h % BLOBS.length];
    const rot = (h % 40) - 20;
    const ink = opts.ink || '#3A2733';
    return `<svg class="ico" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true" style="color:${ink};--deep:${deep}" xmlns="http://www.w3.org/2000/svg">` +
      (opts.noBlob ? '' : `<path d="${blob}" fill="${bg}" transform="rotate(${rot} 24 24)"/>`) +
      def[1].replace(/var\(--deep,#00000022\)/g, deep) + '</svg>';
  }

  window.HHM_ICONS = { list: I, tints: TINTS, iconSVG, keys: Object.keys(I) };
})();
