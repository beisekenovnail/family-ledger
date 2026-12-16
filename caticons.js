// Hand-drawn category icons (24×24, rounded strokes, a soft tint inside).
// Marks in the drawings: class "f" = soft tint + outline, "fo" = soft tint only,
// "s" = solid, "p" = filled with the circle's own background (cut-outs like doors and paper).
// The icon takes the category's color: a darker shade of its pastel circle.

const RAW = {
  dine: '<circle class="f" cx="12.6" cy="12.2" r="4.6"/><circle cx="12.6" cy="12.2" r="2"/><path d="M4 3.5V8a1.5 1.5 0 0 0 3 0V3.5M5.5 3.5v17M20.5 20.5v-17c-1.8 1-2.8 3-2.8 6.2v2.8h2.8"/>',
  cart: '<path class="f" d="M6.3 8h14.2l-1.6 6.6a1.6 1.6 0 0 1-1.6 1.2H8.8a1.6 1.6 0 0 1-1.6-1.3z"/><path d="M2.8 4.5h2.3l2.1 9.8"/><circle class="s" cx="9" cy="19.6" r="1.3"/><circle class="s" cx="17" cy="19.6" r="1.3"/><path class="f" d="M12.6 8c-.4-2.4.8-4 3.2-4.5.3 2.4-.9 4-3.2 4.5z"/>',
  car: '<path class="f" d="M3.5 12.3l1.9-4A2 2 0 0 1 7.2 7h8.9a2 2 0 0 1 1.6.8l2.6 3.5.9.4a1 1 0 0 1 .6.9v2.9a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1z"/><path d="M5.5 11.5h13M12 7v4.5"/><circle class="p" cx="7.5" cy="16.5" r="2"/><circle class="p" cx="16.5" cy="16.5" r="2"/>',
  taxi: '<path class="f" d="M3.5 13.3l1.9-4A2 2 0 0 1 7.2 8h8.9a2 2 0 0 1 1.6.8l2.6 3.5.9.4a1 1 0 0 1 .6.9v2.9a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1z"/><path d="M5.5 12.5h13M12 8v4.5"/><rect class="s" x="9.5" y="3.5" width="5" height="2.6" rx=".7"/><circle class="p" cx="7.5" cy="17.5" r="2"/><circle class="p" cx="16.5" cy="17.5" r="2"/>',
  house: '<path class="f" d="M4 10.2 12 3.8l8 6.4V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path class="p" d="M9.8 20.5v-5a1 1 0 0 1 1-1h2.4a1 1 0 0 1 1 1v5"/>',
  phone: '<rect class="f" x="4.5" y="3" width="10" height="18" rx="2.4"/><path d="M8.5 6h2"/><circle class="s" cx="9.5" cy="17.6" r=".9"/><path d="M17.6 9.2a4 4 0 0 1 0 5.6M20 6.8a7.4 7.4 0 0 1 0 10.4"/>',
  shirt: '<path class="f" d="M8.6 3.8 3.8 6.4l1.9 4.2 2.3-1.1v10a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-10l2.3 1.1 1.9-4.2-4.8-2.6c-.5 1.6-1.9 2.6-3.6 2.6s-3.1-1-3.6-2.6z"/>',
  cup: '<path class="f" d="M6.5 8.5h11l-1.2 10.9a1.5 1.5 0 0 1-1.5 1.3H9.2a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M5.5 8.5h13M7 8.5l.7-2.2h8.6l.7 2.2M12.5 6.3l1.2-3.8h2.8M7.4 12.5h9.2"/>',
  coffee: '<path class="f" d="M4.5 9.5h12v6a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5z"/><path d="M16.5 11h1.3a2.5 2.5 0 0 1 0 5h-1.6M8 3.5c-.8 1 .8 2 0 3.2M11.5 3.5c-.8 1 .8 2 0 3.2"/>',
  gem: '<path class="f" d="M7 4.5h10l4 5-9 10.5-9-10.5z"/><path d="M3 9.5h18M9.5 4.5 8 9.5l4 10.5 4-10.5-1.5-5"/>',
  medical: '<rect class="f" x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M12 10.5v6M9 13.5h6"/>',
  pill: '<g transform="rotate(-45 13 13)"><rect class="f" x="5" y="9.4" width="16" height="7.2" rx="3.6"/><path class="fo" d="M13 9.4h4.4a3.6 3.6 0 0 1 0 7.2H13z"/><path d="M13 9.4v7.2"/></g><path d="M6.5 3v5M4 5.5h5"/>',
  cheers: '<g transform="rotate(14 8 12)"><path class="f" d="M5.4 4h5.2l-.3 4.6a2.3 2.3 0 0 1-4.6 0z"/><path d="M8 11v7.5M5.8 18.5h4.4"/></g><g transform="rotate(-14 16 12)"><path class="f" d="M13.4 4h5.2l-.3 4.6a2.3 2.3 0 0 1-4.6 0z"/><path d="M16 11v7.5M13.8 18.5h4.4"/></g><path d="M12 1.5v1.6M9.7 2.3l.7 1M14.3 2.3l-.7 1"/>',
  gift: '<path class="f" d="M5 12h14v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19z"/><rect class="f" x="3.5" y="8" width="17" height="4" rx="1"/><path d="M12 8v12.5M12 8c-1.2-3.4-5-4-5-1.7C7 7.8 9.5 8 12 8zm0 0c1.2-3.4 5-4 5-1.7C17 7.8 14.5 8 12 8z"/>',
  giftHeart: '<path class="f" d="M5 12h14v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19z"/><rect class="f" x="3.5" y="8" width="17" height="4" rx="1"/><path d="M12 8v4M12 8c-1.2-3.4-5-4-5-1.7C7 7.8 9.5 8 12 8zm0 0c1.2-3.4 5-4 5-1.7C17 7.8 14.5 8 12 8z"/><path class="s" d="M12 18.8s-2.6-1.5-2.6-3.2a1.3 1.3 0 0 1 2.6-.4 1.3 1.3 0 0 1 2.6.4c0 1.7-2.6 3.2-2.6 3.2z"/>',
  balloons: '<path d="M8.5 12.8c-.3 2.6 2.5 3.8 2.3 7.7M15.8 14.2c.2 2.3-2.6 3.2-2.4 6.3"/><ellipse class="f" cx="8.5" cy="8.3" rx="3.8" ry="4.5"/><ellipse class="f" cx="15.8" cy="10" rx="3.4" ry="4.2"/>',
  book: '<path class="f" d="M12 6.5C10 5 7 4.4 3.5 4.8v13.4c3.5-.4 6.5.2 8.5 1.8 2-1.6 5-2.2 8.5-1.8V4.8C17 4.4 14 5 12 6.5z"/><path d="M12 6.5V20"/>',
  bag: '<path class="f" d="M5.5 8h13l-.9 11.1a1.5 1.5 0 0 1-1.5 1.4H7.9a1.5 1.5 0 0 1-1.5-1.4z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>',
  box: '<path class="f" d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9M7.8 5.5l8.4 4v3"/>',
  bottle: '<path class="f" d="M7.5 10.5h9v8.5a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 19z"/><path d="M10 10.5V8h4v2.5M12 8V4.5H9M7.5 14.5h9"/><circle cx="18.5" cy="5" r="1.3"/><circle cx="20" cy="8.6" r=".8"/>',
  lipstick: '<rect class="f" x="8" y="13" width="8" height="8" rx="1.2"/><path class="f" d="M9.3 13V9.8h5.4V13"/><path class="s" d="M10.3 9.8V5.6L13.7 3v6.8z"/>',
  scissors: '<circle class="f" cx="6.5" cy="17.5" r="2.8"/><circle class="f" cx="6.5" cy="6.5" r="2.8"/><path d="M8.8 8.1 20 17.5M8.8 15.9 20 6.5"/>',
  bed: '<path d="M3 5.5v15M3 16h18v4.5"/><path class="f" d="M10.5 9.5h8A2.5 2.5 0 0 1 21 12v4H10.5z"/><rect class="f" x="4.8" y="11" width="4" height="3" rx="1.3"/>',
  plane: '<path class="f" transform="rotate(45 12 12)" d="M12 2.5c1 0 1.6 1 1.6 2.4v4.4l6.9 4v2l-6.9-2v4.3l2.2 1.7v1.6L12 20l-3.8 1v-1.6l2.2-1.7v-4.3l-6.9 2v-2l6.9-4V4.9c0-1.4.6-2.4 1.6-2.4z"/>',
  suitcase: '<rect class="f" x="4" y="7" width="16" height="12.5" rx="2.5"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M8.5 7v12.5M15.5 7v12.5"/>',
  candy: '<g transform="rotate(-30 12 12)"><path class="f" d="M7.8 12 4 9.3v5.4zM16.2 12 20 9.3v5.4z"/><circle class="f" cx="12" cy="12" r="4.2"/><path d="M10.4 8.3c1.4 2.4 1.4 5 0 7.4M13.6 8.3c1.4 2.4 1.4 5 0 7.4"/></g>',
  mail: '<rect class="f" x="3" y="5.5" width="18" height="13" rx="2.2"/><path d="m3.8 7.2 8.2 6 8.2-6"/>',
  dumbbell: '<path d="M8 12h8"/><rect class="f" x="5" y="6.5" width="3" height="11" rx="1.2"/><rect class="f" x="16" y="6.5" width="3" height="11" rx="1.2"/><rect x="2.5" y="9" width="2.5" height="6" rx="1"/><rect x="19" y="9" width="2.5" height="6" rx="1"/>',
  percent: '<circle class="f" cx="12" cy="12" r="8.5"/><path d="m9 15 6-6"/><circle class="s" cx="9.3" cy="9.3" r="1.1"/><circle class="s" cx="14.7" cy="14.7" r="1.1"/>',
  rings: '<circle cx="9" cy="14.5" r="5"/><circle cx="15" cy="14.5" r="5"/><path class="f" d="M10.4 4.2h3.2l1.5 1.9L12 9 8.9 6.1z"/>',
  bulb: '<path class="f" d="M9 17c0-2.2-3-3.6-3-7.2a6 6 0 0 1 12 0c0 3.6-3 5-3 7.2z"/><path d="M9.2 19.5h5.6M10.3 21.8h3.4M10.5 13l1.5-2 1.5 2"/>',
  gamepad: '<path class="f" d="M7.2 7.5h9.6a4 4 0 0 1 4 4.4l-.5 4.6a2.3 2.3 0 0 1-4 1.3l-1.6-1.8H9.3l-1.6 1.8a2.3 2.3 0 0 1-4-1.3l-.5-4.6a4 4 0 0 1 4-4.4z"/><path d="M8 10.5v3.4M6.3 12.2h3.4"/><circle class="s" cx="15.5" cy="11" r=".9"/><circle class="s" cx="17.3" cy="13" r=".9"/>',
  printer: '<path d="M7 9V3.8h10V9"/><rect class="f" x="3.5" y="9" width="17" height="8" rx="2"/><path class="p" d="M7 14h10v6.2H7z"/><path d="M9.5 17.2h5"/><circle class="s" cx="17" cy="11.6" r=".8"/>',
  subscription: '<circle class="fo" cx="12" cy="12" r="5.3"/><path d="M19.5 12a7.5 7.5 0 0 1-13 5.1M4.5 12a7.5 7.5 0 0 1 13-5.1"/><path d="M17.8 3.4v3.6h-3.6M6.2 20.6V17h3.6"/><path class="s" d="M10.4 9.4v5.2l4.3-2.6z"/>',
  card: '<rect class="f" x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M6.5 15h4"/>',
  ticket: '<path class="f" d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v2a2.5 2.5 0 0 0 0 5v2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5v-2a2.5 2.5 0 0 0 0-5z"/><path d="M14.5 7.5v1.4M14.5 11.3v1.4M14.5 15.1v1.4"/><path class="s" d="m9.2 9.4.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.3z"/>',
  flask: '<path class="fo" d="M7.1 14.2h9.8l2.1 3.3a2 2 0 0 1-1.7 3H6.7a2 2 0 0 1-1.7-3z"/><path d="M9.5 3.5h5M10.2 3.5v5.3L5 17.5a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5.2-8.7V3.5"/><circle class="s" cx="10.5" cy="17.4" r=".8"/><circle class="s" cx="13.6" cy="16.2" r=".6"/>',
  heartBow: '<path class="f" d="M12 20.3s-7.8-4.6-7.8-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.8 2.5c0 5.6-7.8 10.2-7.8 10.2z"/><path class="s" d="M12 7.6 9 5.6v4zM12 7.6l3-2v4z"/>',
  heartStar: '<path class="f" d="M12 20.3s-7.8-4.6-7.8-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.8 2.5c0 5.6-7.8 10.2-7.8 10.2z"/><path d="M19.3 2.3v3.6M17.5 4.1h3.6"/>',
  heart: '<path class="f" d="M12 19.8s-8-4.7-8-10.4A4.4 4.4 0 0 1 12 6.8a4.4 4.4 0 0 1 8 2.6c0 5.7-8 10.4-8 10.4z"/>',
  sofa: '<path class="f" d="M5 11.5v-3A2.5 2.5 0 0 1 7.5 6h9A2.5 2.5 0 0 1 19 8.5v3"/><path class="f" d="M3 12.5a1.5 1.5 0 0 1 3 0V14h12v-1.5a1.5 1.5 0 0 1 3 0V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M5.5 18v2M18.5 18v2"/>',
  noodles: '<path d="M13 10.5 20 3.5M15.6 10.8 21.2 5.6"/><path class="f" d="M3.5 12h17c0 4.4-3.8 8-8.5 8s-8.5-3.6-8.5-8z"/><path d="M7.5 12c0-1.8 1.4-2 1.4-3.8M10.8 12c0-1.8 1.4-2 1.4-3.8"/>',
  shield: '<path class="f" d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  store: '<path class="f" d="M3 9.5 12 4.5l9 5V20H3z"/><path class="p" d="M7 20v-6.5h10V20"/><path d="M7 16.7h10"/>',
  taxDoc: '<path class="f" d="M6.5 3.5H14l4 4v12a1 1 0 0 1-1 1H6.5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z"/><path d="M14 3.5v4h4M9.4 16.4l5-5"/><circle class="s" cx="9.8" cy="11.8" r="1"/><circle class="s" cx="14" cy="16" r="1"/>',
  yurt: '<path class="f" d="M4.5 12.5C6 9 8.7 6.6 12 6c3.3.6 6 3 7.5 6.5z"/><path class="f" d="M4.5 12.5h15V20h-15z"/><path class="p" d="M10.3 20v-4.3h3.4V20"/><path d="M10.6 6h2.8M3 20h18M6.3 15.2l2 2.4M8.3 15.2l-2 2.4M15.7 15.2l2 2.4M17.7 15.2l-2 2.4"/>',
  mosque: '<path class="f" d="M6.5 13c0-2.8 2.4-4.6 5.5-6.5 3.1 1.9 5.5 3.7 5.5 6.5z"/><path d="M12 6.5v-3"/><path class="f" d="M5.5 13h13v7.5h-13z"/><path class="p" d="M10.4 20.5v-3a1.6 1.6 0 0 1 3.2 0v3"/><path d="M21 20.5V10M20 10h2M21 10V7.5M3 20.5V10M2 10h2M3 10V7.5"/>',
  sprout: '<path d="M12 20.5V12M8 20.5h8"/><path class="f" d="M12 12c0-3.7-2.5-6.2-7-6.2 0 3.7 2.5 6.2 7 6.2z"/><path class="f" d="M12 14.5c0-3.2 2.1-5.3 6.3-5.3 0 3.2-2.1 5.3-6.3 5.3z"/>',
  laptop: '<rect class="f" x="5" y="5" width="14" height="10" rx="1.5"/><path d="M4 15h16l1.2 3.5H2.8z"/>',
  charity: '<path class="s" d="M13 10.8s-3.4-2.1-3.4-4.4a1.7 1.7 0 0 1 3.4-.6 1.7 1.7 0 0 1 3.4.6c0 2.3-3.4 4.4-3.4 4.4z"/><path d="M5.5 13.5h3.2c.8 0 1.6.3 2.2.9l.6.6h2.8a1.5 1.5 0 0 1 0 3H10M13.6 18H16l3.7-2.7a1.5 1.5 0 0 1 1.8 2.4L17 21H5.5"/><rect class="f" x="2.5" y="12" width="3" height="9.5" rx=".8"/>',
  cloche: '<path class="f" d="M5.5 16.5a7.5 7.5 0 0 1 15 0z"/><path d="M4 16.5h18M13 9V7.5M11.5 7.5h3M1.5 10.5h3M1 13.5h2.5"/>',
  fuel: '<rect class="f" x="4" y="4" width="10" height="16.5" rx="1.8"/><rect class="p" x="6.3" y="6.5" width="5.4" height="4" rx=".8"/><path d="M2.5 20.5h13M14 9.5h1.8a1.5 1.5 0 0 1 1.5 1.5v5.2a1.4 1.4 0 0 0 2.8 0V8.5l-2.6-3"/>',
  parking: '<rect class="f" x="4" y="3.5" width="16" height="17" rx="3.5"/><path d="M10 16.5v-9h2.8a2.8 2.8 0 0 1 0 5.6H10"/>',
  wrench: '<path class="f" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.4-3.4a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
  hammer: '<g transform="rotate(40 12 12)"><rect class="f" x="10.8" y="8" width="2.4" height="13.5" rx="1.2"/><path class="f" d="M7 4.2A1.2 1.2 0 0 1 8.2 3H17a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H8.2A1.2 1.2 0 0 1 7 6.8z"/></g>',
  send: '<path class="f" d="M21 3 3 10.5l7 2.8 2.8 7z"/><path d="M21 3 10 13.3"/>',
  passport: '<rect class="f" x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10.5" r="3.3"/><path d="M8.7 10.5h6.6M12 7.2c-1 .9-1.4 2-1.4 3.3s.4 2.4 1.4 3.3M12 7.2c1 .9 1.4 2 1.4 3.3s-.4 2.4-1.4 3.3M9 17.2h6"/>',
  briefcase: '<rect class="f" x="3.5" y="7.5" width="17" height="12.5" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/><rect class="p" x="10.5" y="11" width="3" height="3" rx=".8"/>',
  refund: '<circle class="fo" cx="12" cy="12" r="7"/><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.8 3.4v3.7h-3.7"/><path d="M14 9.7c-.4-.7-1.1-1.1-2-1.1-1.2 0-2 .6-2 1.5 0 2.2 4.2 1.2 4.2 3.5 0 .9-.9 1.6-2.2 1.6-1 0-1.8-.4-2.2-1.1M12 7.6v1M12 15.2v1.1"/>',
  cashback: '<rect class="f" x="2.5" y="4.5" width="15" height="10" rx="2"/><path d="M2.5 8h15"/><circle class="f" cx="16.5" cy="16" r="4.5"/><path d="M16.5 18.2v-4.4M14.6 15.6l1.9-1.8 1.9 1.8"/>',
  growth: '<rect class="f" x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="m7 15.5 3.5-3.5 2.5 2.5L17 9.5M14 9.5h3v3"/>',
  clock: '<circle class="f" cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>',
  coins: '<ellipse class="f" cx="11" cy="6.5" rx="6.5" ry="2.5"/><path d="M4.5 6.5v4c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-4M4.5 10.5v4c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-4M4.5 14.5v3c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-3M21 2.5v3.4M19.3 4.2h3.4"/>',
  hongbao: '<rect class="f" x="5.5" y="3" width="13" height="18" rx="2"/><path d="M5.5 8.5c2 1.7 4.2 2.6 6.5 2.6s4.5-.9 6.5-2.6"/><circle class="s" cx="12" cy="11.4" r="1.7"/>',
  parents: '<circle class="f" cx="8" cy="7.5" r="2.7"/><circle class="f" cx="16" cy="7.5" r="2.7"/><path class="f" d="M3.5 19.5v-1.3a4.5 4.5 0 0 1 9 0v1.3z"/><path class="f" d="M11.5 19.5v-1.3a4.5 4.5 0 0 1 9 0v1.3z"/>',
  elder: '<circle class="f" cx="10" cy="6.5" r="2.7"/><path class="f" d="M5.5 20v-4.5a4.5 4.5 0 0 1 9 0V20z"/><path d="M17.5 20.5v-8a1.6 1.6 0 0 1 3.2 0"/>',
  gradcap: '<path class="f" d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c0 1.4 2.5 2.6 5.5 2.6s5.5-1.2 5.5-2.6v-4.4M21.5 9.5v5"/>',
  key: '<circle class="f" cx="8" cy="15.5" r="4.3"/><circle cx="8" cy="15.5" r="1.2"/><path d="M11.1 12.4 19.5 4M16.3 7.2l2.6 2.6M13.9 9.6l2 2"/>',
  tag: '<path class="f" d="M3.5 12V5A1.5 1.5 0 0 1 5 3.5h7l8.6 8.6a1.5 1.5 0 0 1 0 2.1l-7 7a1.5 1.5 0 0 1-2.1 0z"/><circle class="s" cx="8" cy="8" r="1.4"/>',
  sparkle: '<path class="f" d="M11 4c.7 5 3.4 8.3 8 9-4.6.7-7.3 4-8 9-.7-5-3.4-8.3-8-9 4.6-.7 7.3-4 8-9z"/><path d="M19.5 2.5v3.4M17.8 4.2h3.4"/>',
  loveLetter: '<rect class="f" x="3" y="8" width="18" height="12" rx="2.2"/><path d="m3.8 9.7 8.2 6 8.2-6"/><path class="s" d="M12 6.6s-2.4-1.4-2.4-3a1.2 1.2 0 0 1 2.4-.4 1.2 1.2 0 0 1 2.4.4c0 1.6-2.4 3-2.4 3z"/>',
  star: '<path class="f" d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  tags: '<path class="f" d="M3.5 12V5A1.5 1.5 0 0 1 5 3.5h7l8.6 8.6a1.5 1.5 0 0 1 0 2.1l-7 7a1.5 1.5 0 0 1-2.1 0z"/><circle class="s" cx="8" cy="8" r="1.4"/>',
};

// Self-contained SVG (no stylesheet needed, so it also works in the printed report).
const BUILT = {};
const build = (id) => {
  const raw = RAW[id];
  if (!raw) return '';
  return (BUILT[id] ||= raw
    .replace(/ class="fo"/g, ' fill="currentColor" fill-opacity=".2" stroke="none"')
    .replace(/ class="f"/g, ' fill="currentColor" fill-opacity=".2"')
    .replace(/ class="s"/g, ' fill="currentColor"')
    .replace(/ class="p"/g, ' fill="var(--ci-bg, #fff)"'));
};
export const hasIcon = (id) => !!RAW[id];
export const ICON_IDS = Object.keys(RAW).filter((id) => id !== 'tags');
export const svgIcon = (id, cls = 'ci') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${build(id)}</svg>`;

// A deep shade of the pastel circle color, for the drawing itself.
const inkCache = {};
export function inkFor(bg) {
  if (inkCache[bg]) return inkCache[bg];
  const m = /^#?([0-9a-f]{6})$/i.exec(bg || '');
  if (!m) return '#5b5f73';
  const n = parseInt(m[1], 16);
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = Math.round(h * 60 + 360) % 360;
  const l = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const sat = Math.round(Math.min(68, Math.max(18, s * 70)));
  const light = h >= 35 && h <= 75 ? 36 : 42; // yellows read better a little darker
  return (inkCache[bg] = `hsl(${h} ${sat}% ${light}%)`);
}
