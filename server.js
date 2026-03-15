const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const multer = require("multer");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

/* FILE STORAGE */

const upload = multer({
dest: "uploads/",
limits:{
fileSize: 50 * 1024 * 1024 // 50MB
}
});

/* STATIC FILES */

app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

/* MESSAGE MEMORY */

let messages = [];

/* AUTO DELETE OLD MESSAGES (2 HOURS) */

function cleanOldMessages(){

const now = Date.now();

messages = messages.filter(msg => now - msg.time < 7200000);

}

setInterval(cleanOldMessages, 60000);

/* SOCKET CONNECTION */

io.on("connection",(socket)=>{

console.log("Device Connected");

/* SEND CHAT HISTORY */

socket.emit("chat-history", messages);

/* TEXT MESSAGE */

socket.on("send-text",(data)=>{

if(!data || !data.text) return;

const message = {

type:"text",

content:data.text,

device:data.device || "Device",

time:Date.now()

};

messages.push(message);

/* BROADCAST */

io.emit("receive-message", message);

});

});

/* FILE UPLOAD */

app.post("/upload", upload.single("file"), (req,res)=>{

try{

const file = req.file;

if(!file){

return res.status(400).send("No file uploaded");

}

const device = req.body.device || "Device";

const message = {

type:"file",

filename:file.originalname,

path:"/uploads/"+file.filename,

device:device,

time:Date.now()

};

messages.push(message);

/* BROADCAST FILE MESSAGE */

io.emit("receive-message", message);

res.sendStatus(200);

}catch(err){

console.error(err);

res.status(500).send("Upload error");

}

});

/* START SERVER */

server.listen(PORT,()=>{

console.log(`Server running on http://localhost:${PORT}`);

});
