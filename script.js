// 🔥 Firebase config (replace with your own)
const firebaseConfig = {
  apiKey: "public-demo-key",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project.firebaseio.com",
  projectId: "your-project",
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let map, marker, watchId;
const params = new URLSearchParams(window.location.search);
let room = params.get("room");

if (!room) {
  room = Math.random().toString(36).substring(2, 8);
}

const roomRef = db.ref("rooms/" + room);

document.getElementById("shareLink").innerHTML =
  `🔗 Share this link:<br><b>${location.origin}${location.pathname}?room=${room}</b>`;

function initMap(lat, lng) {
  map = L.map("map").setView([lat, lng], 16);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  marker = L.marker([lat, lng]).addTo(map);
}

function startSharing() {
  if (!navigator.geolocation) {
    alert("Geolocation not supported");
    return;
  }

  watchId = navigator.geolocation.watchPosition(pos => {
    const data = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      time: Date.now()
    };

    roomRef.set(data);

    if (!map) initMap(data.lat, data.lng);
    marker.setLatLng([data.lat, data.lng]);
    map.setView([data.lat, data.lng]);

  }, () => alert("Location error"), { enableHighAccuracy: true });
}

// 👀 Viewer listens
roomRef.on("value", snap => {
  const data = snap.val();
  if (!data) return;

  if (!map) initMap(data.lat, data.lng);
  marker.setLatLng([data.lat, data.lng]);
  map.setView([data.lat, data.lng]);
});

function stopSharing() {
  navigator.geolocation.clearWatch(watchId);
  roomRef.remove();
  alert("Sharing stopped");
}
