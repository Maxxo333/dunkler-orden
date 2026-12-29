(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  $("#year").textContent = new Date().getFullYear();

  /* =========================================================
     DISCORD – nur diese zwei Werte anpassen:
     invite:   dauerhafter Einladungslink (Server → Leute einladen → "Läuft nie ab")
     serverId: Server-ID (Servereinstellungen → Widget → "Server-Widget aktivieren", ID kopieren)
     ========================================================= */
  const DISCORD = {
    invite: "https://discord.gg/zPeMXfE9JZ",
    serverId: "1532845373981196470"
  };

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  $$("a[data-discord], a[href*='discord.gg/']").forEach(a => a.href = DISCORD.invite);
  $("#dcInviteText").textContent = DISCORD.invite.replace(/^https?:\/\//, "");
  $("#dcCopy").addEventListener("click", async e => {
    const btn = e.currentTarget;
    try { await navigator.clipboard.writeText(DISCORD.invite); btn.textContent = "Kopiert"; }
    catch { const r = document.createRange(); r.selectNodeContents($("#dcInviteText")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = "Markiert"; }
    setTimeout(() => btn.textContent = "Kopieren", 1800);
  });

  const DC_DEMO = {
    name: "Der Dunkle Orden", presence_count: 0,
    channels: [{ id: "1", name: "Taverne" }, { id: "2", name: "Unterstadt-Gruppe" }, { id: "3", name: "Weltboss-Raid" }],
    members: [
      { username: "Nachtklinge", status: "online", game: { name: "Diablo IV" }, channel_id: "2" },
      { username: "Knochenfürst", status: "online", game: { name: "Diablo IV" }, channel_id: "2" },
      { username: "Mondhexe", status: "idle", channel_id: "1" },
      { username: "Rostschwur", status: "dnd", game: { name: "Diablo IV" } },
      { username: "Aschenwanderer", status: "online", channel_id: "3" }
    ]
  };
  function renderDiscord(d, demo) {
    $("#dcName").textContent = d.name;
    const members = d.members || [];
    $("#dcOnline").textContent = demo ? "Beispielansicht" : `${d.presence_count ?? members.length} online`;
    $("#dcMembers").innerHTML = members.slice(0, 30).map(m => `
      <div class="dc-member">
        <span class="dc-avatar" data-status="${esc(m.status)}">${m.avatar_url ? `<img src="${esc(m.avatar_url)}" alt="" loading="lazy">` : esc(m.username.charAt(0).toUpperCase())}</span>
        <span class="who"><b>${esc(m.username)}</b>${m.game ? `<small>spielt ${esc(m.game.name)}</small>` : ""}</span>
      </div>`).join("") || `<p class="dc-note">Gerade ist niemand online.</p>`;
    const chans = (d.channels || []).slice(0, 6);
    $("#dcChannelsWrap").hidden = !chans.length;
    $("#dcChannels").innerHTML = chans.map(c => {
      const n = members.filter(m => m.channel_id === c.id).length;
      return `<div class="dc-channel"><span>${esc(c.name)}</span><span>${n ? n + " im Kanal" : "leer"}</span></div>`;
    }).join("");
    if (!demo && DISCORD.invite.includes("DEIN-INVITE") && d.instant_invite) {
      DISCORD.invite = d.instant_invite;
      $$("a[data-discord], a[href*='discord.gg/']").forEach(a => a.href = DISCORD.invite);
      $("#dcInviteText").textContent = DISCORD.invite.replace(/^https?:\/\//, "");
    }
  }
  function dcNote(text, warn) { const n = $("#dcNote"); n.textContent = text; n.classList.toggle("warn", !!warn); }

  if (!DISCORD.serverId) {
    renderDiscord(DC_DEMO, true);
    dcNote("Beispieldaten. Trage im Script unter DISCORD deine Server-ID ein, dann erscheinen hier die echten Mitglieder.", true);
  } else {
    renderDiscord(DC_DEMO, true);
    dcNote("Lade Live-Daten …");
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 8000);
    fetch(`https://discord.com/api/guilds/${encodeURIComponent(DISCORD.serverId)}/widget.json`, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => { renderDiscord(d, false); dcNote("Live-Daten vom Discord-Widget, aktualisiert beim Laden der Seite."); })
      .catch(() => dcNote("Live-Daten nicht erreichbar. Prüfe in Discord: Servereinstellungen → Widget → \"Server-Widget aktivieren\".", true));
  }

  /* ---------- Bild-Platzhalter: fehlende Bilder sichtbar markieren ---------- */
  function watchImages(root = document) {
    $$(".media img", root).forEach(img => {
      const mark = () => img.closest(".media").classList.add("is-missing");
      const ok = () => img.closest(".media").classList.remove("is-missing");
      img.addEventListener("error", mark);
      img.addEventListener("load", ok);
      if (img.complete && img.naturalWidth === 0) mark();
    });
  }

  /* ---------- Mobile Navigation ---------- */
  const toggle = $("#navToggle"), nav = $("#mainNav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
  });
  $$("a", nav).forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false");
  }));

  /* Aktiven Abschnitt in der Navigation markieren */
  const navLinks = $$('.main-nav a[href^="#"]');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["home", "builds", "endgame", "timer", "calculator", "discord"].forEach(id => spy.observe(document.getElementById(id)));

  /* ---------- Klassen-Karten ---------- */
  const CLASS_DATA = [
    { id: "warlock",     name: "Hexenmeister",    build: "Dread Claws", tier: "S", rating: 5, img: "assets/images/class-warlock.jpg", tags: ["Schatten", "Dämonengestalt", "Automatisch"], text: "Dämonische Klauen feuern von selbst, sobald du Stapel der Schattengestalt sammelst. Sehr mobil und zäh, braucht aber viel Ausrüstung." },
    { id: "necro",       name: "Totenbeschwörer", build: "Diener-Armee (Minion)", tier: "S", rating: 5, img: "assets/images/class-necro.jpg", tags: ["Diener", "Knochen", "Einsteiger"], text: "Skelettkrieger, Skelettmagier und Golem kämpfen für dich, Bone Storm schützt dich selbst. Sehr sicher zu spielen und ideal für Einsteiger. Schafft Turm-Stufe 150." },
    { id: "barb",        name: "Barbar",          build: "Hammer der Ahnen", tier: "S", rating: 5, img: "assets/images/class-barb.jpg", tags: ["Nahkampf", "Schlachtrufe", "Krit-Burst"], text: "Ein Schlag, ein Krater: Hammer der Ahnen landet garantierte kritische Riesentreffer. Schlachtrufe machen Gegner verwundbar, Melted Heart und Enigma halten den Barbaren am Leben." },
    { id: "rogue",       name: "Jäger",           build: "Flurry", tier: "S", rating: 5, img: "assets/images/class-rogue.jpg", tags: ["Gift", "Nahkampf", "Mobil"], text: "Schnelle Flurry-Klingenhiebe mit Poison Imbuement. Dance of Knives und Shadow Clone verdoppeln den Schaden, Dash sorgt für Tempo. Schafft Turm-Stufe 150." },
    { id: "sorc",        name: "Zauberer",        build: "Firewall", tier: "S", rating: 5, img: "assets/images/class-sorc.jpg", tags: ["Feuer", "Fernkampf", "Fläche"], text: "Feuerwände und Meteore setzen ganze Gegnerwellen in Brand. Flame Shield, Ice Armor und Teleport halten die Zauberin am Leben. Schafft Turm-Stufe 150." },
    { id: "spirit",      name: "Geistgeborener",  build: "Stinger", tier: "S", rating: 5, img: "assets/images/class-spirit.jpg", tags: ["Tausendfüßler", "Gift", "Nahkampf"], text: "Der Tausendfüßler-Geist mit Stinger und Toxic Skin. Ravager, Thunderspike und Scourge sorgen für massiven Burst. Schafft Turm-Stufe 150." },
    { id: "druid",       name: "Druide",          build: "Shred (Werwolf)", tier: "A", rating: 4, img: "assets/images/class-druid.jpg", tags: ["Werwolf", "Gestaltwandel", "Sturm"], text: "Werwolf-Nahkampf mit Shred, unterstützt von Grizzly Rage, Stone Burst und Lightning Storm. Cyclone Armor schützt vor Treffern. Schafft Turm-Stufe 145." },
    { id: "paladin",     name: "Paladin",         build: "Gesegneter Schild", tier: "S", rating: 5, img: "assets/images/class-paladin.jpg", tags: ["Heilig", "Schild", "Auren"], text: "Der geweihte Schild springt zwischen Gegnern hin und her. Aura des Fanatismus und Aura des Trotzes stärken dich, Festung und Schuldspruch halten die Front. Schafft Turm-Stufe 150." }
  ];
  const grid = $("#classGrid");
  grid.innerHTML = CLASS_DATA.map(c => `
    <article class="class-card frame" data-tier="${c.tier}">
      <svg class="corner tl" aria-hidden="true"><use href="#i-corner"/></svg><svg class="corner br" aria-hidden="true"><use href="#i-corner"/></svg>
      <div class="media">
        <img src="${c.img}" width="800" height="600" loading="lazy" alt="${c.name} in Kampfpose – Titelbild für den ${c.build}-Build">
        <span class="ph-label"><svg aria-hidden="true"><use href="#i-image"/></svg></span>
        <span class="tier" data-tier="${c.tier}" title="${c.tier}-Tier">${c.tier}</span>
      </div>
      <div class="class-body">
        <div class="class-title">
          <span class="class-icon"><svg aria-hidden="true"><use href="#c-${c.id}"/></svg></span>
          <div><h3>${c.name}</h3><small>${c.build}</small></div>
        </div>
        <div class="class-meta">${c.tags.map(t => `<span class="tag">${t}</span>`).join("")}</div>
        <p>${c.text}</p>
        <div class="class-foot">
          <span class="rating" aria-label="Endgame-Stärke ${c.rating} von 5">${[1,2,3,4,5].map(i => `<i class="${i <= c.rating ? "on" : ""}"></i>`).join("")}</span>
          <a class="btn btn--ghost btn--sm" href="#guide-${c.id}">Guide öffnen <svg aria-hidden="true"><use href="#i-arrow"/></svg></a>
        </div>
      </div>
    </article>`).join("");

  $$(".filter-bar .chip").forEach(chip => chip.addEventListener("click", () => {
    const f = chip.dataset.filter;
    $$(".filter-bar .chip").forEach(c => c.setAttribute("aria-pressed", c === chip));
    $$(".class-card", grid).forEach(card => { card.hidden = f !== "all" && card.dataset.tier !== f; });
  }));
  /* ---------- Eigene Guide-Ansicht (#guide-<klasse>) ---------- */
  const GUIDES = {
    warlock: {"season": 16, "skills": ["Dread Claws", "Metamorphosis: Terror Demon", "Command Laalish", "Sigil of Subversion", "Dark Prison", "Rampage: Abyssal Titan"], "main": "Dread Claws", "icons": {"Dread Claws": "fist:violet", "Metamorphosis: Terror Demon": "demon:violet", "Command Laalish": "horns:violet", "Sigil of Subversion": "aura:violet", "Dark Prison": "chain", "Rampage: Abyssal Titan": "rage:violet"}, "steps": ["Wirke Metamorphosis, sobald sie bereit ist. Mit Endgame-Ausrüstung bleibt die Dämonengestalt dauerhaft aktiv.", "Nutze Dark Prison nach jeder Abklingzeit zum Überleben und Sigil of Subversion, um Boni und Schattenstapel zu starten.", "Weiche herum: Deine Stiefel machen daraus Nether Step. So wechselst du zwischen den Gruppen und entkommst Gefahren.", "Bei zähen Gegnern rufst du Command Laalish (macht verwundbar) und wirfst Rampage: Abyssal Titan auf Elitegruppen.", "Dread Claws feuert durch Litany of Sable von selbst. Zusätzlich kannst du sie von Hand wirken."], "plus": ["Schaden läuft weitgehend automatisch", "Sehr hohe Überlebensfähigkeit", "Extrem mobil"], "minus": ["Stark von der Ausrüstung abhängig", "Langsamer Start", "Mechanik anfangs kompliziert"], "gear": {"Helm": {"name": "Rictus of Terror", "type": "mythic", "stats": ["Willenskraft", "Rüstung", "Abklingzeitreduktion", "Ränge auf Abgrund-Fertigkeiten (zuerst meisterwerken)", "Maximales Leben"], "greater": [], "effect": "Gibt die Boni der Unergründlichen Scherbe gratis, so bleibt Platz für die Blasphemische Scherbe."}, "Brustrüstung": {"name": "Diabolical Armor", "type": "legendary", "stats": ["Willenskraft (zuerst meisterwerken)", "Maximales Leben", "Rüstung", "Zornregeneration", "Schattenresistenz"], "greater": []}, "Handschuhe": {"name": "Fists of Fate", "type": "mythic", "stats": ["Willenskraft", "Kritischer Trefferschaden (zuerst meisterwerken)", "Verwundbar-Schaden", "Schattenschaden", "Kritische Trefferchance"], "greater": []}, "Hose": {"name": "Nefarious Aspect", "type": "legendary", "stats": ["Willenskraft (zuerst meisterwerken)", "Maximales Leben", "Rüstung", "Zornregeneration", "Alle Widerstände"], "greater": [], "effect": "Wandelt direkten Schaden in Schattenschaden um. Stapele deshalb Schattenresistenz."}, "Stiefel": {"name": "Footfalls of the Waning World", "type": "mythic", "stats": ["Willenskraft", "Bewegungsgeschwindigkeit", "Angriffe verkürzen die Ausweich-Abklingzeit (zuerst meisterwerken)", "Maximales Leben", "Ausweichladungen"], "greater": [], "effect": "Ausweichen wird zu Nether Step, der Skill braucht keinen Platz in der Leiste."}, "Amulett": {"name": "Ominous Aspect (mit Exploiter's)", "type": "legendary", "stats": ["Kritische Trefferchance", "Kritischer Trefferschaden (zuerst meisterwerken)", "Verwundbar-Schaden", "Schattenschaden", "Ränge auf alle Fertigkeiten"], "greater": []}, "Ring 1": {"name": "Aspect of Inner Calm", "type": "legendary", "stats": ["Kritische Trefferchance", "Kritischer Trefferschaden (zuerst meisterwerken)", "Verwundbar-Schaden", "Schattenschaden", "Maximales Leben"], "greater": []}, "Ring 2": {"name": "Fathomless Dark", "type": "legendary", "stats": ["Kritische Trefferchance", "Kritischer Trefferschaden (zuerst meisterwerken)", "Verwundbar-Schaden", "Schattenschaden", "Maximales Leben"], "greater": []}, "Waffe": {"name": "Litany of Sable", "type": "mythic", "stats": ["Waffenschaden (zuerst meisterwerken)", "Maximales Leben", "Kritischer Trefferschaden", "Ränge auf Dread Claws", "Schattenschaden"], "greater": [], "effect": "Feuert automatisch mehrere Dread Claws, sobald du Stapel der Schattengestalt erhältst."}, "Nebenhand": {"name": "Duelist's Aspect", "type": "legendary", "stats": ["Waffenschaden", "Kritische Trefferchance", "Kritischer Trefferschaden", "Abklingzeitreduktion (zuerst meisterwerken)", "Schattenschaden"], "greater": []}}, "gearNote": "Nach dem Maxroll-Guide „Dread Claws Warlock“ (Endgame) von MacroBioBoi, Season 16, Stand 10.12.2026. Gezeigt sind die wichtigsten Werte je Teil. Gegenstands- und Skillnamen auf Englisch wie im Guide.", "seal": {"core": {"name": "Seal of the Diamond Mind", "note": "Erlaubt zwei verschiedene 5er-Setboni"}, "charms": [{"short": "Hellfire", "sub": "Torch", "type": "unique", "full": "Hellfire Torch", "desc": "Zählt als +1 für Harash's Shadow, erlaubt einen weiteren einzigartigen Zauber"}, {"short": "Night", "sub": "Terror", "type": "unique", "full": "Night Terror", "desc": "Größter Schadenszuwachs, doppelt stark in Tarnung"}, {"short": "Fer", "sub": "Nameless", "type": "set", "full": "Fer of the Nameless", "desc": "Set-Teil The Nameless"}, {"short": "Berú", "sub": "Nameless", "type": "set", "full": "Berú of the Nameless", "desc": "Set-Teil The Nameless"}, {"short": "Linta", "sub": "Nameless", "type": "set", "full": "Linta of the Nameless", "desc": "Set-Teil The Nameless"}, {"short": "Berú", "sub": "Harash", "type": "set", "full": "Berú of Harash's Shadow", "desc": "Set-Teil Harash's Shadow (stärkstes Set für diesen Build)"}], "sealAffixes": ["Kritische Trefferchance", "Harash: Schattenschaden", "Harash: Schaden der Abgrund-Fertigkeiten"], "charmAffixes": [{"name": "Ränge auf Abgrund-Fertigkeiten", "tag": "Wichtigster Wert", "note": "Auf möglichst vielen Zaubern suchen."}, {"name": "Widerstände", "note": "Zuerst Schatten, dann die Elemente, die dein Schmuck nicht abdeckt."}, {"name": "Alternativen", "note": "Dämonenkunde, alle Attribute, maximales Leben oder maximale Ressource."}]}, "runes": [["Igni", "Lac"], ["Bac", "Gar"]], "intro": "Litany of Sable macht aus jeder Quelle von Schattengestalt kostenlose Dread-Claws-Geschosse. Je mehr Stapel pro Sekunde, desto höher der Schaden. Am Ende teleportierst du fast nur noch durch die Gegner, während sie von selbst fallen.", "required": ["Litany of Sable", "Footfalls of the Waning World", "5er-Bonus von Harash's Shadow (1 Set-Zauber, Hellfire Torch und +1-Set-Werte auf dem Schmuck) und 3 Teile The Nameless", "Genug Abklingzeitreduktion: Metamorphosis unter 24 Sek."], "options": ["Ziele: etwa 75 % kritische Trefferchance und über 12.000 Schattenresistenz.", "Statt Gar gehen Que oder Mot für mehr Überleben.", "Söldner: Raheir fest angeheuert, Aldkin als Verstärkung.", "Glyphen leveln: Abyssal, Zerstörung (Destruction), Dämonologe (Demonologist), Drahtzieher (Mastermind), Ungebunden (Unbound)."], "tree": [{"cat": "Kern", "skills": [{"name": "Dread Claws", "icon": "fist", "pts": 15, "max": 15, "ups": [{"n": "Ambush", "d": "50 % mehr Schaden beim ersten Klauenhieb je Gegner. Aus der Tarnung gilt das für alle Klauen."}, {"n": "Damage", "d": "Jede Sekunde 20 % mehr Schaden für die nächsten Dread Claws, bis 100 %."}, {"n": "Enveloping Terror", "d": "Die Klauen erscheinen rund um dich und verbrauchen dafür Schattengestalt.", "key": true}], "main": true}]}, {"cat": "Defensiv", "skills": [{"name": "Nether Step", "icon": "step", "pts": 8, "max": 15, "ups": [{"n": "Damage Reduction", "d": "60 % Schadensreduktion, die mit dem Tempobonus abklingt."}, {"n": "Movement Speed", "d": "Der Tempobonus hält 50 % länger."}, {"n": "Perpetual Darkness", "d": "Zwei zusätzliche Aufladungen und laufend Stapel der Schattengestalt.", "key": true}]}, {"name": "Dark Prison", "icon": "chain", "pts": 1, "max": 15, "ups": [{"n": "Fortify", "d": "Treffer im Verlies stählen dich."}, {"n": "Weaken", "d": "Gegner im Verlies sind geschwächt."}, {"n": "Chain Aura", "d": "Wird zur Höllenfeuerfertigkeit und legt eine Aura aus Feuerketten um dich.", "key": true}]}]}, {"cat": "Siegel", "skills": [{"name": "Sigil of Subversion", "icon": "aura", "pts": 1, "max": 15, "ups": [{"n": "Movement Speed", "d": "20 % mehr Tempo auf den Schattenspuren."}, {"n": "Slow", "d": "Die Spuren verlangsamen Gegner um 75 %."}, {"n": "Seekers", "d": "Die Spuren teleportieren Gegner (keine Bosse) zurück in den Ritualkreis.", "key": true}]}, {"name": "Sigil of Summons", "icon": "horns", "pts": 15, "max": 15, "ups": [{"n": "Stronger Summons", "d": "25 % mehr Schaden, dafür 25 % mehr Tötungen je Beschwörung."}, {"n": "Damage", "d": "Gegner im Siegel erleiden 25 % mehr Schaden durch niedere Dämonen."}, {"n": "Summon Succubus", "d": "Wird zur Abgrundfertigkeit und beschwört bis zu 2 dunkle Sukkubi.", "key": true}]}]}, {"cat": "Siegel des Chaos", "skills": [{"name": "Sigil of Chaos", "icon": "bomb", "pts": 1, "max": 15, "ups": [{"n": "Chain Reaction", "d": "20 % Chance, dass der Effekt erneut auslöst."}, {"n": "Volatility Duration", "d": "Unberechenbarkeit hält 10 Sek. nach Verlassen des Bereichs."}, {"n": "Sigil of Smoke", "d": "Wird zur Abgrundfertigkeit: Tötungen senden Rauchranken aus.", "key": true}]}]}, {"cat": "Erzteufel", "skills": [{"name": "Rampage", "icon": "rage", "pts": 10, "max": 15, "ups": [{"n": "Lesser Demon Wrath", "d": "Nach dem Wirken erzeugen niedere Dämonenfertigkeiten Zorn."}, {"n": "Elite Hit Chance", "d": "Höhere Chance auf den Treffereffekt gegen Elitegegner."}, {"n": "Abyssal Titan", "d": "Beschwört einen größeren Abgrunddämon.", "key": true}]}]}, {"cat": "Ultimativ", "skills": [{"name": "Metamorphosis", "icon": "demon", "pts": 8, "max": 15, "ups": [{"n": "Damage Scaling", "d": "Zusätzliches maximales Leben erhöht den Schaden großer Dämonenfertigkeiten."}, {"n": "Stagger Bar", "d": "Macht dich unaufhaltsam, Kontrollverlust füllt stattdessen eine Taumelleiste."}, {"n": "Terror Demon", "d": "Wird zur Abgrundfertigkeit, ersetzt keine Skills und hält zeitlich begrenzt.", "key": true}]}]}], "treeNote": "Punkte und Verbesserungen aus dem Endgame-Profil im Maxroll-Planer (MacroBioBoi, Stand 10.12.2026), 83 Punkte.", "paragon": {"points": null, "boards": [{"name": "Start", "glyph": "Abyssal", "col": 1, "row": 2, "grid": ["          O          ", "         .OO         ", "         . O         ", "        .B B.        ", "       ..Y Y..       ", "      .OBB BBOO      ", "     OOO..GOOO..     ", "      .O.OO.O..      ", "       OOO..O.       ", "        O. OO        ", "        BO .B        ", "       .YB BY.       ", "        .   B        ", "        ..OOO        ", "         ...         ", "                     ", "                     ", "                     ", "                     ", "                     ", "                     "], "gpos": [10, 6], "d": "Hier beginnt jeder Hexenmeister.", "start": true, "en": "Englisch: Brett Start, Glyphe Abyssal"}, {"name": "Überdenken", "glyph": "Zerstörung", "col": 1, "row": 1, "grid": ["          .          ", "         .....       ", "         .. ...      ", "         .. ... .L   ", "         .. ..BBOO   ", "        ...  .BYB    ", "       YBOO ... BOO  ", "     .BBB O ... ..OO ", "    ...B  O.... ...O ", "    ....  BB.      O ", ".......  BYBOOOOOOOOO", " ....   ..B   O..... ", "   ..OOO..   BB.     ", "  .O...OO  OBBY      ", " BBO. OO. OO..       ", ".BY .G OO O...       ", " OBBOO.O..O..        ", "  .OB .OOOO          ", "   OBYBO .O          ", "    .B.  .O          ", "     O    O          "], "gpos": [5, 15], "d": "Legendärer Knoten: Abgrundfertigkeiten treffen kontrollierte Gegner viel härter, Elitegegner noch stärker.", "en": "Englisch: Brett Overmind, Glyphe Destruction"}, {"name": "Dämonische Nadeln", "glyph": "Dämonologe", "col": 2, "row": 1, "grid": ["          .          ", "         ..          ", "      . .....        ", "     BYB... .        ", "      .BO   ..BB     ", "       .O   OOBY     ", "       .OOOOO. BB    ", "        O   O ...    ", "       .B. .O......  ", "      O.Y. LO .   .  ", "OOOO. OOB..   .  ....", " . OO..O..... .  ... ", " .. O..OGOBYBOOOOO.  ", " ...OO. O.OB. ..BB   ", "   . O OO..O    .Y.  ", "   B.OOOOO       B   ", "   BBO ..OO          ", "   YBB.. .O          ", "       .. O          ", "       ...O          ", "          O          "], "gpos": [8, 12], "d": "Legendärer Knoten: Dämonenkunde-Treffer erhöhen deinen Schaden gegen das Ziel dauerhaft und stapelnd.", "en": "Englisch: Brett Demonic Spicules, Glyphe Demonologist"}, {"name": "Herrschaft", "glyph": "Drahtzieher", "col": 2, "row": 2, "grid": ["          O          ", "       OOOO...       ", "       O  O  .       ", "       O.O .O.       ", "       B.O..BB       ", "      .YBOOOBY.      ", "     OBB..G..BB.     ", "      .O.OO.OO.      ", " ....OOO.   O...OOO. ", " .. .B .. . O. .B O. ", "... YB  .OO.O  BY OOO", " .. .B....OOOOOB. .. ", " ........ O O....... ", "        . L O        ", "      B.. O OBB      ", "      BYOOO..YB      ", "      B......BB      ", "        .   .        ", "        .. ..        ", "        .....        ", "          .          "], "gpos": [10, 6], "d": "Legendärer Knoten: Beschwörst du mit Dominanz, sinken die Zornkosten der Dämonenkunde und dein Schaden steigt 20 Sek. lang.", "en": "Englisch: Brett Dominion, Glyphe Mastermind"}, {"name": "Dynamismus", "glyph": "Ungebunden", "col": 3, "row": 2, "grid": ["          .          ", "         ...         ", "        .. ..        ", "        .. ..        ", "      YBB. .BBY      ", "      B.     .B      ", "      B.. L ..B      ", "      OOOOOOOOO      ", "      O.  .  ..      ", "      O .. B. .      ", "OOOOOOOBYB BYB.......", " .  . .BB.OOBB. .  . ", " .. . ..OOG..OO . .. ", " .. .... ... .O.. .. ", " .............OOBBB. ", "  ...   .....   .Y.  ", "         ...         ", "         ...         ", "         . .         ", "         ...         ", "          .          "], "gpos": [10, 12], "d": "Legendärer Knoten: In Dämonengestalt gibt jeder Punkt Dominanz mehr Dämonenkunde-Schaden.", "en": "Englisch: Brett Dynamism, Glyphe Unbound"}], "tips": ["Glyphen zuerst leveln: Abyssal, Zerstörung (Destruction), Dämonologe (Demonologist), Drahtzieher (Mastermind), Ungebunden (Unbound)."], "note": "Bretter, Knoten und Glyphen aus dem Maxroll-Planer (Stand „Lvl 150 All points“)."}, "merc": {"img": {"hired": "assets/images/merc-warlock-2.png", "reinf": "assets/images/merc-aldkin.svg", "skill": "assets/images/merc-languish.svg", "opp": "assets/images/merc-claws.svg"}, "hired": {"name": "Raheir", "title": "Der Schildträger", "d": "Schützt dich mit Bastion und gibt Widerstände. Das hilft besonders deiner Schadensreduktion."}, "reinf": {"name": "Aldkin", "title": "Das verfluchte Kind", "d": "Springt als Verstärkung ein und senkt den Schaden der Gegner in seinem Bereich."}, "skill": {"name": "Field of Languish", "d": "Gegner im Feld sind 40 % langsamer und verursachen 20 % weniger Schaden."}, "opp": {"name": "Dread Claws", "d": "Aldkin springt ein, wenn du Dread Claws wirkst."}, "tree": {"root": {"n": "Raheir", "d": "Schildträger, dein fest angeheuerter Söldner.", "ic": "root"}, "cores": [{"n": "Shield Charge", "d": "Raheir stürmt nach vorn und verursacht Schaden.", "ic": "slam", "pas": [{"n": "Raheir's Guard", "d": "Gibt dir 15 % Rüstung.", "ic": "aegis"}, {"n": "Vanguard", "d": "Verlangsamt umstehende Gegner um 40 %.", "ic": "tower"}], "ics": [{"n": "Provoke", "d": "Verspottet Gegner um dich 5 Sek. lang.", "ic": "face", "sub": [{"n": "Mocking Lure", "d": "15 % mehr Schaden gegen verspottete Gegner.", "ic": "skull"}, {"n": "Iron Wolf's Ward", "d": "Stößt Gegner zurück und verspottet sie.", "ic": "wolf"}]}, {"n": "Crater", "d": "Schlägt dreimal auf den Boden.", "ic": "crater", "sub": [{"n": "Iron Wolf's Call", "d": "Verstärkt deine nächsten 4 Kernfertigkeiten.", "ic": "wolf"}, {"n": "Sundering Shield", "d": "Letzter Einschlag viel stärker, macht verwundbar.", "ic": "shard"}]}]}, {"n": "Ground Slam", "d": "Schlägt auf den Boden, verursacht Schaden und verlangsamt.", "ic": "slam", "pas": [{"n": "Raheir's Aegis", "d": "Gibt dir 15 % Widerstand gegen alle Elemente.", "ic": "aegis", "on": true}, {"n": "Draw Fire", "d": "Beim Heiltrank verspottet Raheir Gegner.", "ic": "flame"}], "ics": [{"n": "Bastion", "d": "Fängt 90 % des Schadens an Verbündeten in der Nähe ab.", "ic": "bastion", "sub": [{"n": "Inspiration", "d": "Gegner unter Ground Slam erleiden mehr Schaden, Verbündete im Bastion teilen mehr aus.", "ic": "star", "on": true}, {"n": "Iron Wolf's Virtue", "d": "Heilt dich um 25 % deines Lebens.", "ic": "heart"}], "on": true}, {"n": "Shield Throw", "d": "Wirft den Schild und verspottet.", "ic": "throw", "sub": [{"n": "Iron Wolf's Arrival", "d": "Wirkt zusätzlich Ground Slam und Shield Throw.", "ic": "wolf"}, {"n": "Consecrated Shield", "d": "Der Schildwurf weiht Gegner.", "ic": "cross"}]}], "on": true}]}, "note": "Gewählte Knoten aus dem Maxroll-Planer, Endgame-Profil."}, "war": [{"act": "Grundtaktik", "ic": "gate", "nodes": [{"n": "Helltide (2×)", "d": "Mehr Höllenflut-Knoten."}, {"n": "Nightmare Dungeons (3×)", "d": "Mehr Albtraum-Dungeon-Knoten."}, {"n": "Gem Rewards (3×)", "d": "Öfter Edelsteine als Belohnung."}, {"n": "Escalation Dungeons", "d": "Öfter Eskalations-Dungeons."}, {"n": "Greater Helltide", "d": "Öfter Große Höllenfluten."}]}, {"act": "Flüstern", "ic": "wisp", "nodes": [{"n": "Tree of Plenty", "d": "Vierte Truhe zur Auswahl."}, {"n": "Resplendent Favor", "d": "Truhen können einen Strahlenden Funken enthalten."}, {"n": "Grim Retribution", "d": "Flüstern können Hinterhalte auslösen."}, {"n": "Colossal Foe", "d": "Hinterhalte enthalten manchmal Bosse."}, {"n": "Wisdom of Whispers", "d": "50 % mehr Erfahrungskugeln in Truhen."}, {"n": "Chaotic Favor", "d": "Kleine Chance auf eine Chaos-Sammlung."}]}, {"act": "Albtraum-Dungeons", "ic": "door", "nodes": [{"n": "Branching Pathways", "d": "Zusätzliche Wege in der Eskalation."}, {"n": "Fearless Conviction", "d": "Elite-Tötungen stärken dich."}, {"n": "Nemesis", "d": "Schreine locken bis zu 7 Elitegegner an."}, {"n": "Gauntlet", "d": "Bonus beim Töten unter Schrein-Wirkung."}, {"n": "Waking Spoils", "d": "Extra-Truhe nach dem Abschluss."}, {"n": "Dread Revival", "d": "Bosse können wiederauferstehen."}, {"n": "Recurring Nightmare", "d": "Stärkere Bosse mit Zusatzchance."}]}, {"act": "Höllenflut", "ic": "flame", "nodes": [{"n": "Hell's Prize", "d": "Neue Belohnungstruhen."}, {"n": "Fall of the Fell", "d": "Doppelt so oft Vorboten."}, {"n": "Hellmouth", "d": "Höllenwürmer lösen Zusatzereignisse aus."}, {"n": "Wretched Vermin", "d": "Häufige Angriffe dämonischer Ratten."}, {"n": "Ashes to Ashes", "d": "Tod kostet alle Glutfragmente, bringt dafür Boni."}, {"n": "Tainted Shrines", "d": "Doppelte Ausbeute unter Schrein-Wirkung."}, {"n": "Writhe and Rot", "d": "Höllenwürmer spucken stärkere Maden."}]}, {"act": "Kurast-Unterstadt", "ic": "gate", "nodes": [{"n": "Endless Swarm", "d": "Invasionsportale mit Einstimmung."}, {"n": "Last Gasp", "d": "Weniger Zeit aus Gegnern, dafür Belohnung."}, {"n": "Initiative", "d": "Zeitbonus beim Fund des Bezirksbosses."}, {"n": "Jade Epiphany", "d": "Erfahrungskugeln bei neuer Einstimmungsstufe."}, {"n": "Unfortunate Souls", "d": "Irrlichter aus Invasionsportalen."}, {"n": "Gutter Filth", "d": "Leuchtfeuer können ein Portal öffnen."}, {"n": "Thief's Gambit", "d": "Mehr Tribut-Belohnung mit Initiative."}]}, {"act": "Versteckbosse", "ic": "skull", "nodes": [{"n": "Lair of Plenty", "d": "Stärkere Bosse, eine Truhe mehr."}, {"n": "Two by Two", "d": "Chance auf ein weiteres Portal."}, {"n": "Exotic Armory", "d": "Ein zusätzlicher einzigartiger Gegenstand."}, {"n": "Greater Nemesis", "d": "Chance auf ein Nemesis-Portal."}, {"n": "Lair of Runes", "d": "Höhere Chance auf Runen."}, {"n": "Out of the Cold", "d": "Das Ungeheuer im Eis kann erscheinen."}, {"n": "Dog of Astaroth", "d": "Das Amalgam des Zorns kann erscheinen."}]}, {"act": "Infernale Horden", "ic": "horde", "nodes": [{"n": "Exalted Council", "d": "Stärkerer Rat mit mehr Beute."}, {"n": "Council Coffers", "d": "Talisman-Truhe nach Ratskämpfen."}, {"n": "Method and Madness", "d": "Passendere Opfergaben."}, {"n": "Impending Doom", "d": "Äther-Ereignisse kurz vor Wellenende."}, {"n": "The Black Pact", "d": "Altar zwischen den Wellen."}, {"n": "Total Chaos", "d": "Mehr Chaoswellen, eine Opfergabe weniger."}, {"n": "Bedlam", "d": "Mehr Äther in Chaoswellen."}]}, {"act": "Die Grube", "ic": "pit", "nodes": [{"n": "Choron's Haste", "d": "Neues Tempo-Ziel."}, {"n": "Heart of Stone", "d": "Zerbrechliches Relikt tragen."}, {"n": "Choron's Blessing", "d": "Eine Glyphen-Aufwertungschance mehr."}, {"n": "Pit Butcher", "d": "Der Schlächter kann auftauchen."}, {"n": "Cursed Merchant", "d": "Handwerkersteine und Händler."}, {"n": "Cursed Offerings", "d": "Verfluchte Maschinen erscheinen."}, {"n": "Choron's Wager", "d": "Wette mit Handwerkersteinen."}]}, {"act": "Tyraels Gaben (saisonal)", "ic": "wisp", "nodes": [{"n": "Material Desires (3×)", "d": "Mehr Würfel-Materialien."}, {"n": "Scent of Gold", "d": "Mehr Gold."}, {"n": "Legendary Luck", "d": "Mehr legendäre Funde."}, {"n": "Blessed Antiquities (25×)", "d": "Händler führt öfter Uralt-Archetypen."}, {"n": "Lessons in Victory (25×)", "d": "Mehr Erfahrung."}, {"n": "Two for One (25×)", "d": "Chance auf zweiten Gegenstand beim Kauf."}, {"n": "Forgotten and Found (25×)", "d": "Mehr Vergessene Seelen."}, {"n": "Exquisite Item", "d": "Garantiertes Uralt-Angebot beim Händler."}, {"n": "Word of Power (3×)", "d": "Benötigt Vessel of Hatred."}, {"n": "Merchant of Mystery", "d": "Neuer Händler für Archetyp-Truhen."}, {"n": "Magic in the Metal", "d": "Einzigartige Teile geben Wiederherstellungsrollen."}, {"n": "Trash for Treasure", "d": "Günstigere Umwandlung beim Alchemisten."}, {"n": "Eye for Obducite (3×)", "d": "Mehr Obduzit."}, {"n": "Crown Jewel (3×)", "d": "Saisonaler Bonus."}, {"n": "Diamonds in the Dirt (3×)", "d": "Mehr Edelsteinfragmente."}, {"n": "Tempered Expectations (3×)", "d": "Mehr Wiederherstellungsrollen."}, {"n": "Premium Purveyor", "d": "Kuriositätenhändler teurer, dafür Uralt-Teile."}, {"n": "Curious Addition", "d": "Neuer Eintrag beim Kuriositätenhändler."}, {"n": "Legendary Addition (3×)", "d": "Saisonaler Bonus."}, {"n": "Distinctive Addition (3×)", "d": "Saisonaler Bonus."}]}], "warNote": "Kriegspläne aus dem Maxroll-Planer, Endgame-Profil."},
    necro: { skills: ["Sever","Bone Storm","Golem","Corpse Tendrils","Skeleton Warrior","Skeleton Mage"], main: "Skeleton Warrior",
      steps: ["Skelettkrieger, Skelettmagier und Golem sind immer aktiv und machen den Großteil deines Schadens.","Corpse Tendrils zieht Gegner zusammen, damit deine Armee sie gebündelt trifft.","Sever setzt zusätzlichen Schaden, während die Diener kämpfen.","Bone Storm schützt dich, wenn es eng wird."],
      plus: ["Sehr sicher zu spielen","Ideal für Einsteiger","Schafft Turm-Stufe 150"], minus: ["Diener brauchen kurz Zeit, um anzugreifen","Weniger direkte Kontrolle über den Schaden"] },
    barb: {"skills": ["Hammer der Ahnen", "Kriegsschrei", "Herausfordernder Ruf", "Sammelruf", "Zorn des Berserkers", "Eisenhaut"], "main": "Hammer der Ahnen", "icons": {"Hammer der Ahnen": "hammer:violet", "Kriegsschrei": "skulls:fire", "Herausfordernder Ruf": "horns:teal", "Sammelruf": "shout:teal", "Zorn des Berserkers": "rage:fire", "Eisenhaut": "fist:gold"}, "technique": {"name": "Stangenwaffe (Polearm)", "icon": "polearm:steel", "desc": "x15 % mehr Glückstrefferchance und x15 % mehr Schaden, solange du gesund bist."}, "intro": "Hammer der Ahnen landet einzelne, riesige Treffer („Big Bonks“). Der Ring des Roten Furors macht den Hammer nach 30 ausgegebener Wut zum garantierten kritischen Treffer, Fists of Fate und The Furnace treiben den Schaden gegen Elitegegner und Bosse in die Höhe. Melted Heart of Selig lässt Schaden zuerst auf deine Wut gehen, Enigma macht dein Ausweichen zum Teleport.", "steps": ["Zorn des Berserkers zünden: Du bist Berserker, unaufhaltsam und erhältst jede Sekunde 1 Stapel Übermacht.", "Vor jedem Pack und Boss Kriegsschrei und Herausfordernder Ruf: Gegner werden verwundbar, verspottet und verbrennen.", "Sammelruf hält dich gestärkt (wichtig für den Crushing Aspect) und erhöht die Ressourcenerzeugung um x40 %.", "Erst Wut ausgeben, dann Hammer der Ahnen schlagen: Nach 30 ausgegebener Wut ist der nächste Hammer ein garantierter kritischer Treffer.", "Zwischen den Waffen wechseln, um Übermacht-Stapel zu sammeln (Earthstriker's Aspect). Eisenhaut bei Gefahr für Barriere und Unaufhaltsamkeit."], "plus": ["Riesige Einzeltreffer gegen Bosse", "Sehr stark gegen Elitegegner (The Furnace)", "Teleport-Ausweichen durch Enigma"], "minus": ["Viele Mythische Gegenstände nötig", "Schaden schwankt durch Fists of Fate", "Ruf-Rotation will geübt sein"], "required": ["Ring of Red Furor", "Fists of Fate", "Melted Heart of Selig", "3 Teile Berserker's Crucible + Seal of the Diamond Mind"], "tree": [{"cat": "Kern", "skills": [{"name": "Hammer der Ahnen", "icon": "hammer", "pts": 15, "max": 15, "main": true, "ups": [{"n": "Größe und Schaden", "d": "+25 % Größe und x20 % mehr Schaden."}, {"n": "Übermacht", "d": "x20 % mehr Schaden, wenn du Übermacht hast."}, {"n": "Explosiv", "key": true, "d": "Der Hammer bebt nach außen und verursacht zusätzlich 714 % Schaden."}]}]}, {"cat": "Kampf", "skills": [{"name": "Kriegsschrei", "icon": "skulls", "pts": 15, "max": 15, "ups": [{"n": "Verwundbar", "d": "Gegner in der Nähe werden 4 Sek. verwundbar."}, {"n": "Wildheit", "d": "Gibt 2 Stapel Wildheit."}, {"n": "Mächtiges Gebrüll", "key": true, "d": "Schadensbonus +10 %, Verbündete erhalten den vollen Effekt und du wirst 4 Sek. Berserker."}]}]}, {"cat": "Defensiv", "skills": [{"name": "Sammelruf", "icon": "shout", "pts": 15, "max": 15, "ups": [{"n": "Stählung", "d": "Stählt dich beim Wirken um 15 % deines maximalen Lebens. Wichtig für Crushing Aspect und Warbringer."}, {"n": "Wirksamkeit", "d": "+20 % Wirkung plus 5 % pro betroffenem Verbündeten (max. 20 %)."}, {"n": "Dröhnend", "key": true, "d": "x40 % Ressourcenerzeugung und zusätzlich x10 % Bewegungsgeschwindigkeit."}]}, {"name": "Herausfordernder Ruf", "icon": "horns", "pts": 4, "max": 15, "note": "Nur 4 Punkte: Es geht um die Verbesserungen, nicht um die Ränge.", "ups": [{"n": "Schwächen", "d": "Verspottete Gegner werden geschwächt."}, {"n": "Schadensbonus", "d": "Die ersten 5 verspotteten Gegner erleiden x20 % mehr Schaden von dir."}, {"n": "Rasend", "key": true, "d": "Gegner brennen vor Wut: 780 % Brandschaden über 8 Sek. Statt Schadensreduktion erhältst du x20 % Schaden gegen brennende Gegner."}]}, {"name": "Eisenhaut", "icon": "fist", "pts": 1, "max": 15, "note": "Nur 1 Punkt: Eisenhaut dient als Notfall-Barriere und macht dich unaufhaltsam.", "ups": [{"n": "Bewegungsgeschwindigkeit", "d": "x15 % Bewegungsgeschwindigkeit."}, {"n": "Entschlossenheit", "d": "2 Stapel Entschlossenheit beim Wirken."}, {"n": "Koloss", "key": true, "d": "Zusätzlich unaufhaltsam, Angreifer werden zurückgestoßen."}]}]}, {"cat": "Ultimativ", "skills": [{"name": "Zorn des Berserkers", "icon": "rage", "pts": 15, "max": 15, "ups": [{"n": "Berserkerwut", "d": "Während Zorn aktiv ist, steigt dein Berserker-Schadensbonus um x100 %."}, {"n": "Übermacht", "d": "1 Stapel Übermacht pro Sekunde."}, {"n": "Vollgas", "key": true, "d": "Feueraura mit 255 % Schaden plus Verbrennung und +50 % auf alle Widerstände."}]}]}], "treeNote": "Skillbaum genau wie im d4builds-Build (Rob2628, Stand 21.10.2026): alle Punkte vergeben, keine Grundfertigkeit. Deutsche Namen der Verbesserungen sinngemäß aus dem Englischen übersetzt.", "paragon": {"points": 321, "note": "Bretter, Drehung, aktivierte Knoten und Glyphen genau wie im d4builds-Build (Rob2628, „HotA Barb (S15)“, Stand 21.10.2026): 321 Punkte, alle Glyphen auf Stufe 150. Brett- und Glyphennamen auf Englisch wie im Original.", "boards": [{"name": "Starting Board", "glyph": "Might", "col": 1, "row": 4, "start": true, "d": "Glyphe Might (Stufe 150): +397,5 % auf alle magischen Knoten im Radius und x8 % Schaden mit Zweihandwaffen. Legendärer Bonus: x28,5 % Schaden gegen gesunde und verletzte Gegner. Braucht 40 Stärke im Radius.", "grid": ["          .          ", "         .OO         ", "         . O         ", "        BB BB        ", "       .BY YB.       ", "      .OBB BB..      ", "     ..O..GOO...     ", "      .OOOO.O..      ", "       .....O.       ", "        .. .O        ", "        .. .B        ", "       ... .YB       ", "        .   B        ", "        ..OOO        ", "         .O.         ", "                     ", "                     ", "                     ", "                     ", "                     ", "                     "], "gpos": [10, 6]}, {"name": "Warbringer", "glyph": "Challenger", "col": 1, "row": 3, "d": "Legendärer Knoten: Nach 300 ausgegebener Wut wirst du um 2 % deines maximalen Lebens gestählt. Solange du gestählt bist, verursachst du x45 % mehr Schaden. Glyphe Challenger: +140,5 % auf normale Knoten im Radius, mehr Schaden gegen Elitegegner (Legendärer Bonus x20 %).", "grid": ["          .          ", "         ...         ", "         ...         ", "         ...         ", "        B....        ", "        BB ...       ", "        YB .OB.B.    ", "         BOOO .BO.   ", "    B..   O     OO   ", " ...OBB.  O     .O   ", "....O  OOOO..  . OOO.", " ...OOOO  OO. OO.O.. ", "    ..O.  .OL .O.O.  ", "     .B      OOOOO   ", "      BY   O.. O. B. ", "      BB  OOOOOGOOYBO", "      BO.. O.O.. B.. ", "       OOOOO.O OBOO  ", "          O.. BY..   ", "          O.  .BO    ", "          .    .     "], "gpos": [15, 15]}, {"name": "Decimator", "glyph": "Exploit", "col": 2, "row": 3, "d": "Legendärer Knoten: x25 % mehr Schaden gegen verwundbare Gegner und x25 % mehr Schaden, solange du Übermacht-Ladungen hast. Glyphe Exploit: pro 5 Geschicklichkeit im Radius +18,6 % Schaden gegen verwundbare Ziele, Gegner werden beim ersten Treffer 3 Sek. verwundbar.", "grid": ["          .          ", "       ...OOOO       ", "       ... ..O       ", "      ...   .BB      ", "     ....   OBYB     ", "      . . L O .      ", "  BYB  ..OOOO.  ...  ", "   BB....O........   ", "  .OB....O ........  ", "  .O     O..     ..  ", ".OOOOOOOOO...O.......", "    ...B ... BB..    ", "     .BYBOGOBYB.     ", "      ..O . OB.      ", "       .OO....       ", "        O....        ", "         . .         ", "         ...         ", "         ...         ", "         ...         ", "          .          "], "gpos": [10, 12]}, {"name": "Weapons Master", "glyph": "Marshal", "col": 2, "row": 2, "d": "Legendärer Knoten: Waffenwechsel stellt 4 Wut wieder her, x75 % mehr Schaden gegen gesunde und verletzte Gegner. Glyphe Marshal: +397,5 % auf magische Knoten im Radius. Nach einem Ruf sinkt die Abklingzeit aller anderen Fertigkeiten um 2 Sek., nach Sammelruf kostet die nächste Kernfertigkeit 20 % weniger Wut.", "grid": ["          .          ", "        ..OOO        ", "        ....O        ", "        .   O  ..L   ", "        ..BBB ...O   ", "        .. YB.. OO   ", "        ..  B .OO    ", "        B   O  O     ", "     .BBB OOOOBBB... ", " ..... YBOO O  YB .. ", ".... .   . OO   B ...", " .   ......O  ... .. ", " . BB... . BBB...... ", " . YB.. .. YB        ", " .BB.. ...  B        ", "...OOGOOOOOOO        ", " ... ..BB  O         ", "  . ..BYB OO         ", "   ...B   O.         ", "    ......O.         ", "     .    .          "], "gpos": [5, 15]}, {"name": "Flawless Technique", "glyph": "Wrath", "col": 2, "row": 1, "d": "Legendärer Knoten: Angriffe mit derselben Waffe erhöhen 4 Sek. lang deine kritische Trefferchance um +5 % und den kritischen Trefferschaden um x45 %. Glyphe Wrath: pro 5 Geschicklichkeit im Radius +36,2 % kritischer Trefferschaden, kritische Treffer erzeugen 3 Wut.", "grid": ["          .          ", "      .........      ", "     .B... ...BB     ", "     .B       BY     ", "    ..B.     .BB.    ", "   OOOOOOO OOOO...   ", "   O   ..OLO..   .   ", "   BBY   ...   ...   ", "  ..BBBO.   .......  ", " ... ..OO....... ... ", "...... O.. OO. ......", "   ....BBOO.BB....   ", "    ..BY .GO YB..    ", "      BBO..OOB.      ", "       O.. .O.       ", "        ...OO        ", "         . O         ", "         .OO         ", "         .O.         ", "         .O.         ", "          .          "], "gpos": [10, 12]}], "tips": ["Reihenfolge: Starting Board → Warbringer → Decimator → Weapons Master → Flawless Technique.", "Exploit und Wrath brauchen 25 Geschicklichkeit im Radius, Challenger und Might Stärke. Deshalb führen die Wege durch die passenden Knoten.", "Alle fünf Glyphen auf Stufe 150 bringen. Bis Stufe 51 vergrößert sich ihr Radius, danach steigen nur noch die Werte."]}, "merc": {"img": {"hired": "assets/images/merc-barb.png", "reinf": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22b%22%20cx%3D%22.5%22%20cy%3D%22.35%22%20r%3D%22.8%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%234a1c14%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%230c0606%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect%20width%3D%22128%22%20height%3D%22128%22%20fill%3D%22url%28%23b%29%22/%3E%3Cpath%20d%3D%22M20%20128%20C24%2096%2044%2088%2064%2088%20C84%2088%20104%2096%20108%20128Z%22%20fill%3D%22%235a2a1c%22/%3E%3Cpath%20d%3D%22M30%20128%20C34%20104%2048%2098%2064%2098%20C80%2098%2094%20104%2098%20128Z%22%20fill%3D%22%237a4a2c%22/%3E%3Cpath%20d%3D%22M26%2070%20C14%2030%2044%2012%2064%2016%20C90%2012%20116%2032%20102%2072%20C108%2052%2094%2030%2064%2030%20C38%2030%2022%2050%2026%2070Z%22%20fill%3D%22%23e4ddd2%22/%3E%3Cellipse%20cx%3D%2264%22%20cy%3D%2262%22%20rx%3D%2222%22%20ry%3D%2226%22%20fill%3D%22%23a8775a%22/%3E%3Cpath%20d%3D%22M36%2052%20C28%2080%2038%2096%2044%20100%20M92%2052%20C100%2080%2090%2096%2084%20100%22%20stroke%3D%22%23ddd4c6%22%20stroke-width%3D%228%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M50%2058h10M68%2058h10%22%20stroke%3D%22%232a140c%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M54%2076%20Q64%2070%2074%2076%22%20stroke%3D%22%234a2414%22%20stroke-width%3D%223%22%20fill%3D%22none%22/%3E%3Cpath%20d%3D%22M44%2046%20L58%2052%20M84%2046%20L70%2052%22%20stroke%3D%22%238a1a14%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22/%3E%3C/svg%3E", "skill": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22g%22%20cx%3D%22.5%22%20cy%3D%22.55%22%20r%3D%22.7%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23d0301e%22/%3E%3Cstop%20offset%3D%22.6%22%20stop-color%3D%22%236a0e08%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%231a0402%22/%3E%3C/radialGradient%3E%3ClinearGradient%20id%3D%22d%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23ff8a6a%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%238a0c06%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect%20width%3D%22128%22%20height%3D%22128%22%20fill%3D%22url%28%23g%29%22/%3E%3Cpath%20d%3D%22M64%2018%20C80%2044%2092%2060%2092%2078%20A28%2028%200%200%201%2036%2078%20C36%2060%2048%2044%2064%2018Z%22%20fill%3D%22url%28%23d%29%22%20stroke%3D%22%232a0402%22%20stroke-width%3D%223%22/%3E%3Cpath%20d%3D%22M28%20104%20L100%2032%20M88%2028%20L104%2044%20L96%2052%20L80%2036Z%22%20stroke%3D%22%23e6e0d6%22%20stroke-width%3D%226%22%20fill%3D%22%23e6e0d6%22%20stroke-linejoin%3D%22round%22/%3E%3C/svg%3E", "opp": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22g%22%20cx%3D%22.5%22%20cy%3D%22.5%22%20r%3D%22.7%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23e2702a%22/%3E%3Cstop%20offset%3D%22.55%22%20stop-color%3D%22%237a2a0c%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%231e0904%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect%20width%3D%22128%22%20height%3D%22128%22%20fill%3D%22url%28%23g%29%22/%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%23ffd69a%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M64%2026%20A38%2038%200%201%201%2026%2064%22/%3E%3Cpath%20d%3D%22M64%2042%20A22%2022%200%201%201%2042%2064%22/%3E%3Cpath%20d%3D%22M64%2056%20A8%208%200%201%201%2056%2064%22/%3E%3C/g%3E%3Cpath%20d%3D%22M18%2052%20L30%2064%20L40%2050Z%22%20fill%3D%22%23ffd69a%22/%3E%3C/svg%3E"}, "hired": {"name": "Subo", "title": "Der Kopfgeldjäger", "role": "Fernkampf", "d": "Legt Drahtfallen, die Gegner betäuben, und lässt mit Deckungsfeuer einen Pfeilhagel niedergehen. Mit „Feuer frei“ verursachst du gegen verlangsamte Gegner mehr kritischen Trefferschaden."}, "reinf": {"name": "Varyana", "title": "Die Berserker-Greisin", "d": "Springt als Verstärkung ein und kämpft mit zwei Äxten im Nahkampf."}, "skill": {"name": "Blutdurst (Bloodthirst)", "d": "Varyana erhält 7 Sek. lang +30 % Angriffsgeschwindigkeit, +200 % Bewegungsgeschwindigkeit und wird unaufhaltsam. Du bekommst für dieselbe Zeit +10 % Angriffsgeschwindigkeit. Abklingzeit 22 Sek."}, "opp": {"name": "Wirbelwind", "d": "Laut d4builds springt Varyana ein, wenn du Wirbelwind einsetzt. Der Build nutzt Wirbelwind nicht, daher lohnt es sich, hier einen anderen Auslöser zu testen."}, "note": "Söldner und gewählte Knoten laut d4builds (Rob2628, „HotA Barb (S15)“, Stand 21.10.2026). Subos Knoten sind dieselben wie beim Hexenmeister: Drahtfalle, Zur Hand, Deckungsfeuer und Feuer frei. Die Bilder für Varyana, Blutdurst und Wirbelwind sind eigene Zeichnungen.", "tree": {"root": {"n": "Sucher", "d": "Subo deckt alle Gegner und Materialien auf. Aktiv markiert er ein Ziel 10 Sek. lang. Stirbt es, erhältst du 50 Primärressource zurück.", "ic": "eye"}, "cores": [{"n": "Drahtfalle", "on": true, "d": "Subo legt eine Erschütterungsfalle, die Gegner 2 Sek. lang betäubt. Er kämpft dann mit Bogen und schwerem Schuss.", "ic": "crater", "pas": [{"n": "Zur Hand", "on": true, "d": "Direkter Schaden an einem Elitegegner gibt dir 2 Sek. lang 20 % Bewegungsgeschwindigkeit.", "ic": "throw"}, {"n": "Durchbohrende Pfeile", "d": "Subos schwerer Schuss durchbohrt Gegner.", "ic": "spear"}], "ics": [{"n": "Deckungsfeuer", "on": true, "d": "Subo lässt einen Pfeilhagel über deiner Position niedergehen und verlangsamt Gegner 4 Sek. lang um 50 %.", "ic": "star", "sub": [{"n": "Nadelkissen", "d": "Deckungsfeuer macht Gegner zusätzlich 3 Sek. lang bewegungsunfähig.", "ic": "cross"}, {"n": "Feuer frei", "on": true, "d": "Du verursachst 4 Sek. lang 25 % mehr kritischen Trefferschaden gegen Gegner, die das Deckungsfeuer verlangsamt.", "ic": "flame"}]}, {"n": "Stolperminen", "d": "Subo verteilt 3 Sprengfallen, die Gegner niederschlagen.", "ic": "crater", "sub": [{"n": "Geladen und entsichert", "d": "Drahtfallen und Stolperminen machen Gegner 5 Sek. lang verwundbar.", "ic": "skull"}, {"n": "Drahtzieher", "d": "Fallen-Explosionen werden 60 % größer, Kontrollverlust hält länger.", "ic": "wolf"}]}]}, {"n": "Molotow", "d": "Subo wirft einen Brandkörper, der Gegner betäubt und den Boden in Flammen setzt. Er kämpft dann mit Armbrust.", "ic": "flame", "pas": [{"n": "Verbrannte Erde", "d": "Gegner erleiden nach der Molotow-Explosion 30 % mehr Schaden über Zeit durch dich.", "ic": "flame"}, {"n": "Einen ausgeben", "d": "Molotow-Explosionen lassen mit 50 % Chance einen Heiltrank fallen.", "ic": "heart"}], "ics": [{"n": "Sprengladung", "d": "Subo heftet 4 Sprengladungen an Gegner, die nach kurzer Zeit explodieren.", "ic": "shard", "sub": [{"n": "Abenteuerlustig", "d": "Explodierende Ladungen senken deine Abklingzeiten. Sie explodieren schon nach 1,5 Sek.", "ic": "star"}, {"n": "Verhandlungsmittel", "d": "Ziele mit Ladungen erleiden mehr Überwältigungsschaden.", "ic": "shard"}]}, {"n": "Scharfschütze", "d": "Subo feuert einen durchbohrenden Bolzen, der Gegner zurückstößt.", "ic": "spear", "sub": [{"n": "Zündbolzen", "d": "Trifft der Bolzen sein Ziel, explodiert dort ein Molotow.", "ic": "flame"}, {"n": "Hinterhältig", "d": "20 % mehr Glückstrefferchance gegen Gegner, die Subos Salvenhagel getroffen hat.", "ic": "skull"}]}]}]}}, "war": [{"act": "Flüstern", "ic": "wisp", "nodes": [{"n": "Corrupted Roots", "d": "Flüster-Truhen enthalten manchmal verderbte Wurzeln. Gepflanzt locken sie Gegner an und können wachsen."}, {"n": "Roots of Power", "d": "Angelockte Gegner haben +1 Monsterstärke. In Höllenfluten bringen Wurzeln doppelte Belohnung."}, {"n": "Headrotten Feast", "d": "Angelockte Kopffäule-Bosse haben +1 Monsterstärke und lassen immer eine Flüster-Truhe fallen."}, {"n": "Tree of Plenty", "key": true, "d": "Der Baum bietet eine vierte Truhe zur Auswahl."}, {"n": "Wisdom of Whispers", "key": true, "d": "50 % mehr Erfahrungskugeln in Flüster-Truhen."}, {"n": "Chaotic Favor", "d": "Kleine Chance auf eine Chaos-Sammlung nach einem Flüstern."}, {"n": "Resplendent Favor", "d": "Jede Flüster-Truhe kann einen Strahlenden Funken enthalten."}]}, {"act": "Albtraum-Dungeons", "ic": "door", "nodes": [{"n": "Waking Spoils", "d": "Nach dem Dungeon erscheint eine Kriegsbeute-Truhe mit Zusatzbelohnungen."}, {"n": "Gauntlet", "d": "Mit Schrein-Buff getötete Gegner kehren als neue Gegner zurück, wenn der Buff endet."}, {"n": "Nemesis", "d": "Ein Schrein lässt bis zu 7 Elitegegner aus dem Hinterhalt angreifen."}, {"n": "Dread Revival", "d": "Bosse können nach dem Tod wieder aufstehen."}, {"n": "Goblinfall", "d": "Schatzgoblins können ein Albtraumsiegel mit Schatz-Affix fallen lassen."}, {"n": "Horadric Hunter", "d": "Nach 30 Elitegegnern erscheint ein Horadrim-Altar mit zufälligem Ergebnis, vom Schatzgoblin bis zum Schlächter."}, {"n": "Cipher Maps", "key": true, "d": "Statt einem werden zwei Horadrim-Altäre aufgedeckt."}]}, {"act": "Höllenfluten", "ic": "flame", "nodes": [{"n": "Tainted Shrines", "d": "Mit Schrein-Buff geben getötete Gegner doppelten Fortschritt auf die Bedrohungsstufe."}, {"n": "Hated Foe", "d": "Gegner der maximalen Bedrohungsstufe haben +1 Monsterstärke."}, {"n": "Meat Brothers", "key": true, "d": "Statt Höllengeborener greifen zwei angekettete Schlächter an. Sie lassen oft einen Unheiligen Geistkäfig fallen."}, {"n": "Night Terrors", "d": "Höllengeborene können dich auch in Albtraum-Dungeons überfallen."}, {"n": "Hellmouth", "d": "Höllenwürmer setzen einen Chaosriss, Maden voller Erfahrung oder Blutsucher mit Urahnen-Beute frei."}, {"n": "Writhe and Rot", "key": true, "d": "Höllenwürmer spucken immer Maden mit +1 Monsterstärke, manchmal auch einen Schmerz Duriels mit Höhlenschlüsseln."}, {"n": "Wretched Vermin", "d": "Dämonische Ratten greifen dich häufig an."}]}, {"act": "Kurast-Unterstadt", "ic": "gate", "nodes": [{"n": "Endless Swarm", "d": "Invasionsportale erscheinen, ihre Gegner geben Einstimmung."}, {"n": "Unfortunate Souls", "d": "Portale können Irrlichter beschwören. Jedes gerettete Irrlicht bringt Seelen und Materialien."}, {"n": "Gutter Filth", "d": "Leuchtfeuer können einen Portal-Spaßvogel rufen, Portale manchmal Ratten."}, {"n": "Last Gasp", "d": "In den letzten 5 Sekunden zählt gesammelte Zeit doppelt."}, {"n": "Bauble Day", "d": "Tötest du einen Portal-Spaßvogel, verkauft dir danach ein Händler Runen und Edelsteine."}, {"n": "Idols of War", "d": "Der Urahnen-Tribut der Rüstung kann überall in Sanktuario fallen."}, {"n": "Jade Epiphany", "d": "Jede Einstimmungsstufe lässt Erfahrungskugeln erscheinen. Alle Gegner haben +1 Monsterstärke."}]}, {"act": "Bosshöhlen", "ic": "skull", "nodes": [{"n": "Lair of Runes", "d": "Höhlenbosse +1 Monsterstärke und höhere Chance auf bestimmte Runen."}, {"n": "Lair of Plenty", "d": "Höhlenbosse +1 Monsterstärke und eine zusätzliche Hortkiste."}, {"n": "Grigoire's Gambit", "d": "Nach einem Gequälten Geschenk in Höllenfluten können Grigoires Ritter angreifen und seine Einzigartigen fallen lassen."}, {"n": "Two by Two", "d": "Nach einer Hortkiste kann ein Portal zu zwei Höhlenbossen gleichzeitig erscheinen."}, {"n": "Greater Nemesis", "d": "Danach kann ein Portal zu zwei Großen Höhlenbossen führen."}, {"n": "Out of the Cold", "d": "Das Biest im Eis kann bei Dungeon-Bossen auftauchen und seine Einzigartigen fallen lassen."}, {"n": "Dog of Astaroth", "d": "Das Amalgam des Zorns kann bei Dungeon-Bossen auftauchen und Astaroths Einzigartige fallen lassen."}]}, {"act": "Höllenhorden", "ic": "horde", "nodes": [{"n": "Method and Madness", "d": "Höllische Gaben gehören öfter zur selben Kategorie wie deine letzte Wahl."}, {"n": "Total Chaos", "key": true, "d": "Chaoswellen kommen häufiger, dafür gibt es eine Gabe weniger pro Welle."}, {"n": "Bedlam", "key": true, "d": "In einer Chaoswelle +50 Äther, alle Gegner +1 Monsterstärke."}, {"n": "The Black Pact", "d": "Zwischen den Wellen erscheint ein Altar mit einer zusätzlichen passenden Gabe."}, {"n": "Cult of Annihilation", "d": "Gefährliche Untergangspropheten erscheinen und lassen Äther fallen."}, {"n": "Scale of Tathamet", "d": "Einmal pro Welle kann ein Relikt erscheinen, das alle Gegner tötet."}, {"n": "Devil's Deal", "d": "Zu Beginn eine Höllen-Herausforderung, die +200 Äther bringt."}]}, {"act": "Grube", "ic": "pit", "nodes": [{"n": "Choron's Haste", "d": "Zusatzziel Eile: Pro 5 übrigen Minuten +1 Chance auf Glyphen-Aufwertung."}, {"n": "Heart of Stone", "d": "Du trägst ein zerbrechliches Relikt. Solange du es hast, fallen mehr Fortschrittskugeln."}, {"n": "Damned Thieves", "d": "Kugeldiebe lassen viele Fortschrittskugeln fallen, hinterlassen aber Fallen."}, {"n": "Choron's Blessing", "d": "+1 Chance auf Glyphen-Aufwertung nach jeder Grube."}, {"n": "Pit Butcher", "d": "Der Schlächter kann als Wächter erscheinen. Stirbt ein Spieler, ist der Lauf verloren."}, {"n": "Choron's Favor", "d": "Besondere Ereignisse werden in hohen Stufen häufiger."}, {"n": "Choron's Soul", "key": true, "d": "Chorons Seele erscheint mit dem Erweckten Glyphenstein, alle Fortschrittskugeln geben Erfahrung."}]}], "warNote": "Gewählte Kriegspläne laut d4builds (Rob2628, Stand 21.10.2026): je 7 Knoten pro Aktivität, alle Punkte vergeben. Knotennamen auf Englisch wie im Original, Beschreibungen sinngemäß übersetzt. Mit ◆ markierte Knoten sind Schlüsselknoten.", "options": ["Locran's Talisman durch Fists of Fate als Zauber ersetzen", "Enigma durch The Relentless Heart für mehr Schaden in hohen Gruben", "Vex durch Mot, wenn die Zähigkeit nicht reicht"], "slots": ["Helm", "Brustrüstung", "Handschuhe", "Hose", "Stiefel", "Amulett", "Ring 1", "Ring 2", "Wuchtwaffe", "Hiebwaffe", "Beidhändig 1", "Beidhändig 2"], "gear": {"Helm": {"name": "Tuskhelm of Joritz the Mighty", "type": "mythic", "effect": "Erhältst du Berserkerwut, während du schon Berserker bist, wirst du noch wütender: x65 % mehr Schaden, 6 Wut pro Sekunde und 10 % Abklingzeitreduktion.", "stats": ["Stärke", "Abklingzeit­reduktion", "Maximale Wut", "Wutregeneration"], "greater": [0, 1, 2], "temper": "Physischer Widerstand", "tip": "Auf d4builds hervorgehoben: Maximale Wut"}, "Brustrüstung": {"name": "Enigma", "type": "runeword", "effect": "Runenwort aus Jah + Ith + Ber. Dein Ausweichen wird zum Teleport der Zauberin und kostet 33 Wut.", "stats": ["Ränge für alle Fertigkeiten", "Bewegungs­geschwindigkeit", "Schadensreduktion", "Maximale Wut", "Rüstung"], "greater": [2], "temper": "Rüstung", "tip": "Auf d4builds hervorgehoben: Maximale Wut"}, "Handschuhe": {"name": "Fists of Fate", "type": "mythic", "effect": "Deine Angriffe verursachen zufällig 1 % bis 390 % ihres normalen Schadens.", "stats": ["Hauptattribut (Stärke)", "Physischer Schaden (Multiplikator)", "Kritischer Treffer­schaden (Multiplikator)", "Schaden gegen verwundbare Gegner (Multiplikator)"], "greater": [3], "temper": "Kritischer Treffer­schaden", "tip": "Auf d4builds hervorgehoben: Schaden gegen verwundbare Gegner"}, "Hose": {"name": "Tibault's Will", "type": "mythic", "effect": "x26 % mehr Schaden und 25 Wutregeneration, solange du unaufhaltsam bist und 5 Sek. danach.", "stats": ["Stärke", "Rüstung", "Wutregeneration", "Widerstand gegen alle Elemente"], "greater": [0, 2], "temper": "Rüstung", "tip": "Auf d4builds hervorgehoben: Wutregeneration"}, "Stiefel": {"name": "Earthstriker's Aspect", "type": "legendary", "effect": "Jeder Waffenwechsel gibt dir 1 Stapel Übermacht. Mit Übermacht verursachst du x15,5–20,5 % mehr Schaden.", "stats": ["Stärke", "Bewegungs­geschwindigkeit", "Wutregeneration", "Widerstand gegen alle Elemente"], "greater": [1, 2], "temper": "Abklingzeit­reduktion für Ausweichen (Großes Affix)", "tip": "Auf d4builds hervorgehoben: Abklingzeitreduktion für Ausweichen"}, "Amulett": {"name": "Melted Heart of Selig", "type": "mythic", "effect": "Schaden trifft zuerst deine Wut statt dein Leben und wird dabei stark reduziert. Deine Wut steigt um 58–77 %, dein maximales Leben sinkt um 75 %.", "stats": ["Stärke", "25 % Ressourcen­erzeugung", "Kritischer Treffer­schaden (Multiplikator)", "Schaden gegen verwundbare Gegner (Multiplikator)"], "greater": [3], "temper": "Abklingzeit­reduktion (Großes Affix)", "tip": "Zusätzlich verwandelt mit Aspect of Anger Management. Auf d4builds hervorgehoben: Schaden gegen verwundbare Gegner"}, "Ring 1": {"name": "Crushing Aspect", "type": "legendary", "effect": "Solange du gestärkt bist, verursachst du x45–65 % mehr Schaden.", "stats": ["Abklingzeit­reduktion", "Ressourcen­erzeugung", "Kritischer Treffer­schaden (Multiplikator)", "Schaden gegen verwundbare Gegner (Multiplikator)"], "greater": [0, 2, 3], "temper": "Abklingzeit­reduktion", "tip": "Auf d4builds hervorgehoben: Kritischer Trefferschaden"}, "Ring 2": {"name": "Ring of Red Furor", "type": "mythic", "effect": "Hast du innerhalb von 5 Sek. 30 Wut ausgegeben, ist deine nächste nicht kanalisierte Kern- oder Waffenmeisterschafts-Fertigkeit ein garantierter kritischer Treffer mit x78 % Bonus-Kritschaden, plus x1 % für jede Wut über 30.", "stats": ["Stärke", "Kritischer Treffer­schaden (Multiplikator)", "Schaden gegen verwundbare Gegner (Multiplikator)", "Abklingzeit­reduktion"], "greater": [1, 2, 3], "temper": "Abklingzeit­reduktion (Großes Affix)", "tip": "Auf d4builds hervorgehoben: Schaden gegen verwundbare Gegner"}, "Wuchtwaffe": {"name": "The Furnace", "type": "mythic", "effect": "Zweihand-Streitkolben: Du verursachst x260 % mehr Schaden gegen Elitegegner.", "stats": ["Waffenschaden", "Stärke", "Gesamtschaden (Multiplikator)", "Kritischer Treffer­schaden (Multiplikator)"], "greater": [1], "temper": "Kritischer Treffer­schaden (Großes Affix)"}, "Hiebwaffe": {"name": "Insight", "type": "runeword", "effect": "Runenwort aus Ral + Tir + Tal + Sol.", "stats": ["Angriffs­geschwindigkeit", "Kritische Treffer­chance", "Kritischer Treffer­schaden (Multiplikator)", "Alle Werte", "Kritischer Treffer­schaden (Multiplikator)", "Wutregeneration"], "greater": [1, 4], "temper": "Kritischer Treffer­schaden und Physischer Schaden", "tip": "Auf d4builds hervorgehoben: zweiter Kritischer Trefferschaden"}, "Beidhändig 1": {"name": "Spirit", "type": "runeword", "effect": "Runenwort aus Tal + Thul + Ort + Amn auf einem Einhand-Streitkolben (196,3 % Übermachtschaden).", "stats": ["Ränge für alle Fertigkeiten", "Angriffs­geschwindigkeit", "Gesamtschaden (Multiplikator)", "Maximale Wut", "Reduzierung von Beeinträchtigungen"], "greater": [3], "temper": "Kritischer Treffer­schaden", "tip": "Auf d4builds hervorgehoben: Maximale Wut"}, "Beidhändig 2": {"name": "Ramaladni's Magnum Opus", "type": "mythic", "effect": "Einhandschwert: Fertigkeiten verursachen x0,65 % mehr Schaden pro Wutpunkt, aber pro Sekunde verfallen 10 % deiner maximalen Wut.", "stats": ["Stärke", "Maximale Wut", "Gesamtschaden (Multiplikator)", "Kritischer Treffer­schaden (Multiplikator)"], "greater": [1], "temper": "Kritischer Treffer­schaden", "tip": "Auf d4builds hervorgehoben: Maximale Wut"}}, "gearNote": "Gegenstände, Große Affixe und Härtungen laut d4builds (Rob2628, „HotA Barb (S15)“, Stand 21.10.2026). Gegenstandsnamen auf Englisch wie im Original-Build. Alternativen laut Build-Notizen: Locran's Talisman durch Fists of Fate ersetzen, Enigma durch The Relentless Heart für mehr Schaden in hohen Gruben, Vex durch Mot bei Problemen mit der Zähigkeit.", "seal": {"core": {"name": "Seal of the Diamond Mind", "note": "Set-Boni brauchen 1 Zauber weniger (mindestens 2)", "icon": "sealStar"}, "charms": [{"short": "Fer", "sub": "Crucible", "type": "set", "icon": "triangle", "full": "Fer of the Crucible", "desc": "Set-Teil von Berserker's Crucible · Maximale Wut, Physischer Widerstand"}, {"short": "Linta", "sub": "Crucible", "type": "set", "icon": "triangle", "full": "Linta of the Crucible", "desc": "Set-Teil von Berserker's Crucible · Maximale Wut"}, {"short": "Locran", "sub": "Mythisch", "type": "mythic", "icon": "tabletViolet", "full": "Locran's Talisman", "desc": "Kritische Treffer verursachen x130 % mehr Schaden, deine kritische Trefferchance sinkt aber um 50 %. Ring of Red Furor sorgt trotzdem für sichere Krits."}, {"short": "Fackel", "sub": "Mythisch", "type": "mythic", "icon": "tabletViolet", "full": "Hellfire Torch", "desc": "20 % Alle Werte, 20 % Widerstand gegen alle Elemente, +4 auf alle Fertigkeiten. Erlaubt 1 zusätzlichen einzigartigen Zauber."}, {"short": "Götze", "sub": "Mythisch", "type": "mythic", "icon": "tabletViolet", "full": "Blood-Mad Idol", "desc": "Du bist dauerhaft Berserker, erleidest aber x200 % mehr Schaden als Verbrennung über 8 Sek. Solange du brennst, gibt Berserkerwut zusätzlich x130 % Schaden."}, {"short": "Berú", "sub": "Crucible", "type": "set", "icon": "triangle", "full": "Berú of the Crucible", "desc": "Set-Teil von Berserker's Crucible · Maximale Wut, Blitzwiderstand. Mit dem Siegel reichen 3 Teile: Berserkerwut x50 % stärker mit +20 % Zaubergeschwindigkeit, dazu 30 % Schadensreduktion als Berserker."}], "sealAffixes": [], "charmAffixes": [{"name": "Maximale Wut", "tag": "Pflicht-Affix", "note": "Auf allen drei Crucible-Teilen und dem Blood-Mad Idol. Mehr Wut heißt mehr Schaden durch Ramaladni's Magnum Opus und mehr Puffer durch Melted Heart of Selig."}, {"name": "Ränge für Kampffertigkeiten (Martial Skill)", "note": "Auf Locran's Talisman und Hellfire Torch. Hammer der Ahnen ist eine Kampffertigkeit."}, {"name": "Widerstände", "note": "Physischer Widerstand und Blitzwiderstand auf den Crucible-Teilen."}]}, "runes": [["Cir", "Vex"], ["Igni", "Sol"]], "power": {"splinter": "Prime-Evil-Kraft (Mephisto)", "name": "Geister des Grolls (Ghosts of Odium)", "upgrades": ["Undying Rage: in Albtraum-Dungeons 50 % häufiger, 200 % mehr Schaden", "Flush of Bile: Geister erzeugen 50 Wut", "Death Collector: in der Grube Chance auf Fortschrittskugeln", "Strangling Grip: macht Gegner 5 Sek. verwundbar", "Vengeful Soul: 20 % des maximalen Lebens als Schaden über 4 Sek.", "Fever of Malice: Tötungen entfesseln viel mehr Geister"]}},
    rogue: { skills: ["Poison Imbuement","Dash","Dance of Knives","Concealment","Flurry","Shadow Clone"], main: "Flurry",
      steps: ["Poison Imbuement aktivieren, damit deine Angriffe Gift verteilen.","Mit Dash in die Gegnergruppe springen.","Flurry ist dein Hauptschaden, Dance of Knives verstärkt den Nahkampf zusätzlich.","Shadow Clone bei Bossen zünden, Concealment zum Ausweichen nutzen."],
      plus: ["Sehr schnell und beweglich","Hoher Einzelzielschaden","Schafft Turm-Stufe 150"], minus: ["Wenig Leben, verlangt Aufmerksamkeit","Braucht gute Ausrüstung"] },
    sorc: { skills: ["Meteor","Ice Armor","Teleport","Flame Shield","Firewall","Unstable Currents"], main: "Firewall",
      steps: ["Firewall unter die Gegner legen, das ist dein Hauptschaden.","Meteor auf große Gruppen und Bosse werfen.","Unstable Currents für Schadensphasen bei Bossen aufsparen.","Ice Armor und Flame Shield schützen dich, Teleport bringt dich in Sicherheit."],
      plus: ["Starker Flächenschaden","Kampf aus sicherer Entfernung","Schafft Turm-Stufe 150"], minus: ["Wenig Leben","Gegner müssen in den Feuerwänden stehen bleiben"] },
    spirit: { skills: ["Ravager","Thunderspike","Scourge","Toxic Skin","Stinger","The Protector"], main: "Stinger",
      steps: ["Toxic Skin aktivieren, bevor du in den Kampf gehst.","Stinger ist dein Hauptschaden gegen alles vor dir.","Ravager, Thunderspike und Scourge für zusätzlichen Burst einsetzen.","The Protector als starke Ultimate für schwere Kämpfe aufsparen."],
      plus: ["Hoher Burst-Schaden","Gute Mischung aus Tempo und Kraft","Schafft Turm-Stufe 150"], minus: ["Viele Fähigkeiten zu koordinieren","Ausrüstungsabhängig"] },
    druid: { skills: ["Lightning Storm","Debilitating Roar","Cyclone Armor","Grizzly Rage","Stone Burst","Shred"], main: "Shred",
      steps: ["Grizzly Rage für die großen Schadensphasen zünden.","Shred ist dein Hauptschaden im Werwolf-Nahkampf.","Lightning Storm und Stone Burst sorgen für zusätzlichen Flächenschaden.","Cyclone Armor und Debilitating Roar halten dich am Leben."],
      plus: ["Sehr robust","Gute Mischung aus Nah- und Flächenschaden","Schafft Turm-Stufe 145"], minus: ["Etwas schwächer als die Top-Builds","Gestaltwechsel braucht Übung"] },
    paladin: { skills: ["Festung","Aura des Fanatismus","Aura des Trotzes","Schuldspruch","Gesegneter Schild","Schlagabtausch"], main: "Gesegneter Schild",
      steps: ["Halte den Bonus von Schlagabtausch aufrecht, er hält etwa 6 Sekunden.","Festung möglichst dauerhaft aktiv halten. Während Festung abklingt, Aura des Fanatismus und Aura des Trotzes wirken.","Wirf dreimal Gesegneter Schild und setze dann eine andere Fertigkeit ein. So verdoppelt der Schild der Weißen Taube den Bonus für deinen nächsten Schild.","Schuldspruch zieht Gegner zusammen und betäubt sie kurz, ideal bevor du die Schilde wirfst."],
      plus: ["Sehr robust","Stark in Gruppen","Schafft Turm-Stufe 150"], minus: ["Mehrere Auren im Blick behalten","Etwas langsamer als Speedfarm-Builds"],
      gear: {
        "Helm": { name: "Leorics Krone", effect: "Zählt als Schmuckstück und verstärkt die Wirkung der darin gesockelten Seelenscherben. Das bringt viel Schaden und Schadensreduktion.", type: "unique", stats: ["Hauptattribut (Stärke)", "Maximales Leben", "Abklingzeit­reduktion", "Dornen"], temper: "Max. Entschlossenheitsstapel" },
        "Brustrüstung": { name: "Mantel des Grauen", effect: "Molochfertigkeiten werden 25 % größer, verbrauchen dafür aber deine gesamte Entschlossenheit. Pro verbrauchtem Punkt verursachen sie x6–12 % mehr Schaden.", type: "unique", stats: ["Stärke", "Ränge für Moloch­fertigkeiten", "Maximales Leben", "Dornen"], temper: "Max. Entschlossenheitsstapel" },
        "Handschuhe": { name: "Fäuste des Schicksals", effect: "Deine Angriffe verursachen zufällig zwischen 1 % und 250–300 % ihres normalen Schadens.", type: "unique" },
        "Hose": { name: "Tibaults Wille", effect: "Solange du unaufhaltsam bist und 4 Sek. danach verursachst du 20–40 % mehr Schaden. Wirst du unaufhaltsam, erhältst du sofort Glauben zurück.", type: "unique" },
        "Stiefel": { name: "Ausbeutender Aspekt", effect: "Deine Kontrollverlusteffekte halten 50 % länger, und du fügst unaufhaltsamen Gegnern x50 % mehr Schaden zu.", type: "legendary", stats: ["Stärke", "Maximales Leben", "Bewegungs­geschwindigkeit", "Angriffe verringern die Abklingzeit von Ausweichen"], temper: "Potenz der Aura des Trotzes" },
        "Amulett": { name: "Blutrünstiger Götze", effect: "Du bist dauerhaft im Berserkermodus, erleidest dafür aber Verbrennungsschaden. Solange du brennst, erhöht sich dein Schaden im Berserkermodus noch einmal deutlich.", type: "unique" },
        "Ring 1": { name: "Aspekt der umgelenkten Macht", effect: "Wandelt deine Blockchance in kritischen Trefferschaden um. Darum den Bonus von Schlagabtausch immer aktiv halten.", type: "legendary", stats: ["Kritischer Treffer­schaden", "Schaden gegen verwundbare Gegner", "Schaden", "Kritische Treffer­chance"], temper: "Abklingzeit­reduktion" },
        "Ring 2": { name: "Aspekt von Lapas Schriften", effect: "Jedes Mal, wenn du Entschlossenheit verlierst, erhältst du Dornen. Stapelt bis zu 20-mal.", type: "legendary" , stats: ["Kritischer Treffer­schaden", "Schaden gegen verwundbare Gegner", "Kritische Treffer­chance", "Physischer Schaden"], greater: [0], temper: "Ressourcenerzeugung (Glauben)", tip: "Empfehlung aus aktuellen Season-15-Guides für diesen Build" },
        "Waffe": { name: "Griswolds Opus", effect: "Direkter Schaden gibt dir für jeden getroffenen Gegner x0,8–1 % kritischen Trefferschaden für 10 Sek., bis zu x40–50 %.", type: "unique", stats: ["Waffenschaden", "Glückstrefferchance", "Kritischer Treffer­schaden", "Schaden"], temper: "Kritische Treffer­chance" },
        "Nebenhand": { name: "Schild der Weißen Taube", effect: "Gesegneter Schild verursacht mehr Schaden. Setzt du eine andere Fertigkeit ein, verdoppelt sich dieser Bonus für deine nächsten Schilde, und ihre Glaubenskosten sinken.", type: "mythic", stats: ["Stärke", "Ränge für Gesegneter Hammer", "Schadensreduktion", "Abklingzeit­reduktion"], temper: "Max. Entschlossenheitsstapel" }
      },
      seal: {
        core: { name: "Horadrim-Siegel", note: "Legendär · +1 Zauberplatz" },
        charms: [
          { short: "Linta", sub: "rechtschaffener Wille", type: "set", full: "Linta des rechtschaffenen Willens", desc: "Set-Teil von Cathans rechtschaffener Wille" },
          { short: "Höllenfeuer\u00ADfackel", sub: "Mythisch", type: "mythic", full: "Höllenfeuerfackel", desc: "Mythischer Zauber: erhöht alle Werte, Widerstände und alle Fertigkeiten und erlaubt 1 zusätzlichen einzigartigen Zauber" },
          { short: "Klingen\u00ADplatte", sub: "Einzigartig", type: "unique", full: "Klingenplatte", desc: "Einzigartiger Zauber: gewährt zusätzliche Dornen, passt perfekt zum Dornen-Build" },
          { short: "Der Schmelz\u00ADofen", sub: "Einzigartig", type: "unique", full: "Der Schmelzofen", desc: "Einzigartiger Zauber: x150–200 % mehr Schaden gegen Elitegegner" },
          { short: "Mlor", sub: "rechtschaffener Wille", type: "set", full: "Mlor des rechtschaffenen Willens", desc: "Set-Teil von Cathans rechtschaffener Wille" },
          { short: "Fer", sub: "rechtschaffener Wille", type: "set", full: "Fer des rechtschaffenen Willens", desc: "Set-Teil von Cathans rechtschaffener Wille" }
        ],
        sealAffixes: ["+1 Zauberplatz (Pflicht, sonst passen nicht alle 6 Zauber hinein)", "Kritischer Treffer­schaden", "Schaden", "Schaden von Molochfertigkeiten", "Alle Werte (%)", "Kritische Trefferchance oder Angriffsgeschwindigkeit", "Abklingzeitreduktion für Molochfertigkeiten"],
        charmAffixes: [
          { name: "Glaubenserzeugung", tag: "Ressource", note: "Wichtigstes Zusatz-Affix: Ohne genug Glauben kannst du Gesegneter Schild nicht dauerhaft werfen." },
          { name: "Ränge für Moloch­fertigkeiten", note: "Gesegneter Schild ist in diesem Build eine Molochfertigkeit." },
          { name: "Alle Werte", note: "Mehr Stärke heißt mehr Dornen und mehr Schaden." },
          { name: "Maximales Leben", note: "Hält dich in hohen Stufen am Leben." },
          { name: "Schadensreduktion", note: "Wirkt zusammen mit dem Set Cathans rechtschaffener Wille." },
          { name: "Widerstände", note: "Vor allem Feuer und Blitz, bis du überall gedeckelt bist." }
        ]
      },
      runes: [["Igni", "Yom"], ["Cir", "Lac"]],
      tree: [
        { cat: "Grundfertigkeit", skills: [ { name: "Schlagabtausch", icon: "sword", alts: ["Scharmützel", "Bestrafung"], pts: 1, max: 15, note: "Nur 1 Punkt: Er dient für Kreuzrittermarsch und Entschlossenheit, nicht für Schaden.", ups: [
          { n: "Entschlossenheit", d: "Jeder Treffer gibt dir 2 Stapel Entschlossenheit.", rec: true },
          { n: "Ergreift sie", key: true, d: "Pro Stapel Entschlossenheit verursacht Schlagabtausch x8 % mehr Schaden (bis 16 Stapel). Jeder 3. Schlag zieht Gegner heran." } ] } ] },
        { cat: "Kernfertigkeit", skills: [ { name: "Gesegneter Schild", icon: "shield", pts: 15, max: 15, main: true, ups: [
          { n: "Schadensbonus", d: "Wandelt deine Blockchance in zusätzlichen Schaden um." },
          { n: "Wirkgeschwindigkeit", d: "Du wirfst deine Schilde schneller." },
          { n: "Schild der Vergeltung", key: true, d: "Der Schild wird zur Molochfertigkeit, fliegt geradeaus, pulsiert mit Dornenschaden und zerbricht am Ende mit einem großen Treffer." } ] } ] },
        { cat: "Auren", skills: [
          { name: "Aura des Fanatismus", icon: "aura", pts: 15, max: 15, ups: [
            { n: "Zusätzlicher Stapel für passiven Effekt", d: "Der passive Bonus der Aura kann einmal mehr stapeln." },
            { n: "Ressourcenerzeugung", d: "Mehr Glauben für deine Schilde." },
            { n: "Racheritus", key: true, d: "Erhöht deinen kritischen Trefferschaden." } ] },
          { name: "Aura des Trotzes", icon: "aura2", pts: 15, max: 15, ups: [
            { n: "Potenz", d: "Verstärkt die Wirkung der Aura." },
            { n: "Maximales Leben", d: "Mehr Leben, solange die Aura wirkt." },
            { n: "Dornenritus", key: true, d: "Gibt dir und deinen Verbündeten Dornen. Die aktive Wirkung macht dich unaufhaltsam und löst so Tibaults Wille aus." } ] } ] },
        { cat: "Gerechtigkeit", skills: [ { name: "Schuldspruch", icon: "beam", alts: ["Hütet die Herde", "Sühneopfer"], pts: 4, max: 15, ups: [
          { n: "Abklingzeitreduktion", d: "Pro getroffenem Gegner 1 Sek. weniger Abklingzeit, bis zu 4 Sek.", rec: true },
          { n: "Schwächen", d: "Getroffene Gegner sind 4 Sek. lang geschwächt.", rec: true },
          { n: "Eintreibung der Schuldigen", key: true, rec: true, d: "1 zusätzliche Aufladung, und Gegner werden 4 Sek. lang verwundbar." } ] } ] },
        { cat: "Ultimative Fertigkeit", skills: [ { name: "Festung", icon: "tower", pts: 15, max: 15, ups: [
          { n: "Schadensbonus durch Entschlossenheit", d: "Deine Entschlossenheit erhöht deinen Schaden." },
          { n: "Kostenloser Einsatz", d: "In der Festung wirkst du Fertigkeiten ohne Glaubenskosten." },
          { n: "Schutzwall aus Dornen", key: true, d: "Gegner in deiner Festung erleiden Dornenschaden." } ] } ] }
      ],
      paragon: {
        points: 261,
        boards: [
          { name: "Startbrett", glyph: "Rache", col: 2, row: 3, start: true, grid: ["          .          ", "         .LO         ", "        ...Y.        ", "       .g. B..       ", "      .ggY Y..       ", "     ....B B.g..     ", "    .....OGOO...     ", "     ...OO..O..      ", "      ..O.g.O.       ", "       .O. .L        ", "       .B. .B        ", "       BYB.BYB       ", "        B  .B        ", "        ..OOO        ", "         .O.         ", "                     ", "                     ", "                     ", "                     ", "                     ", "                     "], gpos: [10, 6], d: "Hier beginnt jeder Paladin. Der Weg führt direkt nach oben zum ersten Tor." },
          { name: "Unnachgiebig", glyph: "Geist", col: 2, row: 2, grid: ["          .          ", "         ...         ", "         ...         ", "         ...         ", "         . .         ", "        ...gg        ", "      .... g..       ", "      BBOOOOOB.      ", "    .gBY .G. YBYO    ", ".  ....B...g....OO  .", ".OOO...O.. g.. ..OOO.", " ..O .OO.g...... O.. ", "  .OBBB..  ...BBBO.  ", "   BBY   ...   YBB   ", "   O   ...LO..   O   ", "   OOO.... OOOOOOO   ", "    .B..     ..B.    ", "     Y        .Y     ", "     ..... ..OBB     ", "      ....OOOO.      ", "          .          "], gpos: [10, 8], d: "Zweites Brett, direkt über dem Startbrett. Von hier gehen die Wege nach links und rechts." },
          { name: "Kastell", glyph: "Wächter", col: 1, row: 2, grid: ["          .   ..     ", "          ........   ", "          ...g.Y...  ", "          .. ..B. .  ", "          .gg.gO g.. ", "       ....g.OOGOBYB.", "      ......OO ..g.B ", " ......    .O .g...O ", " ... ..... BB.gg...O ", " ..   ..OOBYB..g. .O.", "..     .O  B  .....O.", " .    .OO. .. ..     ", " ..   OO .... ..     ", " ..  .O .. .. ..     ", " ..  OO... ....      ", " .. .L..    ..       ", "  ..OO       .       ", "  BBO       ..       ", " .Y......  ...       ", "  .  .........       ", "          .          "], gpos: [15, 5], d: "Links angeschlossen. Stärkt Rüstung und Überleben, passend zum Dornen-Build." },
          { name: "Schildträger", glyph: "Übertreffen", col: 3, row: 2, grid: ["          .          ", "          OOOO       ", "          . .O       ", "          ...OOBBY   ", "          ..OL OBB   ", "   B     . .O....B   ", "  BYB   ..gOO. . .   ", "   BB....B.O. .g.... ", "  .OOOLOBLBOG....... ", "....  O.....O.g... . ", ".OOO  O ...gB........", "  .   O OL.BY..      ", "  ....OOO..BB.       ", "    .OO .  ..        ", "    BB .......       ", "     Y...   ..       ", "     ....   ...      ", "        . ......     ", "        ..... .      ", "          ..         ", "          .          "], gpos: [12, 8], d: "Rechts angeschlossen. Das Brett für Block und Schild." },
          { name: "Leuchtfeuer", glyph: "Splitter", col: 3, row: 1, grid: ["          .          ", "        .....        ", "        .....        ", "        .   .        ", "        ..Y..        ", "    .   .BBBO...     ", "    BBB .O  OOB..    ", "    BYB .O ...BY.... ", " ....O...O....O .... ", " .. .O. .O.  .Og.... ", "..  .OOLOO.g .Gg. ...", " .. .O   ..  .O.g... ", " ....O......g.O... . ", "    BYB .. ..OBY.... ", "    BBB ..  OO..     ", "        .BBBO .      ", "        ..Y.O        ", "        .  .O        ", "        ..OOO        ", "        ..O..        ", "          .          "], gpos: [14, 10], d: "Ganz oben rechts, über dem Schildträger. Das letzte Brett des Builds." }
        ],
        tips: ["Bring alle Glyphen zuerst auf Stufe 51, ab dann wächst ihr Radius.", "Danach die Glyphen weiter hochleveln, die meisten Punkte bringt die Glyphe im Startbrett zuerst.", "Die Reihenfolge der Bretter ist wichtig: Start → Unnachgiebig → Kastell und Schildträger → Leuchtfeuer."]
      },
      merc: {
        hired: { name: "Raheir", title: "Der Schildträger", role: "Tank", d: "Hält Gegner auf sich, verspottet sie und schützt dich mit seinem Turmschild." },
        reinf: { name: "Varyana", title: "Die Berserkervettel", d: "Springt als Verstärkung kurz ein und gibt dir zusätzliches Angriffstempo." },
        skill: { name: "Blutdurst", d: "Varyana gerät in Blutdurst: 7 Sek. lang mehr Angriffs- und Bewegungstempo und unaufhaltsam. Du erhältst dabei 10 % Angriffsgeschwindigkeit." },
        opp: { name: "Verletzt", d: "Die Verstärkung springt ein, wenn du verletzt wirst." },
        tree: {
          root: { n: "Heldenmut", d: "Würdest du auf einen Schlag mindestens 15 % deines Lebens verlieren, fängt Raheir den Schaden ab, wirft Gegner in der Nähe zu Boden und macht dich kurz unaufhaltsam. Abklingzeit 30 Sek.", ic: "root" },
          cores: [
            { n: "Schildsturm", on: true, d: "Raheir stürmt nach vorn und verspottet Gegner 4 Sek. lang. Er kämpft dann mit Turmschild und stählt dich mit jedem Schildhieb.", ic: "tower",
              pas: [ { n: "Raheirs Schutz", on: true, d: "Raheir gewährt dir 15 % Rüstung.", ic: "lion" }, { n: "Vorposten", d: "Raheir verlangsamt umliegende Gegner um 40 %.", ic: "spear" } ],
              ics: [ { n: "Provozieren", on: true, d: "Raheir verspottet Gegner um dich herum 5 Sek. lang. Du erhältst 5 % Schadensreduktion pro Ziel, bis zu 20 %.", ic: "face",
                       sub: [ { n: "Höhnischer Köder", on: true, d: "Du verursachst 15 % mehr Schaden gegen Gegner, die Raheir verspottet hat.", ic: "skull" }, { n: "Schutz des Eisenwolfs", d: "Bei Heldenmut stößt Raheir nahe Gegner zurück und verspottet entfernte. Heldenmut lädt 35 % schneller.", ic: "wolf" } ] },
                     { n: "Krater", d: "Raheir schlägt 3-mal auf den Boden, zieht Gegner heran und betäubt sie mit dem letzten Schlag.", ic: "crater",
                       sub: [ { n: "Ruf des Eisenwolfs", d: "Nach Heldenmut kosten deine nächsten 4 Kernfertigkeiten nichts und verursachen 25 % mehr Schaden.", ic: "wolf" }, { n: "Bröckelnder Schild", d: "Der letzte Krater-Schlag verursacht 200 % mehr Schaden und macht Gegner verwundbar.", ic: "shard" } ] } ] },
            { n: "Bodenschmettern", d: "Raheir zerschmettert den Boden und verlangsamt Gegner. Er kämpft dann mit Rundschild und heilt dich regelmäßig.", ic: "slam",
              pas: [ { n: "Raheirs Aegis", d: "Raheir gewährt dir 15 % Widerstand gegen alle Schadensarten.", ic: "aegis" }, { n: "Feuer provozieren", d: "Trinkst du einen Heiltrank, verspottet Raheir Gegner um sich herum.", ic: "flame" } ],
              ics: [ { n: "Schildwurf", d: "Raheir wirft seinen Schild, der bis zu 9-mal abprallt und Gegner verspottet.", ic: "throw",
                       sub: [ { n: "Ankunft des Eisenwolfs", d: "Bei Heldenmut wirkt Raheir zusätzlich Bodenschmettern und Schildwurf.", ic: "wolf" }, { n: "Geweihter Schild", d: "Schildwurf weiht Gegner. Triffst du sie, wirst du einmal pro Ziel um 6 % deines Lebens geheilt.", ic: "cross" } ] },
                     { n: "Bastion", d: "Raheir nimmt Schutzhaltung ein und leitet 90 % des Schadens deiner Gruppe auf sich um.", ic: "bastion",
                       sub: [ { n: "Inspiration", d: "Gegner unter Bodenschmettern erleiden mehr Schaden, Verbündete in der Bastion verursachen mehr Schaden.", ic: "star" }, { n: "Tugend des Eisenwolfs", d: "Bei Heldenmut heilt Raheir dich um 25 % deines Lebens.", ic: "heart" } ] } ] }
          ]
        }
      },
      oath: "Moloch",
      power: { splinter: "Scherbe der Zerstörung (Baal)", name: "Eis des Excidium", upgrades: ["Belagerungsmaschine", "Kaltblütig", "Grausige Trophäen", "Zupackender Frost", "Zerschmettertes Fleisch", "Rausch des Verderbens"] },
      intro: "Dieser Build macht aus Gesegneter Schild eine dornenbasierte Molochfertigkeit. Der Schaden wächst über Entschlossenheit und Dornen, angetrieben vom Schild der Weißen Taube und dem Talisman-Set Cathans rechtschaffener Wille.",
      required: ["Talisman-Set Cathans rechtschaffener Wille", "Schild der Weißen Taube", "Mantel des Grauen", "Griswolds Opus"],
      options: ["Am Anfang Tibaults Wille tragen, damit du keine Ressourcenprobleme hast.", "Zum Pushen in hohe Stufen kannst du stattdessen den Aspekt von Glynns Amboss nutzen."] }
  };
  const gv = document.createElement("div");
  gv.className = "guide-view"; gv.setAttribute("role", "dialog"); gv.setAttribute("aria-modal", "true");
  document.body.appendChild(gv);
  const escH = t => String(t).replace(/[&<>"]/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[m]));
  const GV_TABS = [
    { id: "gear", label: "Ausrüstung &amp; Skills" }, { id: "tree", label: "Skillbaum" }, { id: "paragon", label: "Paragon" },
    { id: "merc", label: "Söldner" }, { id: "war", label: "Kriegspläne" }, { id: "notes", label: "Notizen" }
  ];
  /* Skill-Leiste: Symbol aus dem Skill-Baum, Farbe nach Skill-Art */
  const SKILL_ARCANE = new Set(["step"]);
  function skillTile(g, name, extra) {
    let icon = "sword", tone = "";
    (g.tree || []).forEach(c => (c.skills || []).forEach(sk => { if (sk.name === name && sk.icon) icon = sk.icon; }));
    const preset = (extra && extra.icon) || (g.icons || {})[name];
    if (preset) [icon, tone = ""] = preset.split(":");
    if (!tone && SKILL_ARCANE.has(icon)) tone = "arcane";
    const main = name === g.main;
    return `<li class="gv-sk${tone ? " is-" + tone : ""}${main ? " is-main" : ""}${extra ? " is-small" : ""}" tabindex="0" aria-label="${escH(name)}${main ? " (Hauptschaden)" : ""}${extra ? ": " + escH(extra.desc) : ""}"><span class="face"><svg viewBox="-20 -20 40 40" aria-hidden="true"><defs><linearGradient id="sk-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c0"/><stop offset=".55" stop-color="#f0b24e"/><stop offset="1" stop-color="#a8601c"/></linearGradient></defs><g fill="url(#sk-gold)" stroke="url(#sk-gold)" stroke-linejoin="round">${TREE_ICONS[icon] || TREE_ICONS.sword}</g></svg></span><span class="tip">${escH(name)}${main ? "<small>Hauptschaden</small>" : ""}${extra ? `<small class="desc">${escH(extra.desc)}</small>` : ""}</span></li>`;
  }
  /* Talisman-Icons im Spiel-Look (eigene SVGs, keine Spielgrafiken) */
  const CHARM_SVG = {
    seal: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="cg-seal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7a1"/><stop offset=".5" stop-color="#d4a23a"/><stop offset="1" stop-color="#7a5414"/></linearGradient><radialGradient id="cg-gem" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#ff8a6a"/><stop offset=".5" stop-color="#c8121a"/><stop offset="1" stop-color="#4a0306"/></radialGradient></defs><path d="M20 6H44L60 32 44 58H20L4 32Z" fill="url(#cg-seal)" stroke="#4a3810" stroke-width="2"/><path d="M22 12H42L54 32 42 52H22L10 32Z" fill="none" stroke="#7a5c18" stroke-width="1.2" stroke-dasharray="2 3"/><path d="M32 17 45 32 32 47 19 32Z" fill="url(#cg-gem)" stroke="#3a0505" stroke-width="1.5"/><path d="M32 22 36 32 32 42 28 32Z" fill="#ff8f7a" opacity=".5"/></svg>`,
    set: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="cg-set" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".45" stop-color="#e2461c"/><stop offset="1" stop-color="#6e0d06"/></linearGradient><linearGradient id="cg-frame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a958d"/><stop offset="1" stop-color="#3a3632"/></linearGradient></defs><path d="M32 3 60 23 49 59H15L4 23Z" fill="url(#cg-frame)"/><path d="M32 10 53 25 45 53H19L11 25Z" fill="url(#cg-set)" stroke="#2a0a04" stroke-width="1.5"/><path d="M27 21h9l-2 4M32 21v21M27 42h10" stroke="#ffe7a0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M32 10 53 25 45 53H19L11 25Z" fill="none" stroke="#ffcf7a" stroke-opacity=".35"/></svg>`,
    mythic: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="cg-myth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6ccff"/><stop offset=".45" stop-color="#8f4fe0"/><stop offset="1" stop-color="#2e0f5e"/></linearGradient><linearGradient id="cg-frame2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a958d"/><stop offset="1" stop-color="#3a3632"/></linearGradient></defs><path d="M32 3 60 23 49 59H15L4 23Z" fill="url(#cg-frame2)"/><path d="M32 10 53 25 45 53H19L11 25Z" fill="url(#cg-myth)" stroke="#16052e" stroke-width="1.5"/><path d="M32 18 39 32 32 46 25 32Z" fill="none" stroke="#f3e6ff" stroke-width="3" stroke-linejoin="round"/></svg>`,
    triangle: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="cg-tri" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1efe9"/><stop offset=".5" stop-color="#a9a49b"/><stop offset="1" stop-color="#4e4a44"/></linearGradient></defs><path d="M5 9H59L32 60Z" fill="#2a2724" stroke="#0e0d0c" stroke-width="2" stroke-linejoin="round"/><path d="M12 13H52L32 52Z" fill="url(#cg-tri)" stroke="#3a3632" stroke-width="1.5" stroke-linejoin="round"/><path d="M32 18v24M27 22l5 4 5-4" fill="none" stroke="#2a2420" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    tabletViolet: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="cg-tabv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7c9ff"/><stop offset=".5" stop-color="#9a5ad8"/><stop offset="1" stop-color="#43196e"/></linearGradient></defs><path d="M11 8H53L50 15 54 50 32 59 10 50 14 15Z" fill="url(#cg-tabv)" stroke="#1c0a30" stroke-width="2"/><path d="M18 16H46L44 46 32 51 20 46Z" fill="none" stroke="#2c1048" stroke-width="1.5" opacity=".6"/><path d="M25 22v18M39 22v18M25 22h14M25 30h14M30 35l5 6" stroke="#f6e8ff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".9"/></svg>`,
    sealStar: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="cg-star" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#f0d6ff"/><stop offset=".45" stop-color="#8f3fe0"/><stop offset="1" stop-color="#2a0b52"/></radialGradient><linearGradient id="cg-starf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d4e8"/><stop offset="1" stop-color="#5a5468"/></linearGradient></defs><path d="M32 3 38 18 54 12 47 27 61 32 47 37 54 52 38 46 32 61 26 46 10 52 17 37 3 32 17 27 10 12 26 18Z" fill="url(#cg-starf)" stroke="#1a1626" stroke-width="1.5" stroke-linejoin="round"/><circle cx="32" cy="32" r="13" fill="url(#cg-star)" stroke="#1a0a30" stroke-width="1.5"/><path d="M27 29q5-6 10 0q-5 6-10 0Z" fill="#fff" opacity=".55"/></svg>`,
    unique: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="cg-uni" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ecd3a2"/><stop offset=".5" stop-color="#a87a44"/><stop offset="1" stop-color="#5a3a1c"/></linearGradient></defs><path d="M11 7H53L50 14 54 50 32 59 10 50 14 14Z" fill="url(#cg-uni)" stroke="#2b1a0b" stroke-width="2"/><path d="M18 16H46L44 46 32 51 20 46Z" fill="none" stroke="#3a2510" stroke-width="1.5" opacity=".6"/><path d="M26 22v20M38 22v20M26 22h12M26 31h12M31 36l4 6" stroke="#24150a" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`
  };
  const SEAL_BG = `<svg class="gv-seal-bg" viewBox="0 0 100 100" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = (k * 45 + 22.5) * Math.PI / 180, x = (50 + Math.sin(a) * 42).toFixed(1), y = (50 - Math.cos(a) * 42).toFixed(1); return `<circle cx="${x}" cy="${y}" r="7.5" fill="none" stroke="currentColor" stroke-width=".5"/><path d="M${x} ${(+y - 4).toFixed(1)}v8M${(+x - 3).toFixed(1)} ${(+y - 1).toFixed(1)}l3 2 3-2" fill="none" stroke="currentColor" stroke-width=".6"/>`; }).join("")}</svg>`;
  const RUNE_LOOK = {
    Igni: { shape: "shield", glow: "#ff9a3c", glyph: "M26 23h12M31 23v15h8" },
    Que:  { shape: "crest",  glow: "#c48bff", glyph: "M24 27q8-7 16 0M30 27v12M30 39h10" },
    Mal:  { shape: "round",  glow: "#fff4dc", glyph: "M33 18q-9 6 0 12q9 6 0 12q-6 4-2 8" },
    Lac:  { shape: "crest",  glow: "#c48bff", glyph: "M23 25l6 6 6-6 6 6M29 31v11h9" },
    Cir:  { shape: "shield", glow: "#ff9a3c", glyph: "M26 24h11l-3 5M31 24v14h8" },
    Vex:  { shape: "crest",  glow: "#c48bff", glyph: "M24 24q4 10 8 4q4-6 8 4M32 28v12" },
    Sol:  { shape: "shield", glow: "#ffffff", glyph: "M24 22h16M32 22v18M26 32q6 10 12 0", tone: "silver" }
  };
  const RUNE_SHAPES = {
    shield: "M14 14Q32 4 50 14L50 34Q50 50 32 58Q14 50 14 34Z",
    crest: "M10 14 22 18 32 10 42 18 54 14 50 40Q44 54 32 58Q20 54 14 40Z",
    round: "M32 6Q52 10 54 34Q54 56 32 58Q10 56 10 34Q12 10 32 6Z"
  };
  function runeSvg(name) {
    const r = RUNE_LOOK[name] || { shape: "shield", glow: "#e8a25f", glyph: "M32 20v24M26 26l6 5 6-5" };
    const violet = r.shape === "crest", silver = r.tone === "silver";
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="rg-${violet ? "v" : silver ? "w" : "s"}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${violet ? "#6e6280" : silver ? "#e6e4e0" : "#8a8076"}"/><stop offset="1" stop-color="${violet ? "#2a2434" : silver ? "#6c6862" : "#38322c"}"/></linearGradient></defs><path d="${RUNE_SHAPES[r.shape]}" fill="url(#rg-${violet ? "v" : silver ? "w" : "s"})" stroke="#15131a" stroke-width="2"/><path d="${r.glyph}" fill="none" stroke="${r.glow}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 3px ${r.glow})"/></svg>`;
  }
  const runeTiles = runes => `<div class="gv-runetiles">${runes.map(pair => `<div class="gv-runepair2">${pair.map(r => `<figure class="gv-runetile"><span class="tile">${runeSvg(r)}</span><figcaption>${escH(r)}</figcaption></figure>`).join('<i aria-hidden="true"></i>')}</div>`).join("")}</div>`;
  const RARITY = { unique: "Einzigartig", legendary: "Legendär · Aspekt", mythic: "Mythisch", runeword: "Runenwort" };
  const GEAR_SLOTS = ["Helm", "Brustrüstung", "Handschuhe", "Hose", "Stiefel", "Amulett", "Ring 1", "Ring 2", "Waffe", "Nebenhand"];
  const gvSoon = label => `<div class="gv-soon"><svg aria-hidden="true"><use href="#i-sigil"/></svg><h3>${label}</h3><p>Dieser Bereich wird gerade vom Orden ausgearbeitet und folgt in Kürze.</p></div>`;

  /* ---------- Skillbaum im Diablo-4-Stil (SVG) ---------- */
  let TREE_G = null;
  const TREE_ICONS = {
    hammer: '<path d="M-14 -14 H4 V-4 H-14 Z"/><path d="M4 -12 L9 -9 L4 -6 Z"/><path d="M-7 -4 L-4 -4 L6 15 L2 16 Z"/>',
    skulls: '<path d="M0-12 C7-12 10-6 9 0 C9 3 7 5 5 6 V10 H-5 V6 C-7 5 -9 3 -9 0 C-10-6 -7-12 0-12Z"/><circle cx="-11" cy="6" r="6"/><circle cx="11" cy="6" r="6"/><circle cx="-4" cy="-2" r="2.4" fill="#2a0d0d" stroke="none"/><circle cx="4" cy="-2" r="2.4" fill="#2a0d0d" stroke="none"/>',
    horns: '<path d="M-16-14 C-14-4 -10 0 -6 0 L-6 -4 C-10-6 -13-9 -16-14Z M16-14 C14-4 10 0 6 0 L6 -4 C10-6 13-9 16-14Z"/><path d="M-7-4 H7 L8 6 C6 12 3 15 0 15 C-3 15 -6 12 -8 6Z"/><path d="M-4 9 H4" stroke="#0d2a2a" stroke-width="2"/>',
    shout: '<path d="M-9-12 C2-14 10-8 10 0 C10 6 6 10 1 11 L1 15 H-8 V9 C-12 6 -13 1 -12-4 Z"/><path d="M-3 2 C-1 6 3 6 5 3 Z" fill="#0d2a2a" stroke="none"/><path d="M12-6 L16-9 M13 0 H17 M12 6 L16 9" stroke-width="2" fill="none"/>',
    rage: '<path d="M0-15 C9-15 13-8 12 0 C12 7 7 13 0 14 C-7 13 -12 7 -12 0 C-13-8 -9-15 0-15Z"/><path d="M-8-4 L-2-2 M8-4 L2-2" stroke="#2a0d0d" stroke-width="2.4"/><path d="M-5 5 C-2 9 2 9 5 5 L3 9 H-3 Z" fill="#2a0d0d" stroke="none"/>',
    fist: '<path d="M-10-6 C-10-11 -6-12 -4-10 V-13 C-4-16 1-16 1-13 V-12 C1-15 6-15 6-12 V-10 C6-13 11-13 11-9 V3 C11 10 6 15 0 15 C-6 15 -10 11 -10 5 Z"/><path d="M-10 0 C-6-2 -2 0 0 3" stroke="#2a1d05" stroke-width="2" fill="none"/>',
    polearm: '<path d="M-1-16 L3-16 L3 16 L-1 16 Z"/><path d="M1-17 L8-8 L1-4 Z M1-17 L-6-8 L1-4 Z"/>',
    sword: '<path d="M-2 -16h4v20h-4z M-9 4h18v3h-18z M-2 7h4v8h-4z" />',
    shield: '<path d="M0 -15 L12 -10 V1 C12 8 6 13 0 16 C-6 13 -12 8 -12 1 V-10 Z" /><path d="M0 -9 V10 M-6 0 H6" stroke="#2a0d0d" stroke-width="2.4" fill="none"/>',
    aura: '<circle r="6"/><g stroke-width="2.4" stroke-linecap="round"><path d="M0 -15V-10M0 10V15M-15 0H-10M10 0H15M-10.6 -10.6L-7 -7M7 7L10.6 10.6M-10.6 10.6L-7 7M7 -7L10.6 -10.6"/></g>',
    aura2: '<circle r="12" fill="none" stroke-width="2.6"/><path d="M0 -8 L7 -4 V2 C7 6 3 8 0 9 C-3 8 -7 6 -7 2 V-4 Z"/>',
    beam: '<path d="M-3 -16 H3 L6 6 H-6 Z"/><path d="M-12 12 H12 L9 15 H-9 Z"/>',
    tower: '<path d="M-11 15 V-5 H-7 V-12 H-3 V-5 H3 V-12 H7 V-5 H11 V15 H3 V7 H-3 V15 Z"/>',
    skull: '<path d="M0-14 C9-14 13-7 12 1 C12 5 9 7 7 8 V13 H-7 V8 C-9 7 -12 5 -12 1 C-13-7 -9-14 0-14Z"/><circle cx="-5" cy="0" r="3" fill="#2a0d0d"/><circle cx="5" cy="0" r="3" fill="#2a0d0d"/>',
    bomb: '<circle cy="3" r="10"/><path d="M4-7 L9-13" stroke-width="2.4"/><circle cx="10" cy="-14" r="2.5"/>',
    step: '<path d="M-12 10 C-4 6 2-2 4-12 L8-6 C5 2 0 8 -6 12Z"/><path d="M-14 0 H-4 M-12-6 H-2" stroke-width="2"/>',
    chain: '<rect x="-12" y="-6" width="10" height="12" rx="5" fill="none" stroke-width="3"/><rect x="2" y="-6" width="10" height="12" rx="5" fill="none" stroke-width="3"/><path d="M-4 0H4" stroke-width="3"/>',
    demon: '<path d="M-12-14 L-6-4 H6 L12-14 L10 4 C8 10 4 14 0 14 C-4 14 -8 10 -10 4Z"/><path d="M-5 2h3M2 2h3" stroke="#2a0d0d" stroke-width="2"/>',
    mount: '<path d="M-13 8 C-10-2 -2-6 6-6 L10-13 L12-4 C14 0 12 6 8 8 L8 14 H4 V9 H-6 V14 H-10 V8Z"/>'
  };
  const svgEsc = t => String(t).replace(/[&<>"]/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[m]));
  function wrapWords(t, max) {
    const words = String(t).split(" "), lines = []; let cur = "";
    words.forEach(w => { if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
    if (cur) lines.push(cur); return lines.slice(0, 3);
  }
  function drawTree(root) {
    const g = TREE_G; if (!g || !root) return;
    const host = root.querySelector("[data-tree]"), tip = root.querySelector(".d4-tip");
    if (!host) return;
    const narrow = host.clientWidth < 720;
    const W = narrow ? 470 : 1000, trunkX = narrow ? 28 : 500;
    const R = { skill: 30, up: 12, key: 15 };
    let y = 70; const parts = [], lines = [], nodes = [], labels = [], hubs = [], info = {};
    let nid = 0;
    const addInfo = o => { const k = "n" + (nid++); info[k] = o; return k; };
    const line = (x1, y1, x2, y2, on, curve) => {
      const mx = (x1 + x2) / 2, d = curve ? `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}` : `M${x1} ${y1} L${x2} ${y2}`;
      lines.push(`<path class="tl${on ? " on" : ""}" d="${d}"/>`);
    };
    const upLabel = (x, yy, text, on, size) => {
      wrapWords(text, narrow ? 15 : 17).forEach((l, i) => labels.push(`<text class="tlab up${on ? " on" : ""}" x="${x}" y="${yy + i * (size + 2)}" font-size="${size}">${svgEsc(l)}</text>`));
    };
    function skillAt(sk, sx, sy, dir) {
      const k = addInfo({ t: sk.name, sub: `Fertigkeit · ${sk.pts}/${sk.max} Punkte`, d: sk.note || "", main: sk.main });
      // Verbesserungen (innerer Ring) & Schlüssel-Upgrades (äußerer Ring)
      const normals = sk.ups.filter(u => !u.key), key = sk.ups.find(u => u.key);
      const nAng = normals.length === 1 ? [-52] : normals.length === 2 ? [-56, 56] : [-60, 0, 60];
      const rN = narrow ? 92 : 108, rK = narrow ? 172 : 212, rB = narrow ? 112 : 128;
      normals.forEach((u, i) => {
        const a = nAng[i] * Math.PI / 180, ux = sx + dir * rN * Math.cos(a), uy = sy + rN * Math.sin(a);
        line(sx, sy, ux, uy, true);
        const uk = addInfo({ t: u.n, sub: "Verbesserung · 1/1" + (u.rec ? " · Empfehlung" : ""), d: u.d });
        nodes.push(`<g class="tn up on" data-k="${uk}" tabindex="0" transform="translate(${ux} ${uy})"><circle r="${R.up}"/><circle class="core" r="${R.up - 5}"/></g>`);
        { const fs = narrow ? 11 : 12, n = wrapWords(u.n, narrow ? 15 : 17).length; upLabel(ux, uy < sy ? uy - R.up - 8 - (n - 1) * (fs + 2) : uy + R.up + 14, u.n, true, fs); }
      });
      if (key) {
        const bx = sx + dir * rB, by = sy;
        line(sx, sy, bx, by, true);
        lines.push(`<circle class="tbranch on" cx="${bx}" cy="${by}" r="4"/>`);
        const opts = [{ n: key.n, on: true, d: key.d, rec: key.rec }].concat((sk.alts || ["", ""]).map(n => ({ n, on: false })));
        const order = [opts[1], opts[0], opts[2]]; const kAng = [-26, 0, 26];
        order.forEach((o, i) => {
          const a = kAng[i] * Math.PI / 180, kx = sx + dir * rK * Math.cos(a), ky = sy + rK * Math.sin(a);
          line(bx, by, kx, ky, o.on, true);
          const kk = o.n ? addInfo({ t: o.n, sub: o.on ? "Schlüssel-Upgrade · gewählt" + (o.rec ? " · Empfehlung" : "") : "Schlüssel-Upgrade · nicht gewählt", d: o.d || "Alternative, die in diesem Build nicht genommen wird." }) : "";
          nodes.push(`<g class="tn key${o.on ? " on" : ""}${o.n ? "" : " ghost"}" ${kk ? `data-k="${kk}" tabindex="0"` : ""} transform="translate(${kx} ${ky})"><rect x="-${R.key}" y="-${R.key}" width="${R.key * 2}" height="${R.key * 2}" transform="rotate(45)"/><rect class="core" x="-6" y="-6" width="12" height="12" transform="rotate(45)"/></g>`);
          if (o.n) upLabel(kx, ky + R.key + 16, o.n, o.on, narrow ? 11 : 12);
        });
      }
      nodes.push(`<g class="tn skill on${sk.main ? " main" : ""}" data-k="${k}" tabindex="0" transform="translate(${sx} ${sy})">
        <rect class="frame" x="-${R.skill}" y="-${R.skill}" width="${R.skill * 2}" height="${R.skill * 2}" rx="6"/>
        <rect class="inner" x="-${R.skill - 6}" y="-${R.skill - 6}" width="${(R.skill - 6) * 2}" height="${(R.skill - 6) * 2}" rx="4"/>
        <g class="ico">${TREE_ICONS[sk.icon] || TREE_ICONS.shield}</g>
        <g transform="translate(0 ${R.skill + 4})"><rect class="pts" x="-22" y="0" width="44" height="18" rx="3"/><text class="ptst" y="13">${sk.pts}/${sk.max}</text></g></g>`);
      labels.push(`<text class="tlab skill" x="${sx}" y="${sy + R.skill + 42}">${svgEsc(sk.name)}</text>`);
    }
    function ghostSkill(sx, sy, dir) {
      lines.push(`<path class="tl" d="M${sx} ${sy} L${sx + dir * 70} ${sy - 40} M${sx} ${sy} L${sx + dir * 70} ${sy + 40}"/>`);
      nodes.push(`<g class="tn skill ghost" transform="translate(${sx} ${sy})"><rect class="frame" x="-24" y="-24" width="48" height="48" rx="5"/></g>
        <g class="tn up ghost" transform="translate(${sx + dir * 70} ${sy - 40})"><circle r="9"/></g><g class="tn up ghost" transform="translate(${sx + dir * 70} ${sy + 40})"><circle r="9"/></g>`);
    }
    const hubYs = [];
    g.tree.forEach((cat, ci) => {
      if (narrow) {
        const hubY = y; hubYs.push(hubY);
        hubs.push({ y: hubY, name: cat.cat });
        cat.skills.forEach((sk, si) => {
          const sy = hubY + 150 + si * 250, sx = 112;
          line(trunkX, sy - 60, sx, sy, true, true);
          skillAt(sk, sx, sy, 1);
        });
        y = hubY + 150 + (cat.skills.length - 1) * 250 + 170;
      } else {
        const hubY = y + 150; hubYs.push(hubY);
        hubs.push({ y: hubY, name: cat.cat });
        // ab 3 Fertigkeiten pro Gruppe: weitere Paare in eigener Reihe darunter
        const rows = Math.ceil(cat.skills.length / 2);
        const dirs = cat.skills.length === 1 ? [ci % 2 ? 1 : -1] : cat.skills.map((_, si) => si % 2 ? 1 : -1);
        cat.skills.forEach((sk, si) => {
          const dir = dirs[si], sx = trunkX + dir * 190, sy = hubY + Math.floor(si / 2) * 320;
          line(trunkX, sy, sx, sy, true);
          skillAt(sk, sx, sy, dir);
        });
        if (cat.skills.length === 1) {
          const od = -dirs[0];
          [[-70], [70]].forEach(([dy]) => { line(trunkX, hubY, trunkX + od * 170, hubY + dy, false, true); ghostSkill(trunkX + od * 170, hubY + dy, od); });
        }
        y = hubY + (rows - 1) * 320 + 150;
      }
    });
    const H = y + 30;
    const trunk = `<path class="trunk" d="M${trunkX} ${hubYs[0]} V${hubYs[hubYs.length - 1]}"/><path class="trunk on" d="M${trunkX} ${hubYs[0]} V${hubYs[hubYs.length - 1]}"/>`;
    const hubSvg = hubs.map(h => `<g class="hub" transform="translate(${trunkX} ${h.y})"><rect x="-15" y="-15" width="30" height="30" transform="rotate(45)"/><rect class="core" x="-7" y="-7" width="14" height="14" transform="rotate(45)"/>
      <text class="hubt" x="${narrow ? 26 : 0}" y="${narrow ? 5 : -30}" text-anchor="${narrow ? "start" : "middle"}">${svgEsc(h.name.toUpperCase())}</text></g>`).join("");
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Skillbaum des Builds">
      <defs>
        <filter id="tGlow" filterUnits="userSpaceOnUse" x="-50" y="-50" width="${W + 100}" height="${H + 100}"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <radialGradient id="tSkill" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#5a1414"/><stop offset="1" stop-color="#1a0a0c"/></radialGradient>
        <linearGradient id="tFrame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2c27b"/><stop offset=".5" stop-color="#9a5a22"/><stop offset="1" stop-color="#e3a35a"/></linearGradient>
      </defs>
      ${trunk}<g>${lines.join("")}</g><g>${hubSvg}</g><g>${nodes.join("")}</g><g>${labels.join("")}</g></svg>`;
    // Tooltip
    const wrap = host.parentElement;
    const show = el => {
      const o = info[el.dataset.k]; if (!o) return;
      tip.innerHTML = `<b>${svgEsc(o.t)}</b><small>${svgEsc(o.sub)}</small>${o.d ? `<p>${svgEsc(o.d)}</p>` : ""}`;
      tip.hidden = false;
      const wr = wrap.getBoundingClientRect(), r = el.getBoundingClientRect();
      const tw = Math.min(300, wr.width - 16);
      tip.style.width = tw + "px";
      let left = r.left - wr.left + r.width / 2 - tw / 2; left = Math.max(8, Math.min(wr.width - tw - 8, left));
      let top = r.bottom - wr.top + 10;
      tip.style.left = left + "px"; tip.style.top = top + "px";
      host.querySelectorAll(".tn.sel").forEach(n => n.classList.remove("sel")); el.classList.add("sel");
    };
    const hide = () => { tip.hidden = true; host.querySelectorAll(".tn.sel").forEach(n => n.classList.remove("sel")); };
    host.querySelectorAll(".tn[data-k]").forEach(el => {
      el.addEventListener("mouseenter", () => show(el)); el.addEventListener("focus", () => show(el));
      el.addEventListener("click", e => { e.stopPropagation(); show(el); });
      el.addEventListener("mouseleave", hide); el.addEventListener("blur", hide);
    });
    host.addEventListener("click", hide);
  }
  let treeResizeT;
  addEventListener("resize", () => { clearTimeout(treeResizeT); treeResizeT = setTimeout(() => { const p = gv.querySelector("#gvp-tree:not([hidden])"); if (p) drawTree(p); }, 200); });
  gv.addEventListener("click", e => {
    const b = e.target.closest("[data-tree-toggle]"); if (!b) return;
    const list = gv.querySelector("[data-tree-list]"), open = list.hidden;
    list.hidden = !open; b.setAttribute("aria-expanded", open); b.textContent = open ? "Liste ausblenden" : "Als Liste anzeigen";
  });
  function gvSelect(id, focus) {
    gv.querySelectorAll(".gv-tab").forEach(t => { const on = t.dataset.tab === id; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    gv.querySelectorAll(".gv-panel").forEach(p => { p.hidden = p.id !== "gvp-" + id; });
    if (id === "tree") drawTree(gv.querySelector("#gvp-tree"));
  }
  gv.addEventListener("click", e => { const t = e.target.closest(".gv-tab"); if (t) gvSelect(t.dataset.tab); });
  gv.addEventListener("keydown", e => {
    const t = e.target.closest(".gv-tab"); if (!t || !["ArrowRight","ArrowLeft"].includes(e.key)) return;
    const ids = GV_TABS.map(x => x.id), i = ids.indexOf(t.dataset.tab);
    gvSelect(ids[(i + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length], true); e.preventDefault();
  });
  function renderTree(g) {
    const total = g.tree.reduce((a, c) => a + c.skills.reduce((b, k) => b + k.pts + k.ups.length, 0), 0);
    const cats = g.tree.map((c, ci) => `
      <section class="gv-tree-cat">
        <header class="gv-tree-head"><span class="gv-tree-gem" aria-hidden="true"></span><h3>${escH(c.cat)}</h3></header>
        ${c.skills.map(k => `
          <div class="gv-tree-skill${k.main ? " is-main" : ""}">
            <div class="gv-tree-node"><b>${escH(k.name)}</b><span class="gv-pts${k.pts === k.max ? " is-max" : ""}">${k.pts}/${k.max}</span></div>
            ${k.note ? `<p class="gv-tree-note">${escH(k.note)}</p>` : ""}
            <ul class="gv-tree-ups">${k.ups.map(u => `<li class="${u.key ? "is-key" : ""}"><span class="gv-up-dot" aria-hidden="true">${u.key ? "◆" : "✓"}</span><div><b>${escH(u.n)}</b>${u.key ? `<em class="gv-badge">Schlüssel-Upgrade</em>` : ""}${u.rec ? `<em class="gv-badge rec">Empfehlung</em>` : ""}<small>${escH(u.d)}</small></div><span class="gv-pts small">1/1</span></li>`).join("")}</ul>
          </div>`).join("")}
      </section>`).join("");
    TREE_G = g;
    return `<div class="gv-panel" role="tabpanel" id="gvp-tree" aria-labelledby="gvt-tree" hidden>
      <section class="gv-section">
        <h2>Skillbaum</h2>
        <p class="gv-legend"><span><i class="ga">◆</i> Schlüssel-Upgrade</span><span><i style="color:#ff6b6b">●</i> geskillt</span><span><i>●</i> nicht geskillt</span><span>Insgesamt <b style="color:var(--gold-hi)">${total}</b> Punkte</span><span>Tipp: Fahr über einen Knoten oder tippe ihn an.</span></p>
        <div class="d4-tree-wrap"><div class="d4-tree" data-tree></div><div class="d4-tip" role="status" aria-live="polite" hidden></div></div>
        <button type="button" class="btn btn--ghost btn--sm d4-tree-toggle" data-tree-toggle aria-expanded="false">Als Liste anzeigen</button>
        <div class="gv-tree" data-tree-list hidden>${cats}</div>
        <p class="gv-tree-foot">${escH(g.treeNote || "Punktzahlen laut d4builds. Mit „Empfehlung“ markierte Verbesserungen waren dort nicht lesbar und stammen aus aktuellen Season-15-Guides für diesen Build.")}</p>
      </section>
    </div>`;
  }
  function boardSvg(b, big) {
    const N = 21, S = 20, [gq, gr] = b.gpos; let cells = "", lit = 0;
    const R = 5, inR = (q, r) => Math.abs(q - gq) + Math.abs(r - gr) <= R;
    b.grid.forEach((row, r) => [...row].forEach((t, q) => {
      if (t === " ") return;
      const x = q * S, y = r * S, cx = x + S / 2, cy = y + S / 2;
      const edge = (r === 0 || r === N - 1 || q === 0 || q === N - 1) && (q === 10 || r === 10);
      if (edge) { cells += `<g class="pn gate"><circle cx="${cx}" cy="${cy}" r="7"/><circle class="in" cx="${cx}" cy="${cy}" r="3"/></g>`; return; }
      if (t === "G") { cells += `<g class="pn glyph" style="--d:${0}s"><rect x="${x + 1.5}" y="${y + 1.5}" width="${S - 3}" height="${S - 3}" rx="3"/><circle class="ring" cx="${cx}" cy="${cy}" r="7"/><circle class="in" cx="${cx}" cy="${cy}" r="3.4"/></g>`; return; }
      const on = "OBYL".includes(t); if (on) lit++;
      const d = ((Math.abs(q - gq) + Math.abs(r - gr)) * 0.12).toFixed(2);
      let inner = "";
      if (t === "O") inner = `<circle class="ico o" cx="${cx}" cy="${cy}" r="5"/>`;
      else if (t === "B") inner = `<circle class="ring b" cx="${cx}" cy="${cy}" r="6.4"/><circle class="ico o" cx="${cx}" cy="${cy}" r="3.6"/>`;
      else if (t === "Y") inner = `<circle class="ring y" cx="${cx}" cy="${cy}" r="6.6"/><circle class="ico y" cx="${cx}" cy="${cy}" r="3.6"/>`;
      else if (t === "L") inner = `<circle class="ring l" cx="${cx}" cy="${cy}" r="7.4"/><circle class="ico l" cx="${cx}" cy="${cy}" r="4.4"/>`;
      else inner = `<path class="ico d" d="M${cx - 3} ${cy - 4}v8M${cx} ${cy - 4}v8M${cx + 3} ${cy - 4}v8"/>`;
      cells += `<g class="pn ${t === "g" ? "green" : on ? "on t" + t : "off"}" style="--d:${d}s"><rect x="${x + 1.5}" y="${y + 1.5}" width="${S - 3}" height="${S - 3}" rx="3"/>${inner}</g>`;
    }));
    // rote Umrandung des Glyphenradius
    let path = "";
    for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) {
      if (!inR(q, r)) continue; const x = q * S, y = r * S;
      if (!inR(q, r - 1)) path += `M${x} ${y}h${S}`;
      if (!inR(q, r + 1)) path += `M${x} ${y + S}h${S}`;
      if (!inR(q - 1, r)) path += `M${x} ${y}v${S}`;
      if (!inR(q + 1, r)) path += `M${x + S} ${y}v${S}`;
    }
    return { svg: `<svg viewBox="-6 -6 ${N * S + 12} ${N * S + 12}" aria-hidden="true">${cells}<path class="pg-radius" d="${path}"/></svg>`, lit };
  }
  function pgInfo(P, i) {
    const x = P.boards[i], r = boardSvg(x);
    return `<div class="pg-big">${r.svg}</div><div class="pg-txt"><b>${escH(x.name)}</b><small>Glyphe: ${escH(x.glyph)} · Brett ${i + 1} von ${P.boards.length} · ${r.lit} aktivierte Spezialknoten</small><p>${escH(x.d)}</p>${x.en ? `<p class="pg-hint">${escH(x.en)}</p>` : ""}<p class="pg-hint">Tipp: Klick auf ein anderes Brett oben, um es hier groß anzusehen.</p></div>`;
  }
  function renderParagon(g) {
    const P = g.paragon; TREE_G = g;
    const tiles = P.boards.map((b, i) => `
      <button type="button" class="pg-board${b.start ? " is-start" : ""}" style="grid-column:${b.col};grid-row:${b.row}" data-pg="${i}" aria-label="${escH(b.name)}, Glyphe ${escH(b.glyph)}">
        <span class="pg-title"><i aria-hidden="true">▲</i><b>${escH(b.name)}</b><em>(${escH(b.glyph)})</em></span>
        ${boardSvg(b).svg}
        <span class="pg-no">${i + 1}</span>
      </button>`).join("");
    return `<div class="gv-panel" role="tabpanel" id="gvp-paragon" aria-labelledby="gvt-paragon" hidden>
      <section class="gv-section">
        <h2>Paragon-Bretter</h2>
        <p class="gv-legend"><span><i style="color:#f3a849">●</i> aktivierter Knoten</span><span><i style="color:#4b7fe0">◎</i> magisch</span><span><i style="color:#e7b630">◎</i> selten</span><span><i style="color:#e8742a">◉</i> legendär</span><span><i style="color:#d33">◉</i> Glyphensockel</span><span><i style="color:#9b2a2a">▢</i> Glyphenradius</span>${P.points ? `<span><b style="color:var(--gold-hi)">${P.points}</b> Paragon-Punkte</span>` : ""}</p>
        <div class="pg-map">${tiles}</div>
        <div class="pg-info" data-pg-info>${pgInfo(P, 0)}</div>
        <div class="gv-affix-grid">
          <div class="gv-affix-box"><h3>Reihenfolge der Bretter</h3><ol>${P.boards.map(b => `<li><b>${escH(b.name)}</b><small>Glyphe: ${escH(b.glyph)}${b.en ? `<br>${escH(b.en)}` : ""}</small></li>`).join("")}</ol></div>
          <div class="gv-affix-box"><h3>Tipps zu den Glyphen</h3><ol>${P.tips.map(t => `<li><b>${escH(t)}</b></li>`).join("")}</ol></div>
        </div>
        <p class="gv-tree-foot">${escH(P.note || "Lage der Bretter und Punktzahl laut d4builds. Brett- und Glyphennamen aus aktuellen Season-15-Guides für diesen Build. Die Knoten wurden aus dem Screenshot von d4builds nachgebaut.")}</p>
      </section>
    </div>`;
  }
  gv.addEventListener("click", e => {
    const b = e.target.closest("[data-pg]"); if (!b || !TREE_G || !TREE_G.paragon) return;
    const P = TREE_G.paragon, i = +b.dataset.pg, x = P.boards[i];
    gv.querySelectorAll(".pg-board").forEach(t => t.classList.toggle("is-sel", t === b));
    const box = gv.querySelector("[data-pg-info]");
    box.innerHTML = pgInfo(P, i); box.classList.remove("pg-pop"); void box.offsetWidth; box.classList.add("pg-pop");
  });
  /* ---------- Söldner ---------- */
  const MERC_IC = {
    eye: '<path d="M-13 0 C-7-9 7-9 13 0 C7 9 -7 9 -13 0Z"/><circle r="4.5" fill="#1a0f08"/><circle r="2"/>',
    root: '<path d="M0-13 L11-6 V3 C11 9 5 13 0 15 C-5 13 -11 9 -11 3 V-6 Z"/><path d="M0-7V8M-5 0H5" stroke="#1a0f08" stroke-width="2.4"/>',
    tower: '<path d="M-9-12H9V6L0 14L-9 6Z"/><path d="M-5-8H5" stroke="#0e1426" stroke-width="2"/>',
    slam: '<path d="M-2-13H2V2H-2Z"/><path d="M-12 8 L-6 2 L0 7 L6 2 L12 8 Z"/>',
    lion: '<circle r="7"/><path d="M-10-4 L-7-10 L-3-7 L0-11 L3-7 L7-10 L10-4" fill="none" stroke-width="2"/>',
    spear: '<path d="M0-13 L3-6 H1 V12 H-1 V-6 H-3 Z"/>',
    aegis: '<circle r="9" fill="none" stroke-width="2.4"/><circle r="3"/>',
    flame: '<path d="M0-12 C6-4 8 2 0 11 C-8 2 -6-4 0-12 Z"/>',
    face: '<ellipse rx="8" ry="10"/><path d="M-4-2h2M2-2h2M-4 5 Q0 8 4 5" stroke="#1a0f08" stroke-width="2" fill="none"/>',
    crater: '<circle r="10" fill="none" stroke-width="2"/><circle r="5" fill="none" stroke-width="2"/><circle r="1.6"/>',
    throw: '<circle cx="-3" r="7"/><path d="M5-6 L12 0 L5 6" fill="none" stroke-width="2.2"/>',
    bastion: '<path d="M-11 12V-4H-7V-10H-3V-4H3V-10H7V-4H11V12Z"/>',
    skull: '<circle cy="-2" r="7"/><rect x="-4" y="4" width="8" height="6"/><path d="M-3-3h2M1-3h2" stroke="#1a0f08" stroke-width="2"/>',
    wolf: '<path d="M-9 8 L-7-8 L-3-3 H3 L7-8 L9 8 L0 12 Z"/>',
    shard: '<path d="M0-12 L8 0 L0 12 L-8 0 Z"/><path d="M-4-4 L4 4" stroke="#1a0f08" stroke-width="1.6"/>',
    cross: '<path d="M-2-11H2V-2H11V2H2V11H-2V2H-11V-2H-2Z"/>',
    star: '<path d="M0-11 L3-3 L11-3 L5 2 L7 10 L0 5 L-7 10 L-5 2 L-11-3 L-3-3 Z"/>',
    heart: '<path d="M0 10 C-12 2 -10-9 -3-8 C-1-8 0-6 0-5 C0-6 1-8 3-8 C10-9 12 2 0 10 Z"/>'
  };
  function mercPortrait(kind) {
    if (kind === "raheir") return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="mpR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a22"/><stop offset="1" stop-color="#120c0a"/></linearGradient></defs><rect width="64" height="64" fill="url(#mpR)"/>
      <path d="M10 64 C12 48 22 44 32 44 C42 44 52 48 54 64Z" fill="#4a3a30"/><path d="M14 64 C16 52 24 49 32 49 C40 49 48 52 50 64Z" fill="#6b5a48"/>
      <ellipse cx="32" cy="30" rx="12" ry="14" fill="#b07a55"/><path d="M19 22 C22 12 42 12 45 22 L45 25 L19 25 Z" fill="#b8282a"/><path d="M44 24 L52 30 L46 31Z" fill="#9a1f20"/>
      <path d="M22 36 C26 46 38 46 42 36 C40 42 24 42 22 36Z" fill="#5a3a24"/><path d="M26 30h4M34 30h4" stroke="#2a1a10" stroke-width="2"/></svg>`;
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="mpV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2e28"/><stop offset="1" stop-color="#140e0c"/></linearGradient></defs><rect width="64" height="64" fill="url(#mpV)"/>
      <path d="M8 64 C10 48 22 44 32 44 C42 44 54 48 56 64Z" fill="#5a3022"/>
      <path d="M14 34 C8 14 24 6 32 8 C44 6 58 16 50 36 C54 26 46 14 32 14 C20 14 12 24 14 34Z" fill="#d8d0c4"/>
      <ellipse cx="32" cy="31" rx="11" ry="13" fill="#a8775a"/><path d="M18 26 C14 40 20 48 22 50 M46 26 C50 40 44 48 42 50" stroke="#cfc6b8" stroke-width="4" fill="none"/>
      <path d="M26 30h4M34 30h4" stroke="#2a1a10" stroke-width="2"/><path d="M27 38 Q32 40 37 38" stroke="#4a2a1a" stroke-width="1.6" fill="none"/></svg>`;
  }
  const MERC_IMG = {"hired": "assets/images/merc-hired.png", "reinf": "assets/images/merc-hired-2.png", "skill": "assets/images/merc-hired-3.png", "opp": "assets/images/merc-hired-4.png"};
  /* ---------- Kriegspläne ---------- */
  const WAR_IC = {
    wisp: '<path d="M0-13 C7-6 9 0 5 6 C3 10 -3 10 -5 6 C-9 0 -7-6 0-13Z"/><circle cy="2" r="3" fill="#1a0f08"/>',
    door: '<path d="M-10 13 V-4 C-10-11 -5-14 0-14 C5-14 10-11 10-4 V13 Z"/><path d="M-5 13 V-2 C-5-6 5-6 5-2 V13" fill="#1a0f08"/>',
    flame: '<path d="M0-14 C7-5 10 1 6 8 C4 12 -4 12 -6 8 C-10 1 -6-5 0-14Z"/><path d="M0-2 C3 2 3 6 0 8 C-3 6 -3 2 0-2Z" fill="#1a0f08"/>',
    gate: '<path d="M-12 13 V-6 L0-14 L12-6 V13 H6 V0 H-6 V13 Z"/>',
    skull: '<path d="M0-12 C8-12 11-6 10 1 C10 4 8 6 6 7 V11 H-6 V7 C-8 6 -10 4 -10 1 C-11-6 -8-12 0-12Z"/><circle cx="-4" cy="0" r="2.6" fill="#1a0f08"/><circle cx="4" cy="0" r="2.6" fill="#1a0f08"/>',
    horde: '<path d="M-13 10 L-9-6 L-5 2 L0-12 L5 2 L9-6 L13 10 Z"/>',
    pit: '<ellipse cy="4" rx="12" ry="6"/><ellipse cy="4" rx="7" ry="3" fill="#1a0f08"/><path d="M-2-14 H2 V-2 H-2Z"/>'
  };
  function renderWar(g) {
    const cards = g.war.map(a => `<article class="wp-card">
        <header class="wp-head"><span class="wp-ic"><svg viewBox="-16 -16 32 32" aria-hidden="true">${WAR_IC[a.ic] || WAR_IC.skull}</svg></span><h3>${escH(a.act)}</h3><span class="wp-count">${a.nodes.length}/${a.nodes.length}</span></header>
        <ul>${a.nodes.map(n => `<li class="${n.key ? "is-key" : ""}"><i aria-hidden="true">${n.key ? "◆" : "●"}</i><div><b>${escH(n.n)}</b><small>${escH(n.d)}</small></div></li>`).join("")}</ul>
      </article>`).join("");
    return `<div class="gv-panel" role="tabpanel" id="gvp-war" aria-labelledby="gvt-war" hidden>
      <section class="gv-section">
        <h2>Kriegspläne</h2>
        <p class="gv-legend"><span><i style="color:var(--gold-hi)">●</i> gewählter Knoten</span><span><i style="color:var(--fire)">◆</i> Schlüsselknoten</span></p>
        <div class="wp-grid">${cards}</div>
        ${g.warNote ? `<p class="gv-tree-foot">${escH(g.warNote)}</p>` : ""}
      </section>
    </div>`;
  }
  function renderMerc(g) {
    const M = g.merc, T = M.tree; TREE_G = g;
    const nodes = [], lines = [], info = {}; let k = 0;
    const add = (n, x, y, big, rootN) => {
      const id = "m" + (k++); info[id] = n;
      const on = n.on || rootN;
      const shape = rootN ? `<circle r="26" class="fr"/><circle r="20" class="bg"/>` : big ? `<rect x="-26" y="-26" width="52" height="52" rx="3" class="fr"/><rect x="-21" y="-21" width="42" height="42" rx="2" class="bg"/>` : `<circle r="17" class="fr"/><circle r="13" class="bg"/>`;
      nodes.push(`<g class="mn${on ? " on" : ""}${big ? " big" : ""}${rootN ? " root" : ""}" data-m="${id}" tabindex="0" transform="translate(${x} ${y})">${shape}<g class="ic" transform="scale(${big || rootN ? 1.25 : .9})">${MERC_IC[n.ic] || ""}</g>
        ${rootN ? "" : `<g transform="translate(${big ? 14 : 4} ${big ? 32 : 24})"><rect class="pt" x="-15" y="-9" width="30" height="16" rx="2"/><text y="3">${on ? 1 : 0}/1</text></g>`}</g>`);
      return { x, y, on };
    };
    const L = (a, b, on) => lines.push(`<path class="ml${on ? " on" : ""}" d="M${a.x} ${a.y} L${b.x} ${b.y}"/>`);
    const root = add(T.root, 380, 60, false, true);
    const coreX = [210, 550], pasX = [[150, 270], [490, 610]], icX = [[160, 300], [460, 600]];
    const sub = [], icons = [];
    T.cores.forEach((c, ci) => {
      const cn = add(c, coreX[ci], 170, true); L(root, cn, c.on);
      const ps = c.pas.map((p, pi) => { const pn = add(p, pasX[ci][pi], 280, false); L(cn, pn, p.on); return { p, pn }; });
      c.ics.forEach((ic, ii) => {
        const inode = add(ic, icX[ci][ii], 390, true);
        ps.forEach(({ p, pn }) => L(pn, inode, p.on && ic.on));
        ic.sub.forEach((sn, si) => { const sx = icX[ci][ii] + (si ? 42 : -42); const snode = add(sn, sx, 500, false); L(inode, snode, sn.on && ic.on); });
      });
    });
    const svg = `<svg viewBox="0 0 760 545" width="100%" role="img" aria-label="Fertigkeitsbaum von ${escH(M.hired.name)}">
      <defs><filter id="mGlow" filterUnits="userSpaceOnUse" x="-50" y="-50" width="860" height="650"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <g>${lines.join("")}</g><g>${nodes.join("")}</g></svg>`;
    const chosen = [T.root].concat(...T.cores.filter(c => c.on).map(c => [c, ...c.pas.filter(p => p.on), ...c.ics.filter(i => i.on).flatMap(i => [i, ...i.sub.filter(s => s.on)])]));
    MERC_INFO = info;
    const card = (lab, title, sub, art, cls) => `<div class="mc ${cls || ""}"><span class="mc-lab">${lab}</span><div class="mc-art">${art}</div><b>${escH(title)}</b><small>${escH(sub)}</small></div>`;
    return `<div class="gv-panel" role="tabpanel" id="gvp-merc" aria-labelledby="gvt-merc" hidden>
      <section class="gv-section">
        <h2>Söldner</h2>
        <div class="mc-row">
          ${card("Söldner", M.hired.name, M.hired.title, `<img src="${(M.img || MERC_IMG).hired}" alt="${escH(M.hired.name)}">`, "is-hired")}
          ${card("Verstärkung", M.reinf.name, M.reinf.title, `<img src="${(M.img || MERC_IMG).reinf}" alt="${escH(M.reinf.name)}">`)}
          ${card("Fertigkeit", M.skill.name, "Verstärkung", `<img src="${(M.img || MERC_IMG).skill}" alt="">`, "is-skill")}
          ${card("Gelegenheit", M.opp.name, "Auslöser", `<img src="${(M.img || MERC_IMG).opp}" alt="">`, "is-opp")}
        </div>
        <div class="mc-desc">
          <p><b>${escH(M.hired.name)}</b> ${escH(M.hired.d)}</p>
          <p><b>${escH(M.reinf.name)}</b> ${escH(M.reinf.d)} <b>${escH(M.skill.name)}:</b> ${escH(M.skill.d)} <b>Auslöser:</b> ${escH(M.opp.d)}</p>
        </div>
        <div class="d4-tree-wrap merc-wrap"><div class="merc-tree">${svg}</div><div class="d4-tip merc-tip" hidden></div></div>
        <div class="gv-affix-box mc-path"><h3>Gewählter Weg für ${escH(M.hired.name)}</h3><ol>${chosen.map(n => `<li><b>${escH(n.n)}</b><small>${escH(n.d)}</small></li>`).join("")}</ol></div>
        <p class="gv-tree-foot">${escH(M.note || "Gewählte Knoten laut d4builds-Screenshot, Namen und Beschreibungen aus der deutschen Diablo-4-Datenbank.")}</p>
      </section>
    </div>`;
  }
  let MERC_INFO = {};
  const mercShow = el => {
    const wrap = el.closest(".merc-wrap"), tip = wrap.querySelector(".merc-tip"), n = MERC_INFO[el.dataset.m]; if (!n) return;
    tip.innerHTML = `<b>${escH(n.n)}</b><small>${n.on || el.classList.contains("root") ? "Gewählt" : "Nicht gewählt"}</small><p>${escH(n.d)}</p>`; tip.hidden = false;
    const wr = wrap.getBoundingClientRect(), r = el.getBoundingClientRect(), tw = Math.min(280, wr.width - 16);
    tip.style.width = tw + "px"; tip.style.left = Math.max(8, Math.min(wr.width - tw - 8, r.left - wr.left + r.width / 2 - tw / 2)) + "px"; tip.style.top = (r.bottom - wr.top + 8) + "px";
  };
  gv.addEventListener("mouseover", e => { const el = e.target.closest(".mn"); if (el) mercShow(el); });
  gv.addEventListener("focusin", e => { const el = e.target.closest(".mn"); if (el) mercShow(el); });
  gv.addEventListener("click", e => { const el = e.target.closest(".mn"); if (el) mercShow(el); });
  gv.addEventListener("mouseout", e => { const el = e.target.closest(".mn"); if (el && !el.contains(e.relatedTarget)) { const t = el.closest(".merc-wrap").querySelector(".merc-tip"); t.hidden = true; } });
  function renderGuide(id) {
    const c = CLASS_DATA.find(x => x.id === id), g = GUIDES[id];
    if (!c || !g) return closeGuide(false);
    const others = CLASS_DATA.filter(x => x.id !== id).map(x => `<a class="btn btn--ghost btn--sm" href="#guide-${x.id}">${escH(x.name)}</a>`).join("");
    gv.innerHTML = `
      <div class="gv-wrap">
        <div class="gv-top">
          <a class="btn btn--ghost btn--sm" href="#builds">← Zurück zur Übersicht</a>
          <span class="eyebrow">Klassen-Guide · Season ${g.season || 15}</span>
        </div>
        <div class="gv-hero">
          <div class="gv-portrait"><img src="${c.img}" alt="${escH(c.name)}"><span class="tier" data-tier="${c.tier}">${c.tier}</span></div>
          <div class="gv-head">
            <span class="eyebrow">Der Dunkle Orden empfiehlt</span>
            <h1>${escH(c.name)}</h1>
            <div class="gv-build">${escH(c.build)}-Build</div>
            <div class="gv-meta">
              <span class="rating" aria-label="Endgame-Stärke ${c.rating} von 5">${[1,2,3,4,5].map(i => `<i class="${i <= c.rating ? "on" : ""}"></i>`).join("")}</span>
              ${c.tags.map(t => `<span class="tag">${escH(t)}</span>`).join("")}
            </div>
            <p>${escH(c.text)}</p>
          </div>
        </div>
        <div class="gv-tabs" role="tablist" aria-label="Guide-Bereiche">
          ${GV_TABS.map((t, i) => `<button class="gv-tab${i === 0 ? " is-active" : ""}" role="tab" id="gvt-${t.id}" aria-controls="gvp-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${t.id}">${t.label}</button>`).join("")}
        </div>
        <div class="gv-panel" role="tabpanel" id="gvp-gear" aria-labelledby="gvt-gear">
          <section class="gv-section">
            ${g.oath ? `<p class="gv-oath"><svg aria-hidden="true"><use href="#i-sigil"/></svg>Eid: <b>${escH(g.oath)}</b></p>` : ""}
            <div class="gv-skillbar"><div class="gv-skillcol"><h2>Skills</h2><ol class="gv-skillrow">${g.skills.map(sk => skillTile(g, sk)).join("")}</ol></div>${g.technique ? `<div class="gv-skillcol gv-tech"><h2>Technik</h2><ol class="gv-skillrow">${skillTile(g, g.technique.name, g.technique)}</ol></div>` : ""}</div>
          </section>
          <section class="gv-section">
            <h2>Ausrüstung</h2>
            ${Object.values(g.gear || {}).some(it => it.temper) ? `<p class="gv-legend"><span><i class="ga">★</i> Großes Affix – genau hier muss der Stern sein</span><span><i>◇</i> normales Affix</span><span><i class="tp">⚒</i> Härtung</span></p>` : ""}
            <div class="gv-gear">${(g.slots || GEAR_SLOTS).map(sl => { const it = (g.gear || {})[sl]; return `<div class="gv-slot${it ? " r-" + (it.type || "unique") : " is-empty"}"><small>${sl}</small><b>${it ? escH(it.name) : "Noch offen"}</b>${it ? `<span>${RARITY[it.type || "unique"]}</span>` : ""}${it && it.effect ? `<p class="gv-effect"><small>Besonderer Effekt</small>${escH(it.effect)}</p>` : ""}${it && it.stats ? `<ul class="gv-stats">${it.stats.map((x, k) => { const ga = !it.greater || it.greater.includes(k); return `<li class="${ga ? "is-ga" : ""}"><i aria-hidden="true">${ga ? "★" : "◇"}</i>${escH(x)}${ga ? `<span class="sr-only"> (Großes Affix)</span>` : ""}</li>`; }).join("")}</ul>${it.temper ? `<em class="gv-temper"><i aria-hidden="true">⚒</i> Härtung: ${escH(it.temper)}</em>` : ""}${it.tip ? `<em class="gv-tip">${escH(it.tip)}</em>` : ""}` : ""}</div>`; }).join("")}</div>
            ${g.gearNote ? `<p class="gv-tree-foot">${escH(g.gearNote)}</p>` : ""}
          </section>
          ${g.seal ? `<section class="gv-section">
            <h2>Siegel &amp; Talismane</h2>
            <div class="gv-talisman">
              <div class="gv-seal-col">
                <div class="gv-seal">${SEAL_BG}<div class="gv-seal-core" title="${escH(g.seal.core.name)}">${CHARM_SVG[g.seal.core.icon] || CHARM_SVG.seal}</div>${g.seal.charms.map((c, i) => `<div class="gv-charm t-${c.type}" style="--i:${i}" title="${i + 1}. ${escH(c.full)}">${CHARM_SVG[c.icon] || CHARM_SVG[c.type] || CHARM_SVG.unique}<span class="no">${i + 1}</span></div>`).join("")}</div>
                ${g.runes ? `<div class="gv-active-runes"><h3>Aktive Runen</h3>${runeTiles(g.runes)}</div>` : ""}
              </div>
              <ol class="gv-charm-list">
                <li class="t-seal"><span class="no">◆</span><div><b>${escH(g.seal.core.name)}</b><small>${escH(g.seal.core.note)}</small></div></li>
                ${g.seal.charms.map((c, i) => `<li class="t-${c.type}"><span class="no">${i + 1}</span><div><b>${escH(c.full)}</b><small>${escH(c.desc)}</small></div></li>`).join("")}
              </ol>
            </div>
            <div class="gv-affix-grid">
              <div class="gv-affix-box"><h3>Affixe auf den Talismanzaubern</h3><p>In dieser Reihenfolge suchen:</p><ol>${g.seal.charmAffixes.map(a => `<li${a.tag ? ' class="is-key"' : ""}><b>${escH(a.name)}${a.tag ? ` <em>${escH(a.tag)}</em>` : ""}</b><small>${escH(a.note)}</small></li>`).join("")}</ol></div>
              ${(g.seal.sealAffixes || []).length ? `<div class="gv-affix-box"><h3>Affixe auf dem Siegel</h3><p>In dieser Reihenfolge suchen:</p><ol>${g.seal.sealAffixes.map((a, i) => `<li${i === 0 ? ' class="is-key"' : ""}><b>${escH(a)}</b></li>`).join("")}</ol></div>` : ""}
            </div>
          </section>` : ""}
          ${g.runes && !g.seal ? `<section class="gv-section">
            <h2>Aktive Runen</h2>
            <div class="gv-runes">${g.runes.map(pair => `<div class="gv-runepair">${pair.map(r => `<span class="gv-rune"><svg aria-hidden="true"><use href="#i-rune"/></svg>${escH(r)}</span>`).join('<i aria-hidden="true"></i>')}</div>`).join("")}</div>
          </section>` : ""}
          ${g.power ? `<section class="gv-section">
            <h2>Macht eines Großen Übels</h2>
            <div class="gv-power"><div class="gv-power-head"><small>${escH(g.power.splinter)}</small><b>${escH(g.power.name)}</b></div><ol>${g.power.upgrades.map(u => `<li>${escH(u)}</li>`).join("")}</ol></div>
          </section>` : ""}
        </div>
        ${g.tree ? renderTree(g) : `<div class="gv-panel" role="tabpanel" id="gvp-tree" aria-labelledby="gvt-tree" hidden>${gvSoon("Skillbaum")}</div>`}
        ${g.paragon ? renderParagon(g) : `<div class="gv-panel" role="tabpanel" id="gvp-paragon" aria-labelledby="gvt-paragon" hidden>${gvSoon("Paragon")}</div>`}
        ${g.merc ? renderMerc(g) : `<div class="gv-panel" role="tabpanel" id="gvp-merc" aria-labelledby="gvt-merc" hidden>${gvSoon("Söldner")}</div>`}
        ${g.war ? renderWar(g) : `<div class="gv-panel" role="tabpanel" id="gvp-war" aria-labelledby="gvt-war" hidden>${gvSoon("Kriegspläne")}</div>`}
        <div class="gv-panel" role="tabpanel" id="gvp-notes" aria-labelledby="gvt-notes" hidden>
          ${g.intro ? `<section class="gv-section"><h2>Einführung</h2><p class="gv-intro">${escH(g.intro)}</p></section>` : ""}
          <section class="gv-section">
            <h2>So spielst du den Build</h2>
            <ol class="gv-steps">${g.steps.map(s => `<li><span>${escH(s)}</span></li>`).join("")}</ol>
          </section>
          <section class="gv-section">
            <h2>Stärken &amp; Schwächen</h2>
            <div class="gv-pros">
              <div class="plus"><h3>Stärken</h3><ul>${g.plus.map(s => `<li>${escH(s)}</li>`).join("")}</ul></div>
              <div class="minus"><h3>Schwächen</h3><ul>${g.minus.map(s => `<li>${escH(s)}</li>`).join("")}</ul></div>
            </div>
          </section>
          ${g.required ? `<section class="gv-section">
            <h2>Pflicht &amp; Alternativen</h2>
            <div class="gv-pros">
              <div class="must"><h3>Unverzichtbar</h3><ul>${g.required.map(s => `<li>${escH(s)}</li>`).join("")}</ul></div>
              <div class="alt"><h3>Alternativen</h3><ul>${g.options.map(s => `<li>${escH(s)}</li>`).join("")}</ul></div>
            </div>
          </section>` : ""}
        </div>
        <div class="gv-nav">${others}</div>
      </div>`;
    gv.classList.add("is-open"); document.body.classList.add("guide-open"); gv.scrollTop = 0;
    const back = gv.querySelector(".gv-top a"); if (back) back.focus({ preventScroll: true });
  }
  function closeGuide(scroll = true) {
    gv.classList.remove("is-open"); document.body.classList.remove("guide-open");
    if (scroll) { const b = document.getElementById("builds"); if (b) b.scrollIntoView(); }
  }
  function routeGuide() {
    const h = location.hash.slice(1);
    if (h.startsWith("guide-")) renderGuide(h.slice(6));
    else if (gv.classList.contains("is-open")) closeGuide(h === "builds");
  }
  window.addEventListener("hashchange", routeGuide);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && gv.classList.contains("is-open")) location.hash = "builds"; });
  routeGuide();
  watchImages();

  /* ---------- Endgame-Tabs ---------- */
  const tabs = $$(".tab");
  function selectTab(tab) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      selectTab(next); next.focus();
    });
  });

  /* ---------- Event-Timer (simulierter Zeitplan) ---------- */
  const EPOCH = Date.UTC(2026, 0, 1, 0, 0, 0);
  const MIN = 60e3, HOUR = 60 * MIN;
  const EVENTS = [
    { id: "boss",     type: "boss",     period: 3.5 * HOUR, offset: 20 * MIN, duration: 15 * MIN,
      names: ["Ashava, die Pestilenz", "Gier, der Goldene Diener", "Der Wandernde Tod"],
      places: ["Gipfel der Zerklüftung · Die Zitadelle", "Trockene Steppe · Steinerne Ödnis", "Hawezar · Sumpf von Ghor"] },
    { id: "helltide", type: "helltide", period: HOUR, offset: 0, duration: 55 * MIN,
      names: ["Höllenflut"],
      places: ["Zersplitterte Gipfel", "Trockene Steppe", "Kehjistan", "Scosglen", "Hawezar", "Nahantu"] },
    { id: "legion",   type: "legion",   period: 25 * MIN, offset: 7 * MIN, duration: 5 * MIN,
      names: ["Ansammlung der Legion"],
      places: ["Kehjistan · Wüste der Gräber", "Scosglen · Grauwasser-Küste", "Nahantu · Dschungel von Kurast", "Zersplitterte Gipfel · Kalter Pass"] }
  ];
  const ICON = { boss: "e-boss", helltide: "e-helltide", legion: "e-legion" };
  const LABEL = { boss: "Weltboss", helltide: "Höllenflut", legion: "Legion" };
  let marked = new Set(store.get("sh-marked", []));
  let evFilter = "all";

  function cycle(ev, now) {
    const t = now - EPOCH - ev.offset;
    const k = Math.floor(t / ev.period);
    const start = EPOCH + ev.offset + k * ev.period;
    const active = now - start < ev.duration;
    const idx = active ? k : k + 1;
    return {
      active,
      target: active ? start + ev.duration : start + ev.period,
      progress: active ? (now - start) / ev.duration : (now - start - ev.duration) / (ev.period - ev.duration),
      name: ev.names[((idx % ev.names.length) + ev.names.length) % ev.names.length],
      place: ev.places[((idx % ev.places.length) + ev.places.length) % ev.places.length],
      startAt: active ? start : start + ev.period
    };
  }
  const pad = n => String(n).padStart(2, "0");
  function fmt(ms) {
    const s = Math.max(0, Math.round(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
  }
  const timeFmt = new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit" });

  const list = $("#events");
  list.innerHTML = EVENTS.map(ev => `
    <article class="event glass" data-id="${ev.id}" data-type="${ev.type}">
      <span class="event-icon"><svg aria-hidden="true"><use href="#${ICON[ev.type]}"/></svg></span>
      <div class="event-info">
        <span class="status" data-f="label">${LABEL[ev.type]}</span>
        <h3 data-f="name"></h3>
        <span class="where" data-f="place"></span>
        <div class="bar"><span data-f="bar"></span></div>
      </div>
      <div class="event-time">
        <span class="status" data-f="status"></span>
        <div class="time-row">
          <span class="countdown" data-f="cd">--:--</span>
          <button class="bell" type="button" aria-pressed="false" aria-label="${LABEL[ev.type]} markieren"><svg aria-hidden="true"><use href="#i-bell"/></svg></button>
        </div>
      </div>
    </article>`).join("");

  $$(".event", list).forEach(el => {
    const bell = $(".bell", el), id = el.dataset.id;
    bell.setAttribute("aria-pressed", marked.has(id));
    bell.addEventListener("click", () => {
      marked.has(id) ? marked.delete(id) : marked.add(id);
      bell.setAttribute("aria-pressed", marked.has(id));
      store.set("sh-marked", [...marked]);
      applyEvFilter(); tick();
    });
  });

  function applyEvFilter() {
    $$(".event", list).forEach(el => {
      el.hidden = evFilter === "marked" ? !marked.has(el.dataset.id) : evFilter !== "all" && el.dataset.type !== evFilter;
    });
  }
  $$(".subnav button").forEach(b => b.addEventListener("click", () => {
    evFilter = b.dataset.ev;
    $$(".subnav button").forEach(x => x.setAttribute("aria-pressed", x === b));
    applyEvFilter();
  }));

  function tick() {
    const now = Date.now();
    $("#localClock").textContent = new Date(now).toLocaleTimeString("de-DE");
    const counts = { all: 0, boss: 0, helltide: 0, legion: 0, marked: marked.size };
    EVENTS.forEach(ev => {
      const c = cycle(ev, now);
      const el = $(`.event[data-id="${ev.id}"]`, list);
      const soon = !c.active && c.target - now < 5 * MIN;
      el.classList.toggle("is-active", c.active);
      el.classList.toggle("is-soon", soon && marked.has(ev.id));
      $('[data-f="name"]', el).textContent = c.name;
      $('[data-f="place"]', el).textContent = c.place + (c.active ? "" : ` · Start ${timeFmt.format(c.startAt)} Uhr`);
      $('[data-f="status"]', el).textContent = c.active ? "Aktiv · endet in" : soon ? "Startet gleich" : "Startet in";
      $('[data-f="cd"]', el).textContent = fmt(c.target - now);
      $('[data-f="bar"]', el).style.width = (Math.min(1, Math.max(0, c.progress)) * 100).toFixed(1) + "%";
      counts.all++; counts[ev.type]++;
      if (ev.type === "boss") $("#heroNext").textContent = c.active ? "Jetzt!" : fmt(c.target - now);
    });
    $$("[data-count]").forEach(n => n.textContent = counts[n.dataset.count]);
  }
  applyEvFilter(); tick();
  setInterval(tick, 1000);

  /* ---------- Equipment-Calculator ---------- */
  const num = id => Math.max(0, parseFloat($("#" + id).value) || 0);
  const nf = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
  const xf = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function calc() {
    const weapon = num("c-weapon");
    const parts = [
      ["Hauptattribut", 1 + num("c-main") / 1000],
      ["Additiver Schaden", 1 + num("c-add") / 100],
      ["Verwundbar", 1 + num("c-vuln") / 100],
      ["Kritisch (erwartet)", 1 + Math.min(100, num("c-cc")) / 100 * num("c-cd") / 100]
    ];
    const total = parts.reduce((a, [, m]) => a * m, weapon);
    const maxM = Math.max(...parts.map(p => p[1]));
    $("#calcTotal").textContent = nf.format(total);
    $("#calcMults").innerHTML = parts.map(([n, m]) => `
      <div class="mult"><span>${n}</span><b>×${xf.format(m)}</b><div class="bar"><span style="width:${(m / maxM * 100).toFixed(1)}%"></span></div></div>`).join("");
  }
  $("#calcForm").addEventListener("input", calc);
  $("#calcForm").addEventListener("submit", e => e.preventDefault());
  calc();

  /* ---------- Hintergrundmusik ----------
     Standard: düstere Ambient-Musik, live im Browser erzeugt (Drone, Chor-Flächen in d-Moll, Glocken, Wind).
     Eigene Musikdatei nutzen: src auf z. B. "assets/audio/theme.mp3" setzen – dann wird diese im Loop gespielt.
     Browser erlauben Ton erst nach einem Klick, deshalb startet die Musik über den Button unten rechts. */
  const MUSIC = { src: "", volume: 0.5 };
  const mBox = $("#music"), mBtn = $("#musicBtn"), mVol = $("#musicVol");
  let actx = null, master = null, fileAudio = null, playing = false;
  mVol.value = Math.round(store.get("sh-music-vol", MUSIC.volume) * 100);
  const vol = () => mVol.value / 100;

  function buildAmbient() {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const now = () => actx.currentTime;
    const live = () => actx.state === "running" && playing;
    master = actx.createGain(); master.gain.value = 0;
    const comp = actx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
    master.connect(comp).connect(actx.destination);

    // Kathedralen-Hall aus abklingendem Rauschen
    const verb = actx.createConvolver(), len = actx.sampleRate * 5, ir = actx.createBuffer(2, len, actx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = ir;
    const bus = actx.createGain(), dry = actx.createGain(), wet = actx.createGain();
    dry.gain.value = .55; wet.gain.value = .6;
    bus.connect(dry).connect(master); bus.connect(verb).connect(wet).connect(master);

    // Tiefer Drone auf D mit langsam atmendem Filter
    const droneF = actx.createBiquadFilter(), droneG = actx.createGain();
    droneF.type = "lowpass"; droneF.frequency.value = 420; droneF.Q.value = 3; droneG.gain.value = .14;
    [36.71, 73.42, 73.7, 110, 146.83].forEach(f => { const o = actx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.connect(droneF); o.start(); });
    droneF.connect(droneG).connect(bus);
    const lfo = actx.createOscillator(), lfoG = actx.createGain();
    lfo.frequency.value = .045; lfoG.gain.value = 180; lfo.connect(lfoG).connect(droneF.frequency); lfo.start();

    // Wind
    const nb = actx.createBuffer(1, actx.sampleRate * 4, actx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const ns = actx.createBufferSource(), nf = actx.createBiquadFilter(), ng = actx.createGain();
    ns.buffer = nb; ns.loop = true; nf.type = "bandpass"; nf.frequency.value = 700; nf.Q.value = .6; ng.gain.value = .09;
    const wl = actx.createOscillator(), wlg = actx.createGain();
    wl.frequency.value = .06; wlg.gain.value = 260; wl.connect(wlg).connect(nf.frequency); wl.start();
    ns.connect(nf).connect(ng).connect(bus); ns.start();

    // Chor-Flächen: d-Moll → B-Dur → g-Moll → A-Dur
    const CHORDS = [[146.83, 174.61, 220.0, 293.66], [116.54, 146.83, 174.61, 233.08], [98.0, 146.83, 196.0, 233.08], [110.0, 138.59, 164.81, 220.0]];
    const padF = actx.createBiquadFilter(); padF.type = "lowpass"; padF.frequency.value = 1600; padF.connect(bus);
    let ci = 0;
    function chord() {
      if (!live()) return;
      const t = now(), dur = 9;
      CHORDS[ci++ % CHORDS.length].forEach((f, i) => [-7, 7].forEach(det => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = i === 0 ? "triangle" : "sawtooth"; o.frequency.value = i === 0 ? f : f * 2; o.detune.value = det;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + 3);
        g.gain.setValueAtTime(.045, t + dur - 3); g.gain.linearRampToValueAtTime(0, t + dur + 1);
        o.connect(g).connect(padF); o.start(t); o.stop(t + dur + 1.2);
      }));
    }

    // Ferne Glocke mit unharmonischen Obertönen
    function bell() {
      if (!live()) return;
      const t = now(), base = [146.83, 174.61, 220][Math.floor(Math.random() * 3)];
      [1, 2.01, 2.76, 4.07, 5.43].forEach((r, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = "sine"; o.frequency.value = base * r;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18 / (i + 1), t + .02);
        g.gain.exponentialRampToValueAtTime(.0001, t + 7 - i);
        o.connect(g).connect(bus); o.start(t); o.stop(t + 7.5);
      });
    }
    // Gezupfte Melodie in d-Moll (harmonisch), sparsam wie eine Laute in der Ferne
    const SCALE = [293.66, 329.63, 349.23, 392.0, 440.0, 466.16, 554.37, 587.33];
    let step = 0;
    function pluck() {
      if (live() && Math.random() < .75) {
        step = Math.max(0, Math.min(SCALE.length - 1, step + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
        const t = now(), o = actx.createOscillator(), g = actx.createGain(), lp = actx.createBiquadFilter();
        o.type = "triangle"; o.frequency.value = SCALE[step];
        lp.type = "lowpass"; lp.frequency.setValueAtTime(3000, t); lp.frequency.exponentialRampToValueAtTime(400, t + 1.5);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.14, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
        o.connect(lp).connect(g).connect(bus); o.start(t); o.stop(t + 2.7);
      }
      setTimeout(pluck, 900 + Math.random() * 2200);
    }
    setTimeout(pluck, 1500);
    setTimeout(chord, 50); setInterval(chord, 8000);
    setTimeout(bell, 3500); setInterval(() => Math.random() < .7 && bell(), 13000);
  }

  function setState(on) {
    playing = on;
    mBox.classList.toggle("is-playing", on);
    mBtn.setAttribute("aria-pressed", on);
    mBtn.setAttribute("aria-label", on ? "Hintergrundmusik pausieren" : "Hintergrundmusik abspielen");
  }
  mBtn.addEventListener("click", async () => {
    const on = !playing;
    setState(on);
    if (MUSIC.src) {
      fileAudio ||= Object.assign(new Audio(MUSIC.src), { loop: true });
      fileAudio.volume = vol();
      if (on) fileAudio.play().catch(() => setState(false)); else fileAudio.pause();
      return;
    }
    try {
      if (!actx) buildAmbient();
      if (on) { await actx.resume(); master.gain.setTargetAtTime(vol() * 2.6, actx.currentTime, 1.5); }
      else { master.gain.setTargetAtTime(0, actx.currentTime, .35); setTimeout(() => !playing && actx.suspend(), 1500); }
    } catch { setState(false); }
  });
  mVol.addEventListener("input", () => {
    store.set("sh-music-vol", vol());
    if (fileAudio) fileAudio.volume = vol();
    if (master && playing) master.gain.setTargetAtTime(vol() * 2.6, actx.currentTime, .2);
  });

  /* ---------- Sanftes Einblenden ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove("pre"); io.unobserve(e.target); }
    }), { threshold: .15 });
    $$(".reveal").forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top > innerHeight) { el.classList.add("pre"); io.observe(el); }
    });
  }

  /* ---------- Glut-Partikel im Hero ---------- */
  const cv = $("#embers"), ctx = cv.getContext("2d");
  let W = 0, H = 0, parts = [], raf = 0;
  function size() {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    parts = Array.from({ length: Math.round(W / 22) }, () => spawn(true));
  }
  function spawn(init) {
    return { x: Math.random() * W, y: init ? Math.random() * H : H + 10, r: Math.random() * 1.8 + .6,
             vy: Math.random() * .6 + .25, vx: (Math.random() - .5) * .3, life: Math.random() * .6 + .4, ph: Math.random() * 6.28 };
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= p.vy; p.ph += .03; p.x += p.vx + Math.sin(p.ph) * .25;
      const a = Math.max(0, Math.min(1, p.y / H)) * p.life;
      if (p.y < -10) Object.assign(p, spawn(false));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(205,222,255,${a})`); g.addColorStop(.35, `rgba(150,120,255,${a * .6})`); g.addColorStop(1, "rgba(60,38,130,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }
  if (!reduce) {
    size(); draw();
    addEventListener("resize", () => { cancelAnimationFrame(raf); size(); draw(); });
    document.addEventListener("visibilitychange", () => { cancelAnimationFrame(raf); if (!document.hidden) draw(); });
  }
})();
