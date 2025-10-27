// Theme Toggle
function initThemeToggle(){
  const html=document.documentElement;
  const toggle=document.getElementById('themeToggle');
  const label=document.getElementById('themeLabel');
  const saved=localStorage.getItem('civic_theme')||'light';
  if(saved==='dark') html.classList.add('dark');
  if(toggle) toggle.checked=(saved==='dark');
  if(label) label.textContent=saved==='dark'?'Dark Mode':'Light Mode';
  if(toggle) toggle.addEventListener('change',()=>{
    const theme=toggle.checked?'dark':'light';
    if(theme==='dark') html.classList.add('dark'); else html.classList.remove('dark');
    localStorage.setItem('civic_theme',theme);
    if(label) label.textContent=theme==='dark'?'Dark Mode':'Light Mode';
  });
}

// Complaint Storage
function loadComplaints(){return JSON.parse(localStorage.getItem('civic_complaints')||'[]');}
function persist(list){localStorage.setItem('civic_complaints',JSON.stringify(list));}
function genId(){return'CC-'+Date.now().toString(36).slice(-8)+'-'+Math.floor(Math.random()*9000+1000);}
function saveComplaint(payload){const all=loadComplaints();const obj={id:genId(),name:payload.name,email:payload.email,department:payload.department,description:payload.description,lat:payload.lat,lng:payload.lng,status:'OPEN',remarks:'',createdAt:new Date().toISOString()};all.push(obj);persist(all);return obj;}

// Render Functions
function renderPublicComplaints(){
  const container=document.getElementById('complaintList');if(!container)return;
  const all=loadComplaints().slice().reverse();
  const q=(document.getElementById('searchInput')||{value:''}).value.trim().toLowerCase();
  const statusFilter=(document.getElementById('filterStatus')||{value:''}).value;
  const filtered=all.filter(c=>{
    if(statusFilter && c.status!==statusFilter) return false;
    if(!q) return true;
    return (`${c.name} ${c.department} ${c.description}`).toLowerCase().includes(q);
  });
  if(!filtered.length){container.innerHTML='<p class="muted">No complaints found.</p>';return;}
  container.innerHTML='';
  filtered.forEach(c=>{
    const div=document.createElement('div');div.className='complaint-card';
    const badgeClass=c.status==='OPEN'?'badge open':c.status==='IN_PROGRESS'?'badge inprog':'badge resolved';
    const coords=c.lat&&c.lng?`<div class="muted small">📍 ${Number(c.lat).toFixed(4)}, ${Number(c.lng).toFixed(4)}</div>`:'';
    div.innerHTML=`<div><div class="${badgeClass}">${c.status}</div><h4>${c.name} - ${c.department}</h4><p>${c.description}</p>${coords}</div>`;
    container.appendChild(div);
  });
}

function renderAdminComplaints(){
  const container=document.getElementById('adminComplaintList');if(!container)return;
  const all=loadComplaints().slice().reverse();
  if(!all.length){container.innerHTML='<p>No complaints yet.</p>';return;}
  container.innerHTML='';
  all.forEach(c=>{
    const div=document.createElement('div');div.className='complaint-card';
    const badgeClass=c.status==='OPEN'?'badge open':c.status==='IN_PROGRESS'?'badge inprog':'badge resolved';
    const coords=c.lat&&c.lng?`<div class="muted small">📍 ${Number(c.lat).toFixed(4)}, ${Number(c.lng).toFixed(4)}</div>`:'';
    div.innerHTML=`<div><div class="${badgeClass}">${c.status}</div><h4>${c.name} - ${c.department}</h4><p>${c.description}</p>${coords}<div class="card-actions"><button onclick="markFixed('${c.id}')">Mark Fixed</button></div></div>`;
    container.appendChild(div);
  });
}

function renderFixedComplaints(){
  const container=document.getElementById('fixedComplaintList');if(!container)return;
  const all=loadComplaints().filter(c=>c.status==='RESOLVED').slice().reverse();
  if(!all.length){container.innerHTML='<p>No fixed complaints yet.</p>';return;}
  container.innerHTML='';
  all.forEach(c=>{
    const div=document.createElement('div');div.className='complaint-card';
    const coords=c.lat&&c.lng?`<div class="muted small">📍 ${Number(c.lat).toFixed(4)}, ${Number(c.lng).toFixed(4)}</div>`:'';
    div.innerHTML=`<div><div class="badge resolved">${c.status}</div><h4>${c.name} - ${c.department}</h4><p>${c.description}</p>${coords}</div>`;
    container.appendChild(div);
  });
}

// Complaint Form Submit
function submitComplaint(e){
  e.preventDefault();
  const obj={name:document.getElementById('cname').value,email:document.getElementById('cemail').value,department:document.getElementById('cdept').value,description:document.getElementById('cdesc').value,lat:document.getElementById('lat').value,lng:document.getElementById('lng').value};
  saveComplaint(obj);
  alert("Complaint submitted!");
  document.getElementById('complaintForm').reset();
  if(window.userMarker) window.map.removeLayer(window.userMarker);
  renderPublicComplaints();
}

// Admin Mark Fixed
function markFixed(id){
  const all=loadComplaints();
  const index=all.findIndex(c=>c.id===id);
  if(index!==-1){all[index].status='RESOLVED';persist(all);renderAdminComplaints();}
}

// Leaflet Map
function initLeafletMap(){
  window.map=L.map('map').setView([20.5937,78.9629],5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:''}).addTo(window.map);
  window.map.on('click',e=>placeMarker([e.latlng.lat,e.latlng.lng]));
}
function placeMarker(latlng){
  if(window.userMarker) window.map.removeLayer(window.userMarker);
  window.userMarker=L.marker(latlng,{draggable:true}).addTo(window.map);
  window.map.setView(latlng,14);
  document.getElementById('lat').value=latlng[0];
  document.getElementById('lng').value=latlng[1];
  window.userMarker.on('dragend',ev=>{
    const p=ev.target.getLatLng();
    document.getElementById('lat').value=p.lat;
    document.getElementById('lng').value=p.lng;
  });
}
document.addEventListener('DOMContentLoaded',()=>{
  const locBtn=document.getElementById('locBtn');
  if(locBtn) locBtn.addEventListener('click',()=>{
    if(!navigator.geolocation) return alert("Geolocation not supported!");
    navigator.geolocation.getCurrentPosition(pos=>placeMarker([pos.coords.latitude,pos.coords.longitude]),err=>alert("Location access denied!"));
  });
});
