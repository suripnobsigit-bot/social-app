const socket = io();

const params = new URLSearchParams(window.location.search);
const targetUser = params.get("to");
const me = sessionStorage.getItem("user");

socket.emit("join", me);

document.getElementById("target").innerText = "Chat dengan: " + targetUser;

// ===== ONLINE =====
socket.on("onlineUsers", (list)=>{
  document.getElementById("status").innerText =
    list.includes(targetUser) ? "🟢 Online" : "⚪ Offline";
});

// ===== SEND =====
function sendMsg(){
  const text = msgText.value;
  const file = imgFile.files[0];

  if(file){
    const r = new FileReader();
    r.onload = ()=> {
      socket.emit("sendMessage",{from:me,to:targetUser,text,image:r.result});
    };
    r.readAsDataURL(file);
  }else{
    socket.emit("sendMessage",{from:me,to:targetUser,text});
  }

  msgText.value="";
}

// ===== RECEIVE =====
socket.on("newMessage",(m)=>{
  render(m);
});

// ===== RENDER =====
function render(m){
  const isMe = m.from===me;
  let div = document.createElement("div");
  div.className = "msg " + (isMe?"me":"other");

  let html = `<div>${m.text||""}</div>`;

  if(m.image) html += `<img src="${m.image}">`;
  if(m.audio) html += `<audio controls src="${m.audio}"></audio>`;
  if(m.location){
    html += `<a target="_blank" href="https://maps.google.com?q=${m.location.lat},${m.location.lng}">📍 Lihat Lokasi</a>`;
  }

  html += `<div style="font-size:10px">${new Date(m.time).toLocaleTimeString()}</div>`;

  div.innerHTML = html;

  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// ===== VOICE =====
let recorder, audioChunks;

function startRec(){
  navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
    recorder = new MediaRecorder(stream);
    audioChunks=[];

    recorder.ondataavailable = e=>audioChunks.push(e.data);

    recorder.onstop = ()=>{
      const blob = new Blob(audioChunks);
      const reader = new FileReader();
      reader.onload = ()=>{
        socket.emit("sendMessage",{from:me,to:targetUser,audio:reader.result});
      };
      reader.readAsDataURL(blob);
    };

    recorder.start();
    setTimeout(()=>recorder.stop(),3000);
  });
}

// ===== LOCATION =====
function sendLocation(){
  navigator.geolocation.getCurrentPosition(pos=>{
    socket.emit("sendMessage",{
      from:me,
      to:targetUser,
      location:{
        lat:pos.coords.latitude,
        lng:pos.coords.longitude
      }
    });
  });
}