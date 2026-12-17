const $ = (id) => document.getElementById(id);
const reply = $("reply");
const statusText = $("status");
let recognition = null;

function say(message) {
  reply.textContent = message;
  if ("speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined") {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "pt-PT";
    window.speechSynthesis.speak(utterance);
  }
}

function updateConnection() {
  $("connection").textContent = navigator.onLine ? "Online • funções locais disponíveis" : "Offline • modo local";
}
window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);
updateConnection();

function calculate(text) {
  // Aceita, por exemplo: 250 vezes 40, 20 + 5, 30 dividido por 2.
  const match = text.match(/(-?\d+(?:[,.]\d+)?)\s*(mais|\+|menos|vezes|x|\*|dividido por|dividido|\/|%)\s*(-?\d+(?:[,.]\d+)?)/i);
  if (!match) return null;
  const a = Number(match[1].replace(",", "."));
  const b = Number(match[3].replace(",", "."));
  const op = match[2].toLowerCase();
  let result;
  if (op === "mais" || op === "+") result = a + b;
  else if (op === "menos") result = a - b;
  else if (op === "vezes" || op === "x" || op === "*") result = a * b;
  else if (op === "dividido por" || op === "dividido" || op === "/") {
    if (b === 0) return "Não é possível dividir por zero.";
    result = a / b;
  } else {
    if (b === 0) return "Não é possível calcular o resto da divisão por zero.";
    result = a % b;
  }
  return `O resultado é ${result}.`;
}

function handleCommand(raw) {
  const original = String(raw || "").trim();
  const text = original.toLowerCase();
  if (!text) return;

  const math = calculate(text);
  if (math !== null) return say(math);

  if (text.includes("ajuda") || text.includes("o que podes fazer")) {
    return say("Posso dizer as horas e a data, fazer cálculos simples, consultar a bateria quando o navegador permite e guardar notas neste telefone.");
  }
  if (text.includes("horas") || text.includes("que hora") || text === "hora") {
    return say(`São ${new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}.`);
  }
  if (text.includes("data") || text.includes("que dia") || text.includes("dia é hoje")) {
    return say(`Hoje é ${new Date().toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}.`);
  }
  if (text.includes("bateria")) {
    if (!navigator.getBattery) return say("Este navegador não disponibiliza a informação da bateria.");
    navigator.getBattery().then(b => say(`A bateria está a ${Math.round(b.level * 100)} por cento${b.charging ? " e está a carregar" : ""}.`))
      .catch(() => say("Não consegui consultar a bateria neste dispositivo."));
    return;
  }
  if (text.startsWith("guardar nota ")) {
    saveNote(original.slice("guardar nota ".length));
    return say("Nota guardada neste telefone.");
  }
  if (text.includes("abrir") || text.includes("ligar") || text.includes("desligar")) {
    return say("Ainda não tenho autorização para controlar essa função do Android. Essa integração será desenvolvida na versão nativa.");
  }
  return say("Ainda não reconheço esse comando. Escreve ou diz «ajuda» para veres as funções disponíveis.");
}

$("commandForm").addEventListener("submit", event => {
  event.preventDefault();
  handleCommand($("command").value);
  $("command").value = "";
});
document.querySelectorAll("[data-cmd]").forEach(button => {
  button.addEventListener("click", () => handleCommand(button.dataset.cmd));
});

function startRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    return say("Este navegador não disponibiliza reconhecimento de voz. Os comandos escritos continuam disponíveis.");
  }
  if (!navigator.onLine) {
    return say("O reconhecimento de voz deste protótipo pode precisar de Internet. Os comandos escritos funcionam offline depois de a aplicação estar carregada.");
  }
  recognition = new SpeechRecognition();
  recognition.lang = "pt-PT";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => { statusText.textContent = "Estou a ouvir…"; };
  recognition.onresult = event => {
    const heard = event.results[0][0].transcript;
    $("command").value = heard;
    statusText.textContent = "Comando recebido";
    handleCommand(heard);
  };
  recognition.onerror = () => {
    statusText.textContent = "Não consegui ouvir";
    say("Não consegui reconhecer a voz. Verifica a permissão do microfone e tenta novamente.");
  };
  recognition.onend = () => {
    if (statusText.textContent === "Estou a ouvir…") statusText.textContent = "Pronto para ajudar";
  };
  try { recognition.start(); }
  catch (_) { say("O microfone já está em utilização. Aguarda um momento e tenta novamente."); }
}
$("mic").addEventListener("click", startRecognition);
$("stop").addEventListener("click", () => {
  if (recognition) recognition.stop();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  statusText.textContent = "Pronto para ajudar";
});

function loadNotes() {
  let notes = [];
  try { notes = JSON.parse(localStorage.getItem("kaizenNotes") || "[]"); }
  catch (_) { notes = []; }
  $("notes").replaceChildren();
  notes.forEach(note => {
    const item = document.createElement("li");
    item.textContent = note;
    $("notes").appendChild(item);
  });
}
function saveNote(value) {
  const note = String(value || "").trim();
  if (!note) return;
  let notes = [];
  try { notes = JSON.parse(localStorage.getItem("kaizenNotes") || "[]"); }
  catch (_) { notes = []; }
  notes.unshift(note);
  localStorage.setItem("kaizenNotes", JSON.stringify(notes.slice(0, 50)));
  $("note").value = "";
  loadNotes();
}
$("noteForm").addEventListener("submit", event => {
  event.preventDefault();
  saveNote($("note").value);
});
$("clearNotes").addEventListener("click", () => {
  if (confirm("Queres apagar todas as notas guardadas?")) {
    localStorage.removeItem("kaizenNotes");
    loadNotes();
  }
});
loadNotes();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
