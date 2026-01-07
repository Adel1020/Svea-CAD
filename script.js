let currentUser = null;

/* =====================
   LOCAL STORAGE HELPERS
===================== */

function getData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function setData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function addLog(text) {
  const logs = getData("logs");
  logs.push({
    text,
    time: new Date().toLocaleString()
  });
  setData("logs", logs);
}

/* =====================
   AUTH
===================== */

function login() {
  const u = document.getElementById("username").value;
  const p = document.getElementById("password").value;

  // seed admin
  if (!localStorage.getItem("accounts")) {
    setData("accounts", [
      { username: "admin", password: "admin1213", role: "admin" }
    ]);
  }

  const users = getData("accounts");
  const user = users.find(x => x.username === u && x.password === p);
  if (!user) return alert("Fel uppgifter");

  currentUser = user;
  addLog(`Inloggning: ${user.username}`);
  document.getElementById("authBox").style.display = "none";

  if (user.role === "admin") loadAdmin();
  else loadRoleSelect();
}

/* =====================
   ROLE SELECT
===================== */

function loadRoleSelect() {
  document.body.className = "";
  document.getElementById("app").innerHTML = `
    <div class="card">
      <h2>Välj roll</h2>
      <button onclick="loadCitizen()">Medborgare</button>
      <button onclick="loadPolice()">Polis</button>
    </div>
  `;
}

/* =====================
   CITIZEN
===================== */

function loadCitizen() {
  document.body.className = "citizen";
  document.getElementById("app").innerHTML = `
    <div class="card">
      <h2>Skapa karaktär</h2>
      <input id="fn" placeholder="Förnamn">
      <input id="ln" placeholder="Efternamn">
      <input id="gender" placeholder="Kön">
      <input id="age" placeholder="Ålder">
      <input id="height" placeholder="Längd">
      <input id="pnr" placeholder="Personnummer">
      <select id="license">
        <option>AM</option><option>A1</option><option>A2</option><option>A</option>
        <option>B</option><option>BE</option><option>C</option><option>CE</option><option>D</option>
      </select>
      <button onclick="createCharacter()">Skapa karaktär</button>
    </div>

    <div class="card">
      <h2>Skapa larm</h2>
      <input id="crime" placeholder="Typ av brott">
      <input id="time" placeholder="Tid">
      <input id="place" placeholder="Plats">
      <input id="info" placeholder="Övrigt">
      <button onclick="createAlarm()">Skicka larm</button>
    </div>
  `;
}

function createCharacter() {
  const chars = getData("characters");
  chars.push({
    owner: currentUser.username,
    first: fn.value,
    last: ln.value,
    gender: gender.value,
    age: age.value,
    height: height.value,
    pnr: pnr.value,
    license: license.value
  });
  setData("characters", chars);
  addLog(`Karaktär skapad: ${fn.value} ${ln.value}`);
  alert("Karaktär skapad!");
}

function createAlarm() {
  const alarms = getData("alarms");
  alarms.push({
    id: Date.now(),
    crime: crime.value,
    time: time.value,
    place: place.value,
    info: info.value,
    status: "Pågående",
    takenBy: null
  });
  setData("alarms", alarms);
  addLog(`Larm skapat: ${crime.value}`);
  alert("Larm skickat!");
}

/* =====================
   POLICE
===================== */

function loadPolice() {
  document.body.className = "police";
  renderPolice();
}

function renderPolice() {
  const alarms = getData("alarms");

  document.getElementById("app").innerHTML = `
    <div class="card">
      <h2>Larm</h2>
      ${alarms.map(a => `
        <div>
          <b>${a.crime}</b> – ${a.place} <br>
          Status: ${a.status}<br>
          ${a.takenBy ? `Hanteras av: ${a.takenBy}` : ""}
          <br>
          ${!a.takenBy ? `<button onclick="takeAlarm(${a.id})">Jag hanterar detta</button>` : ""}
          ${a.takenBy === currentUser.username ? `<button onclick="closeAlarm(${a.id})">Avsluta</button>` : ""}
          <hr>
        </div>
      `).join("")}
    </div>

    <div class="card">
      <h2>Sök person</h2>
      <input id="searchName" placeholder="Förnamn Efternamn">
      <button onclick="searchPerson()">Sök</button>
      <div id="result"></div>
    </div>
  `;
}

function takeAlarm(id) {
  const alarms = getData("alarms");
  const alarm = alarms.find(a => a.id === id);
  alarm.takenBy = currentUser.username;
  setData("alarms", alarms);
  addLog(`Larm ${id} taget av ${currentUser.username}`);
  renderPolice();
}

function closeAlarm(id) {
  const alarms = getData("alarms");
  const alarm = alarms.find(a => a.id === id);
  alarm.status = "Avslutat";
  setData("alarms", alarms);
  addLog(`Larm ${id} avslutat`);
  renderPolice();
}

/* =====================
   PERSON SEARCH
===================== */

function searchPerson() {
  const name = searchName.value.toLowerCase();
  const chars = getData("characters");
  const found = chars.find(c =>
    `${c.first} ${c.last}`.toLowerCase() === name
  );

  result.innerHTML = found
    ? `<p>
        Namn: ${found.first} ${found.last}<br>
        Kön: ${found.gender}<br>
        Ålder: ${found.age}<br>
        Längd: ${found.height}<br>
        PNR: ${found.pnr}<br>
        Körkort: ${found.license}
      </p>`
    : "Ingen träff";
}

/* =====================
   ADMIN
===================== */

function loadAdmin() {
  document.body.className = "admin";
  const logs = getData("logs");

  document.getElementById("app").innerHTML = `
    <div class="card">
      <h2>Loggar</h2>
      ${logs.map(l => `<p>${l.time} – ${l.text}</p>`).join("")}
    </div>
  `;
}
