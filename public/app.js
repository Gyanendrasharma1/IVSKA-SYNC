const socket = io();

const chat = document.getElementById("messages");
const textInput = document.getElementById("text");
const fileInput = document.getElementById("file");
const sendBtn = document.getElementById("sendBtn");

/* DEVICE NAME */

let deviceName = localStorage.getItem("deviceName");

if(!deviceName){

deviceName = prompt("Enter device name (Laptop / Phone)");

localStorage.setItem("deviceName",deviceName);

}

/* TIME FORMAT */

function formatTime(time){

const d = new Date(time);

return d.getHours()+":"+String(d.getMinutes()).padStart(2,"0");

}

/* AUTO SCROLL */

function scrollToBottom(){

chat.scrollTo({

top: chat.scrollHeight,

behavior:"smooth"

});

}

/* RENDER MESSAGE */

function renderMessage(data){

const box = document.createElement("div");
box.className="message";

const meta = document.createElement("div");
meta.className="meta";

meta.innerText=data.device+" • "+formatTime(data.time);

box.appendChild(meta);

/* TEXT */

if(data.type==="text"){

const text=document.createElement("div");
text.innerText=data.content;

box.appendChild(text);

}

/* FILE */

if(data.type==="file"){

const ext=data.filename.split(".").pop().toLowerCase();

if(["png","jpg","jpeg","gif","webp"].includes(ext)){

const img=document.createElement("img");
img.src=data.path;

box.appendChild(img);

}

const link=document.createElement("a");

link.href=data.path;
link.innerText="Download "+data.filename;
link.target="_blank";

box.appendChild(link);

}

chat.appendChild(box);

scrollToBottom();

}

/* SEND MESSAGE */

function sendMessage(){

const text=textInput.value.trim();
const file=fileInput.files[0];

/* TEXT */

if(text){

socket.emit("send-text",{

text:text,
device:deviceName

});

textInput.value="";

}

/* FILE */

if(file){

const form=new FormData();

form.append("file",file);
form.append("device",deviceName);

fetch("/upload",{

method:"POST",
body:form

});

fileInput.value="";

}

}

/* BUTTON CLICK */

sendBtn.addEventListener("click",sendMessage);

/* ENTER KEY */

textInput.addEventListener("keypress",(e)=>{

if(e.key==="Enter"){

sendMessage();

}

});

/* RECEIVE MESSAGE */

socket.on("receive-message",(data)=>{

renderMessage(data);

});

/* LOAD HISTORY */

socket.on("chat-history",(data)=>{

data.forEach(renderMessage);

setTimeout(scrollToBottom,100);

});
