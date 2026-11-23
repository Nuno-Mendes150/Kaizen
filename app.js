const $ = (id) => document.getElementById(id);
const reply = $("reply"), statusText = $("status");
let recognition = null;

function say(text) {
  reply.textContent = text;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "pt-PT";
    window.speechSynthesis.speak(utterance);
  }
}
function connection() {
  $("connection").textContent = navigator.onLine ? "Online • funções locais disponíveis" : "Offline • modo local";
}
window.addEventListener("online", connection);
window.addEventListener("offline", connection);
connection();

function calculate(text) {
  const match = text.match(/(-?\\d+(?:[,.]\\d+)?)\\s*(mais|\\+|menos|-|vezes|x|\\*|dividido por|\\/|%)\\s*(-?\\d+(?:[,.]\\d+)?)/i);
  if (!match) return null;
  const a = Number(match[1].replace(",", "."));
  const b = Number(match[3].replace(",", "."));
  const op = match[2].toLowerCase();
  let result;
  if (op === "mais" || op === "+") result = a+b;
  else if (op === "menos" || op === "-") result = a-b;
  else if (op === "vezes" || op === "x" || op === "*") result = a*b;
  else if (op === "dividido por" || op === "/") result = b === 0 ? null : a/b;
  else result = b === 0 ? null : a%b;
  return result === null ? "Não é possível dividir por zero." : `O resultado é ${result}.`;
}

function handleCommand(raw) {
  const text = raw.trim().toLowerCase();
  if (!text) return;
  const math = calculate(text);
  if (math) return say(math);
  if (text.includes("ajuda") || text.includes("o que podes fazer")) {
    return say("Posso dizer as horas e a data, fazer cálculos simples, consultar o estado da bateria e guardar notas neste telefone. A lista de funções vai crescer.");
  }
  if (text.includes("horas") || text.includes("hora")) {
    return say(`São ${new Date().toLocaleTimeString("pt-PT", {hour:"2-digit", minute:"2-digit"})}.`);
  }
  if (text.includes("data") || text.includes("dia é hoje")) {
    return say(`Hoje é ${new Date().toLocaleDateString("pt-PT", {weekday:"long", day:"numeric", month:"long", year:"numeric"})}.`);
  }
  if (text.includes("bateria")) {
    if (!navigator.getBattery) return say("Este navegador não disponibiliza a informação da bateria.");
    navigator.getBattery().then(b => say(`A bateria está a ${Math.round(b.level*100)} por cento${b.charging ? " e está a carregar" : ""}.`))
      .catch(() => say("Não consegui consultar a bateria neste dispositivo."));
    return;
  }
  if (text.startsWith("guardar nota ")) {
    saveNote(raw.slice("guardar nota ".length));
    return say("Nota guardada neste telefone.");
  }
  if (text.includes("abrir") || text.includes("ligar") || text.includes("desligar")) {
    return say("Ainda não tenho autorização para controlar essa função do Android. Na versão nativa poderemos integrar ações permitidas pelo sistema.");
  }
  return say("Ainda não reconheço esse comando. Escreve ou diz «ajuda» para veres o que já consigo fazer.");
}

$("commandForm").addEventListener("submit", e => {
  e.preventDefault(); handleCommand($("command").value); $("command").value = "";
});
document.querySelectorAll("[data-cmd]").forEach(b => b.addEventListener("click", () => handleCommand(b.dataset.cmd)));

function startRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    say("O reconhecimento de voz não está disponível neste navegador. Podes escrever comandos. Para voz offline verdadeira será necessária uma versão Android nativa com um motor local.");
    return;
  }
  if (!navigator.onLine) {
    say("A ligação está offline. Neste protótipo, o reconhecimento de voz do navegador pode depender da Internet. Usa os comandos escritos; vamos adicionar reconhecimento offline numa versão nativa.");
    return;
  }
  recognition = new SpeechRecognition();
  recognition.lang = "pt-PT";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => { statusText.textContent = "Estou a ouvir…"; };
  recognition.onresult = e => {
    const heard = e.results[0][0].transcript;
    $("command").value = heard;
    statusText.textContent = "Comando recebido";
    handleCommand(heard);
  };
  recognition.onerror = () => { statusText.textContent = "Não consegui ouvir"; say("Não consegui reconhecer a voz. Tenta novamente ou escreve o comando."); };
  recognition.onend = () => { if (statusText.textContent === "Estou a ouvir…") statusText.textContent = "Pronto para ajudar"; };
  try { recognition.start(); } catch (_) { say("O microfone já está em utilização. Aguarda um momento e tenta novamente."); }
}
$("mic").addEventListener("click", startRecognition);
$("stop").addEventListener("click", () => {
  if (recognition) recognition.stop();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  statusText.textContent = "Pronto para ajudar";
});

function loadNotes() {
  const notes = JSON.parse(localStorage.getItem("hunterNotes") || "[]");
  $("notes").innerHTML = "";
  notes.forEach((n, i) => {
    const li = document.createElement("li");
    li.textContent = n;
    $("notes").appendChild(li);
  });
}
function saveNote(value) {
  const note = value.trim();
  if (!note) return;
  const notes = JSON.parse(localStorage.getItem("hunterNotes") || "[]");
  notes.unshift(note);
  localStorage.setItem("hunterNotes", JSON.stringify(notes.slice(0,50)));
  $("note").value = "";
  loadNotes();
}
$("noteForm").addEventListener("submit", e => { e.preventDefault(); saveNote($("note").value); });
$("clearNotes").addEventListener("click", () => {
  if (confirm("Queres apagar todas as notas guardadas?")) {
    localStorage.removeItem("hunterNotes"); loadNotes();
  }
});
loadNotes();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}