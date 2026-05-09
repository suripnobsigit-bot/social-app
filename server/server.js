const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ===== DB =====
mongoose.connect(
  "mongodb+srv://suripnobsigit_db_user:Sigit12345@cluster0.f2ktk3w.mongodb.net/socialapp?retryWrites=true&w=majority"
).then(()=>console.log("MongoDB Atlas Connected 🔥"))
 .catch(err=>console.log(err));

// ===== MIDDLEWARE =====
app.use(express.json({limit:"20mb"}));
app.use(express.urlencoded({extended:true, limit:"20mb"}));
app.use(express.static(path.join(__dirname, "../public")));
app.use(session({
  secret:"rahasia",
  resave:false,
  saveUninitialized:true
}));

// ===== ROUTE LOGIN SIMPLE =====
app.post("/api/auth/login", (req,res)=>{
  const {username} = req.body;
  req.session.user = username;
  res.json({user:username});
});

// ===== MODEL =====
const Message = require("./models/Message");

// ===== SOCKET =====
let users = {};
let onlineUsers = new Set();

io.on("connection", (socket)=>{

  socket.on("join", (username)=>{
    users[username] = socket.id;
    onlineUsers.add(username);
    io.emit("onlineUsers", [...onlineUsers]);
  });

  // ===== SEND MESSAGE =====
  socket.on("sendMessage", async(data)=>{
    let msg = await Message.create({
      from:data.from,
      to:data.to,
      text:data.text || "",
      image:data.image || "",
      audio:data.audio || "",
      location:data.location || null,
      time:new Date(),
      status:"sent"
    });

    if(users[data.to]){
      msg.status = "delivered";
      await msg.save();
      io.to(users[data.to]).emit("newMessage", msg);
    }

    socket.emit("newMessage", msg);
  });

  // ===== READ =====
  socket.on("readMessages", async({from,to})=>{
    await Message.updateMany({from,to,status:{$ne:"read"}},{status:"read"});
    if(users[from]){
      io.to(users[from]).emit("messagesRead");
    }
  });

  // ===== TYPING =====
  socket.on("typing", ({from,to})=>{
    if(users[to]) io.to(users[to]).emit("typing", from);
  });

  socket.on("stopTyping", ({to})=>{
    if(users[to]) io.to(users[to]).emit("stopTyping");
  });

  // ===== DISCONNECT =====
  socket.on("disconnect", ()=>{
    for(let u in users){
      if(users[u]===socket.id){
        delete users[u];
        onlineUsers.delete(u);
      }
    }
    io.emit("onlineUsers", [...onlineUsers]);
  });

});

// ===== RUN =====
server.listen(3000, ()=>console.log("http://localhost:3000 🚀"));