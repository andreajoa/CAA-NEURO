"use client";
import Link from "next/link";
import AppShell from "../components/AppShell";
import PageIntro from "../components/PageIntro";

import { useEffect, useRef, useState } from "react";
import DwellButton from "../components/DwellButton";
import { useAccessibility, AccessibilityPanel, DIAGNOSTICO_PROFILES, getFitzgeraldStyle } from "../components/AccessibilityEngine";
import {
  saveBoardCache,
  loadBoardCache,
  loadTtsAudio,
  saveTtsAudio,
  saveCardVoice,
  loadCardVoice,
  deleteCardVoice,
} from "../../lib/offlineStore";
import { conjugateCaaOffline } from "../../lib/caaGrammar";
import { earnDinoLeaves } from "../../lib/dinoBuddy";

const QUICK_FIRE_BY_PROFILE = {
  infantil: [
    "Oi!",
    "Quero água",
    "Quero ir ao banheiro",
    "Preciso de ajuda",
    "Estou com dor",
    "Quero brincar",
    "Não quero",
    "Espera um pouco",
    "Acabou",
    "Obrigado!",
  ],
  escolar: [
    "Preciso de ajuda, professora",
    "Posso ir ao banheiro?",
    "Pode repetir, por favor?",
    "Preciso de mais tempo",
    "Terminei a atividade",
    "Estou cansado",
    "Quero beber água",
    "Não entendi",
  ],
  adulto: [
    "Oi, tudo bem?",
    "Preciso de um momento",
    "Fale mais devagar, por favor",
    "Estou com sobrecarga sensorial",
    "Não consigo falar agora",
    "Preciso de ajuda",
    "Estou com dor",
    "Obrigado pela paciência",
  ],
  idoso: [
    "Bom dia!",
    "Preciso de ajuda agora",
    "Quero água",
    "Estou com dor",
    "Preciso do meu remédio",
    "Chame minha família",
    "Fale mais devagar",
    "Quero descansar",
  ],
};

const img = (name) => `/cards/level-1/${name}.webp?v=20260521-optimized`;

const profiles = [
  { id: "infantil", label: "Criança", icon: "👶" },
  { id: "adulto", label: "Adulto", icon: "🧑" },
  { id: "idoso", label: "Idoso", icon: "👴" },
  { id: "escolar", label: "Na Escola", icon: "🏫" },
];

const levels = [
  { id: "emergente", label: "Comunicação Essencial" },
  { id: "inicial", label: "Necessidades" },
  { id: "frases", label: "Emoções" },
  { id: "conversacao", label: "Rotina" },
  { id: "acoes", label: "Ações" },
];

const levelsByProfile = {
  escolar: [
    { id: "emergente", label: "Escola" },
    { id: "inicial", label: "Pedidos" },
    { id: "frases", label: "Atividades" },
    { id: "conversacao", label: "Rotina" },
    { id: "acoes", label: "Sentimentos" },
  ],
  idoso: [
    { id: "emergente", label: "Comunicação Essencial" },
    { id: "inicial", label: "Pessoas Importantes" },
    { id: "frases", label: "Minha Rotina" },
    { id: "conversacao", label: "Como Estou Me Sentindo" },
    { id: "acoes", label: "Preciso de Ajuda" },
  ],
  adulto: [
    { id: "emergente", label: "Comunicação Essencial" },
    { id: "inicial", label: "Vida Social" },
    { id: "frases", label: "Minha Rotina" },
    { id: "conversacao", label: "Como Estou Me Sentindo" },
    { id: "acoes", label: "Preciso de Ajuda" },
  ],
};

function getLevels(profile) {
  return levelsByProfile[profile] || levels;
}

const categories = [
  { id: "core", label: "Essenciais" },
  { id: "necessidades", label: "Necessidades" },
  { id: "emocoes", label: "Emoções" },
  { id: "acoes", label: "Ações" },
  { id: "lugares", label: "Lugares" },
  { id: "saude", label: "Saúde" },
  { id: "social", label: "Social" },
  { id: "emergencia", label: "Emergência" },
];

export default function Home() {
  const [profile, setProfile] = useState("infantil");
  const [level, setLevel] = useState("emergente");
  const [category, setCategory] = useState("all");
  const [patientName, setPatientName] = useState("");
  const [patients, setPatients] = useState([]);
  const [activePatientId, setActivePatientId] = useState("");
  const [sessionNote, setSessionNote] = useState("");
  const [sessions, setSessions] = useState([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [nextSuggestions, setNextSuggestions] = useState([]);
  const [fromPranchoteca, setFromPranchoteca] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedProfile = params.get("profile");
    const validProfile = profiles.some(item => item.id === requestedProfile)
      ? requestedProfile
      : "infantil";
    const requestedLevel = params.get("level");
    if (requestedProfile) setProfile(validProfile);
    if (getLevels(validProfile).some(item => item.id === requestedLevel)) setLevel(requestedLevel);
    if (params.get("from") === "pranchoteca") setFromPranchoteca(true);
    const requestedPatient = params.get("patient") || params.get("patient_id");
    if (requestedPatient) setActivePatientId(requestedPatient);
  }, []);
  const [showQuickFires, setShowQuickFires] = useState(false);
  const [cards, setCards] = useState([]); // Carrega de admin_defaults via useEffect
  const [phrase, setPhrase] = useState([]);
  const [editing, setEditing] = useState(null);
  const [editMode, setEditMode] = useState(false);

  // Image picker
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [imageLibrary, setImageLibrary] = useState({ platformImages: [], userImages: [] });
  const [imageLibraryLoading, setImageLibraryLoading] = useState(false);
  const [pickerTab, setPickerTab] = useState("buscar"); // "buscar" | "minhas" | "gerar"
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // fal.ai
  const [generating, setGenerating] = useState(false);
  const [generatePrompt, setGeneratePrompt] = useState("");
  const [generateError, setGenerateError] = useState("");
  const [isOffline, setIsOffline] = useState(false);
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [hasCustomVoice, setHasCustomVoice] = useState(false);
  const [showColorLegend, setShowColorLegend] = useState(false);
  const mediaRecorderRef = useRef(null);
  const voiceChunksRef = useRef([]);

  const quickFirePhrases = QUICK_FIRE_BY_PROFILE[profile] || QUICK_FIRE_BY_PROFILE.infantil;

  useEffect(() => {
    const syncOnline = () => setIsOffline(!navigator.onLine);
    syncOnline();
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    return () => {
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
    };
  }, []);

  useEffect(() => {
    if (!editing?.id) {
      setHasCustomVoice(false);
      return;
    }
    loadCardVoice(`${profile}-${level}:${editing.id}`).then((v) => setHasCustomVoice(Boolean(v)));
  }, [editing?.id, profile, level]);

  const fileRef = useRef(null);

  const libraryCards = [
    { label: "Sim", cat: "core" },{ label: "Não", cat: "core" },{ label: "Me dá", cat: "core" },
    { label: "Não quero", cat: "core" },{ label: "Ajuda", cat: "core" },{ label: "Mais", cat: "core" },
    { label: "Água", cat: "necessidades" },{ label: "Comer", cat: "necessidades" },{ label: "Banheiro", cat: "necessidades" },
    { label: "Feliz", cat: "emocoes" },{ label: "Triste", cat: "emocoes" },{ label: "Medo", cat: "emocoes" },
    { label: "Dor", cat: "saude" },{ label: "Remédio", cat: "saude" },{ label: "Dormir", cat: "necessidades" },
    { label: "Oi", cat: "social" },{ label: "Obrigado", cat: "social" },{ label: "Por favor", cat: "social" },
    { label: "Emergência", cat: "emergencia" },{ label: "Socorro", cat: "emergencia" },{ label: "Ligar família", cat: "emergencia" }
  ];

  useEffect(() => {
    async function loadD1Data() {
      try {
        const [pr, sr] = await Promise.all([fetch("/api/patients"), fetch("/api/sessions")]);
        if (pr.ok) { const d = await pr.json(); setPatients(d.patients || []); }
        if (sr.ok) { const d = await sr.json(); setSessions(d.sessions || []); }
      } catch(e) { console.error(e); }
    }
    loadD1Data();
  }, []);

  useEffect(() => {
    async function loadCards() {
      try {
        // Garantir que usa o profile/level da URL se vier da pranchoteca
        const urlParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
        const activeProfile = urlParams?.get("profile") || profile;
        const activeLevel = urlParams?.get("level") || level;
        if (urlParams?.get("profile") && urlParams.get("profile") !== profile) setProfile(urlParams.get("profile"));
        if (urlParams?.get("level") && urlParams.get("level") !== level) setLevel(urlParams.get("level"));
        const res = await fetch(`/api/cards?profile=${activeProfile}&level=${activeLevel}`);
        const data = await res.json();
        let base;
        const forcedDefaults = {
          "infantil_emergente": [
            {id:"sim",      label:"Sim",      cat:"core",        image:"/cards/level-1/sim.webp?v=20260521-optimized"},
            {id:"nao",      label:"Não",      cat:"core",        image:"/cards/level-1/nao.webp?v=20260521-optimized"},
            {id:"ajuda",    label:"Ajuda",    cat:"core",        image:"/cards/level-1/ajuda.webp?v=20260521-optimized"},
            {id:"mais",     label:"Mais",     cat:"core",        image:"/cards/level-1/mais.webp?v=20260521-optimized"},
            {id:"agua",     label:"Água",     cat:"necessidades",image:"/cards/level-1/agua.webp?v=20260521-optimized"},
            {id:"comer",    label:"Comer",    cat:"necessidades",image:"/cards/level-1/comer.webp?v=20260521-optimized"},
            {id:"banheiro", label:"Banheiro", cat:"necessidades",image:"/cards/level-1/banheiro.webp?v=20260521-optimized"},
            {id:"dormir",   label:"Dormir",   cat:"necessidades",image:"/cards/level-1/dormir.webp?v=20260521-optimized"},
            {id:"feliz",    label:"Feliz",    cat:"emocoes",     image:"/cards/level-1/feliz.webp?v=20260521-optimized"},
            {id:"triste",   label:"Triste",   cat:"emocoes",     image:"/cards/level-1/triste.webp?v=20260521-optimized"},
            {id:"medo",     label:"Medo",     cat:"emocoes",     image:"/cards/level-1/medo.webp?v=20260521-optimized"},
            {id:"bravo",    label:"Bravo",    cat:"emocoes",     image:"/cards/level-1/bravo.webp?v=20260521-optimized"},
            {id:"brincar",  label:"Brincar",  cat:"acoes",       image:"/cards/level-1/brincar.webp?v=20260521-optimized"},
            {id:"parar",    label:"Parar",    cat:"acoes",       image:"/cards/level-1/parar.webp?v=20260521-optimized"},
            {id:"esperar",  label:"Esperar",  cat:"acoes",       image:"/cards/level-1/esperar.webp?v=20260521-optimized"},
            {id:"dor",      label:"Dor",      cat:"saude",       image:"/cards/level-1/dor.webp?v=20260521-optimized"},
            {id:"remedio",  label:"Remédio",  cat:"saude",       image:"/cards/level-1/remedio.webp?v=20260521-optimized"},
            {id:"escola",   label:"Escola",   cat:"lugares",     image:"/cards/level-1/escola.webp?v=20260521-optimized"},
          ],
          "infantil_inicial": [
            {id:"agua",       label:"Água",    cat:"necessidades", image:"/cards/level-1/agua.webp?v=20260521-optimized"},
            {id:"banheiro",   label:"Banheiro",cat:"necessidades", image:"/cards/level-1/banheiro.webp?v=20260521-optimized"},
            {id:"dormir",     label:"Dormir",  cat:"necessidades", image:"/cards/level-1/dormir.webp?v=20260521-optimized"},
            {id:"tomar-banho",label:"Banho",   cat:"necessidades", image:"/cards/level-1/tomar-banho.webp?v=20260521-optimized"},
            {id:"lanche",     label:"Lanche",  cat:"necessidades", image:"/cards/level-1/comer.webp?v=20260521-optimized"}
          ],
          "infantil_frases": [
            {id:"feliz",   label:"Feliz",   cat:"emocoes", image:"/cards/level-1/feliz.webp?v=20260521-optimized"},
            {id:"triste",  label:"Triste",  cat:"emocoes", image:"/cards/level-1/triste.webp?v=20260521-optimized"},
            {id:"bravo",   label:"Bravo",   cat:"emocoes", image:"/cards/level-1/bravo.webp?v=20260521-optimized"},
            {id:"medo",    label:"Medo",    cat:"emocoes", image:"/cards/level-1/medo.webp?v=20260521-optimized"},
            {id:"cansado", label:"Cansado", cat:"emocoes", image:"/cards/level-1/cansado.webp?v=20260521-optimized"}
          ],
          "infantil_conversacao": [
            {id:"escola",  label:"Escola",  cat:"rotina", image:"/cards/level-1/escola.webp?v=20260521-optimized"},
            {id:"passear", label:"Passear", cat:"rotina", image:"/cards/level-1/passear.webp?v=20260521-optimized"},
            {id:"brincar", label:"Brincar", cat:"rotina", image:"/cards/level-1/brincar.webp?v=20260521-optimized"},
            {id:"sair",    label:"Sair",    cat:"rotina", image:"/cards/level-1/sair.webp?v=20260521-optimized"},
            {id:"casa",    label:"Casa",    cat:"rotina", image:"/cards/level-1/dormir.webp?v=20260521-optimized"}
          ],
          "infantil_acoes": [
            {id:"parar",   label:"Parar",   cat:"acoes", image:"/cards/level-1/parar.webp?v=20260521-optimized"},
            {id:"acabou",  label:"Acabou",  cat:"acoes", image:"/cards/level-1/acabou.webp?v=20260521-optimized"},
            {id:"mais",    label:"Mais",    cat:"acoes", image:"/cards/level-1/mais.webp?v=20260521-optimized"},
            {id:"remedio", label:"Remédio", cat:"acoes", image:"/cards/level-1/remedio.webp?v=20260521-optimized"},
            {id:"dor",     label:"Dor",     cat:"acoes", image:"/cards/level-1/dor.webp?v=20260521-optimized"}
          ],
          "escolar_emergente": [
            {id:"professora",label:"Professora",cat:"escola"},
            {id:"colega",label:"Colega",cat:"escola"},
            {id:"caderno",label:"Caderno",cat:"escola"},
            {id:"lapis",label:"Lápis",cat:"escola"},
            {id:"mochila",label:"Mochila",cat:"escola"}
          ],
          "escolar_inicial": [
            {id:"ajuda",label:"Ajuda",cat:"pedidos"},
            {id:"repetir",label:"Repetir",cat:"pedidos"},
            {id:"esperar",label:"Esperar",cat:"pedidos"},
            {id:"banheiro",label:"Banheiro",cat:"pedidos"},
            {id:"agua",label:"Água",cat:"pedidos"}
          ],
          "escolar_frases": [
            {id:"pintar",label:"Pintar",cat:"atividades"},
            {id:"recortar",label:"Recortar",cat:"atividades"},
            {id:"colar",label:"Colar",cat:"atividades"},
            {id:"escrever",label:"Escrever",cat:"atividades"},
            {id:"ler",label:"Ler",cat:"atividades"},
            {id:"copiar",label:"Copiar",cat:"atividades"}
          ],
          "escolar_conversacao": [
            {id:"entrada",label:"Entrada",cat:"rotina"},
            {id:"lanche",label:"Lanche",cat:"rotina"},
            {id:"recreio",label:"Recreio",cat:"rotina"},
            {id:"brincadeiras",label:"Brincadeiras",cat:"rotina"},
            {id:"saida",label:"Saída",cat:"rotina"}
          ],
          "escolar_acoes": [
            {id:"nao",label:"Não",cat:"sentimentos"},
            {id:"cansado",label:"Cansado",cat:"sentimentos"},
            {id:"dor",label:"Dor",cat:"sentimentos"},
            {id:"medo",label:"Medo",cat:"sentimentos"},
            {id:"ajuda2",label:"Ajuda",cat:"sentimentos"}
          ],
          "idoso_emergente": [
            {id:"ola",label:"Olá",cat:"comunicacao"},
            {id:"quero-conversar",label:"Quero conversar",cat:"comunicacao"},
            {id:"eu-entendi",label:"Eu entendi",cat:"comunicacao"},
            {id:"nao-entendi",label:"Não entendi",cat:"comunicacao"},
            {id:"pode-repetir",label:"Pode repetir?",cat:"comunicacao"},
            {id:"fale-devagar",label:"Fale mais devagar",cat:"comunicacao"},
            {id:"preciso-ajuda",label:"Preciso de ajuda",cat:"comunicacao"},
            {id:"quero-descansar",label:"Quero descansar",cat:"comunicacao"},
            {id:"quero-ir-casa",label:"Quero ir para casa",cat:"comunicacao"},
            {id:"preciso-momento",label:"Preciso de um momento",cat:"comunicacao"}
          ],
          "idoso_inicial": [
            {id:"ver-filhos",label:"Quero ver meus filhos",cat:"pessoas"},
            {id:"ver-netos",label:"Quero ver meus netos",cat:"pessoas"},
            {id:"falar-familia",label:"Quero falar com minha família",cat:"pessoas"},
            {id:"saudade",label:"Estou com saudade",cat:"pessoas"},
            {id:"quero-companhia",label:"Quero companhia",cat:"pessoas"},
            {id:"quero-conversar2",label:"Quero conversar",cat:"pessoas"}
          ],
          "idoso_frases": [
            {id:"tomar-cafe",label:"Quero tomar café",cat:"rotina"},
            {id:"quero-comer",label:"Quero comer",cat:"rotina"},
            {id:"quero-agua",label:"Quero água",cat:"rotina"},
            {id:"ir-banheiro",label:"Quero ir ao banheiro",cat:"rotina"},
            {id:"tomar-banho",label:"Quero tomar banho",cat:"rotina"},
            {id:"com-frio",label:"Estou com frio",cat:"rotina"},
            {id:"com-calor",label:"Estou com calor",cat:"rotina"},
            {id:"ouvir-musica",label:"Quero ouvir música",cat:"rotina"},
            {id:"assistir-tv",label:"Quero assistir televisão",cat:"rotina"},
            {id:"quero-dormir",label:"Quero dormir",cat:"rotina"}
          ],
          "idoso_conversacao": [
            {id:"preocupado",label:"Estou preocupado",cat:"sentimentos"},
            {id:"cansado2",label:"Estou cansado",cat:"sentimentos"},
            {id:"com-medo",label:"Estou com medo",cat:"sentimentos"},
            {id:"sozinho",label:"Estou me sentindo sozinho",cat:"sentimentos"},
            {id:"triste2",label:"Estou triste",cat:"sentimentos"},
            {id:"quero-abraco",label:"Quero um abraço",cat:"sentimentos"},
            {id:"gosto-companhia",label:"Gosto quando você fica comigo",cat:"sentimentos"},
            {id:"nao-apresse",label:"Não me apresse",cat:"sentimentos"},
            {id:"privacidade",label:"Quero privacidade",cat:"sentimentos"},
            {id:"espere",label:"Espere um pouco",cat:"sentimentos"},
            {id:"nao-quero",label:"Não quero isso",cat:"sentimentos"},
            {id:"quero-escolher",label:"Quero escolher",cat:"sentimentos"},
            {id:"respeito",label:"Me trate com respeito",cat:"sentimentos"},
            {id:"ainda-sou-eu",label:"Ainda sou eu",cat:"sentimentos"}
          ],
          "idoso_acoes": [
            {id:"com-dor",label:"Estou com dor",cat:"ajuda"},
            {id:"passando-mal",label:"Estou passando mal",cat:"ajuda"},
            {id:"falta-ar",label:"Estou com falta de ar",cat:"ajuda"},
            {id:"cabeca-doi",label:"Minha cabeça dói",cat:"ajuda"},
            {id:"remedio",label:"Preciso do meu remédio",cat:"ajuda"},
            {id:"chame-medico",label:"Chame o médico",cat:"ajuda"},
            {id:"chame-familia",label:"Chame minha família",cat:"ajuda"},
            {id:"ajuda-agora",label:"Preciso de ajuda agora",cat:"ajuda"},
            {id:"tonto",label:"Estou tonto",cat:"ajuda"},
            {id:"urgente",label:"Isso é urgente",cat:"ajuda"}
          ],
          "adulto_emergente": [
            {id:"ola-adulto",label:"Olá",cat:"comunicacao"},
            {id:"quero-conversar-a",label:"Quero conversar",cat:"comunicacao"},
            {id:"eu-entendi-a",label:"Eu entendi",cat:"comunicacao"},
            {id:"nao-entendi-a",label:"Não entendi",cat:"comunicacao"},
            {id:"pode-repetir-a",label:"Pode repetir?",cat:"comunicacao"},
            {id:"mais-tempo-a",label:"Preciso de mais tempo",cat:"comunicacao"},
            {id:"sim-a",label:"Sim",cat:"comunicacao"},
            {id:"nao-a",label:"Não",cat:"comunicacao"},
            {id:"quero-escolher-a",label:"Quero escolher",cat:"comunicacao"},
            {id:"importante-a",label:"Tenho algo importante para dizer",cat:"comunicacao"}
          ],
          "adulto_inicial": [
            {id:"quero-sair",label:"Quero sair",cat:"social"},
            {id:"quero-companhia-a",label:"Quero companhia",cat:"social"},
            {id:"ficar-sozinho",label:"Quero ficar sozinho",cat:"social"},
            {id:"gosto-voce",label:"Gosto de você",cat:"social"},
            {id:"conversar-voce",label:"Quero conversar com você",cat:"social"},
            {id:"mandar-mensagem",label:"Quero mandar mensagem",cat:"social"},
            {id:"ligar-alguem",label:"Quero ligar para alguém",cat:"social"},
            {id:"estou-feliz-a",label:"Estou feliz",cat:"social"},
            {id:"estou-triste-a",label:"Estou triste",cat:"social"},
            {id:"quero-ir-embora",label:"Quero ir embora",cat:"social"}
          ],
          "adulto_frases": [
            {id:"quero-estudar",label:"Quero estudar",cat:"rotina"},
            {id:"quero-trabalhar",label:"Quero trabalhar",cat:"rotina"},
            {id:"ajuda-isso",label:"Preciso de ajuda com isso",cat:"rotina"},
            {id:"fazer-sozinho",label:"Quero fazer sozinho",cat:"rotina"},
            {id:"explicar-novo",label:"Pode explicar de novo?",cat:"rotina"},
            {id:"mais-tempo-r",label:"Preciso de mais tempo",cat:"rotina"},
            {id:"quero-participar",label:"Quero participar",cat:"rotina"},
            {id:"tenho-duvida",label:"Tenho uma dúvida",cat:"rotina"},
            {id:"terminei",label:"Terminei",cat:"rotina"},
            {id:"preciso-pausa",label:"Preciso de uma pausa",cat:"rotina"}
          ],
          "adulto_conversacao": [
            {id:"ansioso",label:"Estou ansioso",cat:"sentimentos"},
            {id:"cansado-a",label:"Estou cansado",cat:"sentimentos"},
            {id:"desconfortavel",label:"Estou desconfortável",cat:"sentimentos"},
            {id:"nao-quero-a",label:"Não quero isso",cat:"sentimentos"},
            {id:"nao-toque",label:"Não toque em mim",cat:"sentimentos"},
            {id:"fale-devagar-a",label:"Fale mais devagar",cat:"sentimentos"},
            {id:"fale-baixo",label:"Fale mais baixo",cat:"sentimentos"},
            {id:"privacidade-a",label:"Quero privacidade",cat:"sentimentos"},
            {id:"me-acalmar",label:"Preciso me acalmar",cat:"sentimentos"},
            {id:"respeite-tempo",label:"Respeite meu tempo",cat:"sentimentos"}
          ],
          "adulto_acoes": [
            {id:"dor-a",label:"Estou com dor",cat:"ajuda"},
            {id:"passando-mal-a",label:"Estou passando mal",cat:"ajuda"},
            {id:"falta-ar-a",label:"Estou com falta de ar",cat:"ajuda"},
            {id:"remedio-a",label:"Preciso do meu remédio",cat:"ajuda"},
            {id:"banheiro-a",label:"Preciso ir ao banheiro",cat:"ajuda"},
            {id:"chame-medico-a",label:"Chame um médico",cat:"ajuda"},
            {id:"chame-familia-a",label:"Chame minha família",cat:"ajuda"},
            {id:"urgente-a",label:"Isso é urgente",cat:"ajuda"},
            {id:"ajuda-agora-a",label:"Preciso de ajuda agora",cat:"ajuda"},
            {id:"lugar-seguro",label:"Leve-me para um lugar seguro",cat:"ajuda"}
          ]
        };
        const forcedKey = `${activeProfile}_${activeLevel}`;
        const boardCacheKey = `${activeProfile}-${activeLevel}`;

        // 1º: respeita SEMPRE a prancha salva do usuário ou importada da Pranchoteca
        if (res.ok && data.source === "user" && data.cards?.length) {
          base = data.cards.map((c) => ({
            id: c.id,
            label: c.label,
            image: c.image_url || c.image || "",
            image_url: c.image_url || c.image || "",
            cat: c.cat || c.category || "core",
          }));
        } else if (forcedDefaults[forcedKey]) {
          // 2º: sem customização pessoal, combina defaults estruturais com imagens salvas pelo admin
          let savedForMerge = [];
          try {
            const ar2 = await fetch(`/api/admin/default-board?profile=${activeProfile}&level=${activeLevel}`);
            const ad2 = await ar2.json();
            if (ar2.ok && ad2.cards?.length) savedForMerge = ad2.cards;
          } catch {}
          if (!savedForMerge.length && res.ok && data.cards?.length) {
            savedForMerge = data.cards.map((c) => ({ id: c.id, label: c.label, image: c.image_url || c.image || "" }));
          }
          base = forcedDefaults[forcedKey].map((def) => {
            const match =
              savedForMerge.find((s) => s.id === def.id) ||
              savedForMerge.find((s) => s.label?.toLowerCase() === def.label?.toLowerCase());
            const matchImage = match?.image_url || match?.image || "";
            return matchImage ? { ...def, image: matchImage } : def;
          });
        } else if (res.ok && data.cards?.length) {
          base = data.cards.map((c) => ({ id: c.id, label: c.label, image: c.image_url || c.image || "", cat: c.cat || c.category || "core" }));
        } else {
          try {
            const ar = await fetch(`/api/admin/default-board?profile=${activeProfile}&level=${activeLevel}`);
            const ad = await ar.json();
            base = ar.ok && ad.cards?.length ? ad.cards : [];
          } catch {
            base = [];
          }
        }

        // Fallback local para níveis sem admin_defaults
        if (!base?.length) {
          const localDefaults = {
            "infantil_inicial": [
              {id:"agua",       label:"Água",    cat:"necessidades", image:"/cards/level-1/agua.webp?v=20260521-optimized"},
              {id:"banheiro",   label:"Banheiro",cat:"necessidades", image:"/cards/level-1/banheiro.webp?v=20260521-optimized"},
              {id:"dormir",     label:"Dormir",  cat:"necessidades", image:"/cards/level-1/dormir.webp?v=20260521-optimized"},
              {id:"tomar-banho",label:"Banho",   cat:"necessidades", image:"/cards/level-1/tomar-banho.webp?v=20260521-optimized"},
              {id:"lanche",     label:"Lanche",  cat:"necessidades", image:"/cards/level-1/comer.webp?v=20260521-optimized"}
            ],
            "infantil_frases": [
              {id:"feliz",   label:"Feliz",   cat:"emocoes", image:"/cards/level-1/feliz.webp?v=20260521-optimized"},
              {id:"triste",  label:"Triste",  cat:"emocoes", image:"/cards/level-1/triste.webp?v=20260521-optimized"},
              {id:"bravo",   label:"Bravo",   cat:"emocoes", image:"/cards/level-1/bravo.webp?v=20260521-optimized"},
              {id:"medo",    label:"Medo",    cat:"emocoes", image:"/cards/level-1/medo.webp?v=20260521-optimized"},
              {id:"cansado", label:"Cansado", cat:"emocoes", image:"/cards/level-1/cansado.webp?v=20260521-optimized"}
            ],
            "infantil_conversacao": [
              {id:"escola",  label:"Escola",  cat:"rotina", image:"/cards/level-1/escola.webp?v=20260521-optimized"},
              {id:"passear", label:"Passear", cat:"rotina", image:"/cards/level-1/passear.webp?v=20260521-optimized"},
              {id:"brincar", label:"Brincar", cat:"rotina", image:"/cards/level-1/brincar.webp?v=20260521-optimized"},
              {id:"sair",    label:"Sair",    cat:"rotina", image:"/cards/level-1/sair.webp?v=20260521-optimized"},
              {id:"casa",    label:"Casa",    cat:"rotina", image:"/cards/level-1/dormir.webp?v=20260521-optimized"}
            ],
            "infantil_acoes": [
              {id:"parar",   label:"Parar",   cat:"acoes", image:"/cards/level-1/parar.webp?v=20260521-optimized"},
              {id:"acabou",  label:"Acabou",  cat:"acoes", image:"/cards/level-1/acabou.webp?v=20260521-optimized"},
              {id:"mais",    label:"Mais",    cat:"acoes", image:"/cards/level-1/mais.webp?v=20260521-optimized"},
              {id:"remedio", label:"Remédio", cat:"acoes", image:"/cards/level-1/remedio.webp?v=20260521-optimized"},
              {id:"dor",     label:"Dor",     cat:"acoes", image:"/cards/level-1/dor.webp?v=20260521-optimized"}
            ],
            "escolar_emergente": [
              {id:"professora",label:"Professora",cat:"escola"},
              {id:"colega",label:"Colega",cat:"escola"},
              {id:"caderno",label:"Caderno",cat:"escola"},
              {id:"lapis",label:"Lápis",cat:"escola"},
              {id:"mochila",label:"Mochila",cat:"escola"}
            ],
            "escolar_inicial": [
              {id:"ajuda",label:"Ajuda",cat:"pedidos"},
              {id:"repetir",label:"Repetir",cat:"pedidos"},
              {id:"esperar",label:"Esperar",cat:"pedidos"},
              {id:"banheiro",label:"Banheiro",cat:"pedidos"},
              {id:"agua",label:"Água",cat:"pedidos"}
            ],
            "escolar_frases": [
              {id:"pintar",label:"Pintar",cat:"atividades"},
              {id:"recortar",label:"Recortar",cat:"atividades"},
              {id:"colar",label:"Colar",cat:"atividades"},
              {id:"escrever",label:"Escrever",cat:"atividades"},
              {id:"ler",label:"Ler",cat:"atividades"},
              {id:"copiar",label:"Copiar",cat:"atividades"}
            ],
            "escolar_conversacao": [
              {id:"entrada",label:"Entrada",cat:"rotina"},
              {id:"lanche",label:"Lanche",cat:"rotina"},
              {id:"recreio",label:"Recreio",cat:"rotina"},
              {id:"brincadeiras",label:"Brincadeiras",cat:"rotina"},
              {id:"saida",label:"Saída",cat:"rotina"}
            ],
            "escolar_acoes": [
              {id:"nao",label:"Não",cat:"sentimentos"},
              {id:"cansado",label:"Cansado",cat:"sentimentos"},
              {id:"dor",label:"Dor",cat:"sentimentos"},
              {id:"medo",label:"Medo",cat:"sentimentos"},
              {id:"ajuda2",label:"Ajuda",cat:"sentimentos"}
            ]
          };
          const localKey = `${activeProfile}_${activeLevel}`;
          if (localDefaults[localKey]) base = localDefaults[localKey];
        }

        // Apenas os 25 arquivos .webp que existem de fato em /public/cards/level-1/
        const LOCAL_IDS = [
          "sim","nao","me-da","nao-quero",
          "mais","acabou","ajuda","esperar",
          "agua","comer","banheiro",
          "dor","dormir","remedio",
          "tomar-banho","feliz","triste",
          "bravo","medo","cansado",
          "brincar","parar","sair",
          "passear","escola"
        ];
        
const IMAGE_ALIASES={
"cansado-a":"cansado",
"nao-quero-a":"nao-quero",

"ansioso":"cansado",
"desconfortavel":"cansado",
"nao-toque":"nao",
"fale-devagar-a":"ajuda",
"fale-baixo":"ajuda",
"privacidade-a":"nao-quero",
"me-acalmar":"cansado",
"respeite-tempo":"esperar",

"dor-a":"dor",
"remedio-a":"remedio",
"banheiro-a":"banheiro"
};


const enriched = base.map((c)=>{

if(c.image) return c;

const imgId = IMAGE_ALIASES[c.id] || c.id;

if(LOCAL_IDS.includes(imgId)){
return {
...c,
image:`/cards/level-1/${imgId}.webp?v=20260521-optimized`
};
}

return c;

});



// ===== AUTO IMAGE FIX =====
const IMAGE_BY_LABEL = {
"estou ansioso":"/cards/level-1/cansado.webp?v=20260521-optimized",
"estou cansado":"/cards/level-1/cansado.webp?v=20260521-optimized",
"estou desconfortável":"/cards/level-1/cansado.webp?v=20260521-optimized",
"não quero isso":"/cards/level-1/nao-quero.webp?v=20260521-optimized",
"não toque em mim":"/cards/level-1/nao.webp?v=20260521-optimized",
"fale mais devagar":"/cards/level-1/ajuda.webp?v=20260521-optimized",
"fale mais baixo":"/cards/level-1/ajuda.webp?v=20260521-optimized",
"quero privacidade":"/cards/level-1/nao-quero.webp?v=20260521-optimized",
"preciso me acalmar":"/cards/level-1/cansado.webp?v=20260521-optimized",
"respeite meu tempo":"/cards/level-1/esperar.webp?v=20260521-optimized"
};

for(const c of enriched){
 if(!c.image && !c.image_url){
   const key=(c.label||"").toLowerCase().trim();
   if(IMAGE_BY_LABEL[key]){
      c.image=IMAGE_BY_LABEL[key];
      c.image_url=IMAGE_BY_LABEL[key];
   }
 }
}
// ===== END AUTO IMAGE FIX =====

setCards(enriched);
saveBoardCache(boardCacheKey, enriched);

      } catch {
        const cached = await loadBoardCache(`${profile}-${level}`);
        if (cached?.length) setCards(cached);
        else setCards([]);
      }
    }
    loadCards();
    setEditing(null); setPhrase([]); setCategory("all");
  }, [profile, level, activePatientId]);

  async function persist(next) {
    setCards(next);
    saveBoardCache(`${profile}-${level}`, next);
    try {
      const isAdminUser = await fetch("/api/plano").then(r=>r.json()).then(d=>d.is_admin === true || d.plano==="admin").catch(()=>false);

      if (isAdminUser) {
        const response = await fetch("/api/admin/default-board", {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body: JSON.stringify({ cards: next, profile, level })
        });
        if (!response.ok) throw new Error("Falha ao salvar prancha padrão");
      } else {
        const response = await fetch("/api/cards", {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body: JSON.stringify({ profile, level, cards: next })
        });
        if (!response.ok) throw new Error("Falha ao salvar prancha");
      }
    } catch {
      if (navigator.onLine) alert("Salvo localmente no aparelho; sincronização na nuvem falhou.");
    }
  }

  const [ttsLang, setTtsLang] = useState("pt-BR");
  const [ttsGender, setTtsGender] = useState("NEUTRAL"); // FEMALE | MALE | CHILD | NEUTRAL
  const [ttsRate, setTtsRate] = useState(0.9);
  const [dwellMs, setDwellMs] = useState(0); // 0 = desativado
  const [diagnostico, setDiagnostico] = useState("padrao");
  const [showAccessibility, setShowAccessibility] = useState(false);
  const { config: a11yConfig, overrides: a11yOverrides, setOverrides: setA11yOverrides,
          applyAdaptiveTouch, contrastFilter, fontScale, positionLocked } = useAccessibility(diagnostico);
  const effectiveDwellMs = dwellMs || a11yConfig.dwellMs || 0;
  const [darkMode, setDarkMode] = useState(false);
  const [mobileTab, setMobileTab] = useState("prancha");
  const [showMobileTools, setShowMobileTools] = useState(false);
  const [showBoardSettings, setShowBoardSettings] = useState(false);
  const [showClinicSession, setShowClinicSession] = useState(false);
  const [naturalSpeech, setNaturalSpeech] = useState(true);
  const [naturalPreview, setNaturalPreview] = useState("");
  const [conjugating, setConjugating] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [imagePickerError, setImagePickerError] = useState("");

  useEffect(() => {
    if (!phrase.length) setNaturalPreview("");
  }, [phrase.length]);

  async function speakNaturalPhrase() {
    if (!phrase.length) return;
    let textToSpeak = phrase.join(" ");

    if (naturalSpeech && phrase.length > 1) {
      const offlineText = conjugateCaaOffline(phrase);
      textToSpeak = offlineText;
      setNaturalPreview(offlineText);

      if (typeof navigator !== "undefined" && navigator.onLine) {
        setConjugating(true);
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 2800);
          const res = await fetch("/api/caa-conjugate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ words: phrase, lang: ttsLang, profile }),
            signal: ctrl.signal,
          });
          clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            if (data?.phrase) {
              textToSpeak = data.phrase;
              setNaturalPreview(data.phrase);
            }
          }
        } catch {}
        setConjugating(false);
      }
    } else {
      setNaturalPreview("");
    }

    speak(textToSpeak);
    earnDinoLeaves(5, "Frase falada na Prancha CAA!", "voz");
  }

  // Aplicar tema escuro no <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    localStorage.setItem("caa-dark", darkMode ? "1" : "0");
  }, [darkMode]);

  // Restaurar preferência salva
  useEffect(() => {
    const saved = localStorage.getItem("caa-dark");
    if (saved === "1") setDarkMode(true);
    const savedDwell = localStorage.getItem("caa-dwell");
    if (savedDwell) setDwellMs(Number(savedDwell));
    const savedGender = localStorage.getItem("caa-gender");
    if (savedGender) setTtsGender(savedGender);
    const savedRate = Number(localStorage.getItem("caa-tts-rate"));
    if (savedRate >= 0.6 && savedRate <= 1.3) setTtsRate(savedRate);
  }, []);

  useEffect(() => { localStorage.setItem("caa-dwell", dwellMs); }, [dwellMs]);
  useEffect(() => {
    const saved = localStorage.getItem("caa-diagnostico");
    if (saved) setDiagnostico(saved);
  }, []);
  useEffect(() => { localStorage.setItem("caa-diagnostico", diagnostico); }, [diagnostico]);
  useEffect(() => { localStorage.setItem("caa-gender", ttsGender); }, [ttsGender]);
  useEffect(() => { localStorage.setItem("caa-tts-rate", String(ttsRate)); }, [ttsRate]);
  useEffect(() => {
    function updateIsMobile() { setIsMobile(window.innerWidth <= 700); }
    updateIsMobile();
    window.addEventListener("resize", updateIsMobile);
    return () => window.removeEventListener("resize", updateIsMobile);
  }, []);

  const [shareUrl, setShareUrl] = useState(null);
  const [sharing, setSharing] = useState(false);

  async function shareBoard() {
    if (!cards.length) return alert("Adicione cards antes de compartilhar.");
    setSharing(true);
    try {
      const res = await fetch("/api/share", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ profile, level, cards, title: "Prancha CAA" }) });
      const data = await res.json();
      if (data.url) { setShareUrl(data.url); navigator.clipboard?.writeText(data.url); }
      else alert("Erro ao compartilhar.");
    } catch { alert("Erro ao compartilhar."); }
    setSharing(false);
  }

  function speakBrowserFallback(text) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    const voices = speechSynthesis.getVoices();
    const v = voices.find((item) => item.lang === ttsLang) || voices.find((item) => item.lang.startsWith(ttsLang.split("-")[0]));
    if (v) u.voice = v;
    u.lang = ttsLang;
    u.rate = ttsRate;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  async function speak(text, cardId = null) {
    if (!text?.trim()) return;

    // 1º: voz própria gravada pelos pais/terapeuta (100% offline, instantânea)
    if (cardId && ttsLang === "pt-BR") {
      const customVoice = await loadCardVoice(`${profile}-${level}:${cardId}`);
      if (customVoice) {
        new Audio(customVoice).play().catch(() => speakBrowserFallback(text));
        return;
      }
    }

    // 2º: cache local de TTS no IndexedDB (instantâneo + zero custo de API)
    const cacheKey = `${ttsLang}:${ttsGender}:${ttsRate}:${text.trim().toLowerCase()}`;
    const cachedAudio = await loadTtsAudio(cacheKey);
    if (cachedAudio) {
      new Audio(`data:audio/mp3;base64,${cachedAudio}`).play().catch(() => speakBrowserFallback(text));
      return;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      speakBrowserFallback(text);
      return;
    }

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, lang: ttsLang, gender: ttsGender, profile, rate: ttsRate }),
      });
      const data = await res.json();
      if (data.audio) {
        saveTtsAudio(cacheKey, data.audio);
        const a = new Audio(`data:audio/mp3;base64,${data.audio}`);
        a.play().catch(() => speakBrowserFallback(data.translatedText || text));
        return;
      }
      speakBrowserFallback(data.translatedText || text);
    } catch {
      speakBrowserFallback(text);
    }
  }

  async function startRecordingVoice() {
    if (!editing?.id || typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      alert("Microfone não disponível neste navegador.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      voiceChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) voiceChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(voiceChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = async () => {
          if (typeof reader.result === "string") {
            await saveCardVoice(`${profile}-${level}:${editing.id}`, reader.result);
            setHasCustomVoice(true);
            new Audio(reader.result).play().catch(() => {});
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingVoice(true);
    } catch {
      alert("Permita o acesso ao microfone para gravar sua voz neste card.");
    }
  }

  function stopRecordingVoice() {
    if (mediaRecorderRef.current && recordingVoice) {
      mediaRecorderRef.current.stop();
      setRecordingVoice(false);
    }
  }

  async function removeRecordedVoice() {
    if (!editing?.id) return;
    await deleteCardVoice(`${profile}-${level}:${editing.id}`);
    setHasCustomVoice(false);
  }

  function deleteEditingCard() {
    if (!editing) return;
    if (!window.confirm(`Excluir o card "${editing.label}" desta prancha?`)) return;
    const next = cards.filter((c) => c.id !== editing.id);
    persist(next);
    setEditing(null);
  }

  const selectCard = applyAdaptiveTouch(function selectCard(card) {
    if (editMode) {
      setEditing(card);
      return;
    }
    setPhrase((p) => {
      const next = [...p, card.label];
      if (navigator.onLine) {
        const last = next.slice(-3).join(",");
        const pid = activePatientId ? `&patient_id=${activePatientId}` : "";
        fetch(`/api/suggest-cards?last=${encodeURIComponent(last)}${pid}`)
          .then((r) => r.json())
          .then((d) => setNextSuggestions(d.next_suggestions || []))
          .catch(() => {});
      }
      return next;
    });
    speak(card.label, card.id);
  });
  function saveEditing() { persist(cards.map(c => c.id === editing.id ? editing : c)); setEditing(null); }

  function downloadImage(card) {
    if (!card.image) return;
    const a = document.createElement("a"); a.href = card.image; a.download = `${card.id}.webp?v=20260521-optimized`; a.click();
  }

  function addCard() {
    const card = { id: crypto.randomUUID(), label: "Novo card", image: "", cat: "core", empty: true };
    persist([...cards, card]); setEditing(card); setEditMode(true);
  }

  async function resetBoard() {
    try {
      const ar = await fetch(`/api/admin/default-board?profile=${profile}&level=${level}`);
      const ad = await ar.json();
      const next = (ar.ok && ad.cards?.length) ? ad.cards : [];
      await persist(next);
    } catch { await persist([]); }
    setEditing(null); setPhrase([]);
  }

  async function createPatient() {
    const name = patientName.trim(); if (!name) return;
    try {
      const res = await fetch("/api/patients", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ nome: name }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error);
      setPatients(p => [...p, { id: data.id, nome: name }]);
      setActivePatientId(data.id); setPatientName("");
    } catch { alert("Não foi possível salvar o paciente."); }
  }

  async function saveSession() {
    const activePatient = patients.find(p => p.id === activePatientId || p.id === Number(activePatientId));
    try {
      const res = await fetch("/api/sessions", { method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ patient_id: activePatientId || null, cards_usados: phrase, evolucao_observada: sessionNote, objetivos_sessao: `Perfil: ${profile} | Nível: ${level}`, notas: phrase.length ? `Frases: ${phrase.join(" ")}` : null })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error);
      setSessions(s => [{ id: data.id, patientName: activePatient?.nome || "Sem paciente", evolucao_observada: sessionNote, created_at: new Date().toISOString() }, ...s].slice(0, 50));
      setSessionNote(""); alert("Sessão salva com sucesso.");
    } catch { alert("Não foi possível salvar a sessão."); }
  }

  function addLibraryCard(item) {
    persist([...cards, { id: crypto.randomUUID(), label: item.label, image: "", cat: item.cat, empty: true }]);
  }

  async function openImagePicker() {
    if (!editing) return;
    setImagePickerOpen(true);
    setPickerTab("buscar");
    setSearchQuery(editing.label || "");
    setSearchResults([]);
    setGeneratePrompt(editing.label || "");
    setGenerateError("");
    setImagePickerError("");
    setImageLibraryLoading(true);
    try {
      const res = await fetch("/api/images/library");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Erro ${res.status} ao carregar biblioteca`);
      setImageLibrary({
        platformImages: data.platformImages || [],
        userImages: data.userImages || [],
      });
    } catch (e) {
      console.error("Erro ao abrir banco de imagens:", e);
      setImagePickerError(e.message || "Não foi possível carregar o banco de imagens.");
    } finally {
      setImageLibraryLoading(false);
    }
    if (editing?.label?.trim()) {
      await searchPictogramas(editing.label.trim(), searchSource);
    } else {
      setImagePickerError("Este card está sem nome. Dê um nome para buscar imagens.");
    }
  }

  const [searchSource, setSearchSource] = useState("all");

  async function searchPictogramas(q, source) {
    if (!q?.trim()) {
      setImagePickerError("Digite um termo para buscar.");
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    setImagePickerError("");
    try {
      const src = source || searchSource || "all";
      const res = await fetch(`/api/images/search?q=${encodeURIComponent(q)}&source=${src}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Erro ${res.status} ao buscar imagens`);
      const results = data.results || [];
      setSearchResults(results);
      if (!results.length) {
        setImagePickerError(`Nenhuma imagem encontrada para "${q}".`);
      }
    } catch (e) {
      setSearchResults([]);
      setImagePickerError(e.message || "Não foi possível buscar imagens agora.");
    }
    finally { setSearchLoading(false); }
  }

  async function chooseImage(url, label) {
    if (!editing || !url) return;

    const finalUrl=url;

    const updated = {
      ...editing,
      image: finalUrl,
      image_url: finalUrl,
      empty: false
    };

    setEditing(updated);

    const nextCards = cards.map(card =>
      card.id === updated.id ? updated : card
    );

    setCards(nextCards);
    setImagePickerOpen(false);

    try {
      await persist(nextCards);
    } catch (e) {
      console.error("Erro ao salvar imagem no card:", e);
    }
  }

  async function uploadImageToLibrary(file) {
    if (!file || !editing) return;

    const label = window.prompt("Nome desta imagem no banco:", editing.label || "Imagem do card") || editing.label || "Imagem do card";

    const formData = new FormData();
    formData.append("file", file);
    formData.append("label", label);

    setImageLibraryLoading(true);
    setImagePickerError("");

    try {
      const res = await fetch("/api/images/upload", { method:"POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Erro ${res.status} ao enviar imagem`);

      const newImage = {
        id: data.key || data.id,
        key: data.key,
        label: data.label || label,
        url: data.url,
        source: "user"
      };

      setImageLibrary(prev => ({
        platformImages: prev.platformImages || [],
        userImages: [newImage, ...(prev.userImages || [])]
      }));

      const finalUrl=data.url;

      const updated = { ...editing, image: finalUrl, image_url: finalUrl, empty: false };
      setEditing(updated);

      const nextCards = cards.map(card => card.id === updated.id ? updated : card);
      setCards(nextCards);
      await persist(nextCards);

      if (fileRef.current) fileRef.current.value = "";
    } catch (e) {
      console.error("Erro ao enviar imagem:", e);
      setImagePickerError(e.message || "Não foi possível enviar a imagem.");
    } finally {
      setImageLibraryLoading(false);
    }
  }

  async function generateImage() {
    if (!editing || !generatePrompt.trim()) return;
    setGenerating(true); setGenerateError("");
    try {
      const res = await fetch("/api/generate-card-image", { method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ descricao: generatePrompt, estilo: "pictograma" })
      });
      const data = await res.json();
      if (data.error === "geração_bloqueada") {
        setGenerateError("Disponível no plano Pro.");
        return;
      }
      if (!res.ok) throw new Error(data.error);
      const updated = { ...editing, image: data.url, image_url: data.url, empty: false };
      const nextCards = cards.map(card => card.id === updated.id ? updated : card);
      setEditing(updated);
      await persist(nextCards);
      setImagePickerOpen(false);
    } catch(e) { setGenerateError(e.message || "Erro ao gerar. Tente novamente."); }
    finally { setGenerating(false); }
  }

  let shownCards = category === "all" ? cards : cards.filter(c => c.cat === category);
  if (!shownCards.length && category !== "all") {
    shownCards = Array.from({length:6}).map((_,i) => ({ id:`${profile}-${level}-${category}-empty-${i+1}`, label:`${categories.find(c=>c.id===category)?.label||"Card"} ${i+1}`, image:"", cat:category, empty:true }));
  }

  const tabStyle = (active) => ({ padding:"8px 16px", borderRadius:"8px", border:"none", cursor:"pointer", fontSize:"13px", fontWeight:"500", background: active ? "#2563eb" : "transparent", color: active ? "white" : "#6b7280" });

  return (
    <AppShell>
    <main className={`caa-page ${editMode ? "caa-editing" : ""}`}>


      {isOffline && (
        <div style={{ background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: "12px", padding: "10px 14px", marginBottom: "12px", fontSize: "13px", color: "#92400e", fontWeight: "700" }}>
          ✈️ Modo Offline ativo — sua prancha, fotos salvas e voz funcionam normalmente sem internet.
        </div>
      )}

      {fromPranchoteca && (
        <div style={{background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:"12px",padding:"12px 16px",marginBottom:"12px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"12px",flexWrap:"wrap"}}>
          <span style={{fontSize:"14px",color:"#15803d",fontWeight:"700"}}>✅ Prancha importada da Pranchoteca e carregada com sucesso!</span>
          <button onClick={()=>setFromPranchoteca(false)} style={{background:"none",border:"none",color:"#6b7280",cursor:"pointer",fontSize:"18px",lineHeight:1}}>×</button>
        </div>
      )}
      <PageIntro
        badge="🧩 Comunicação Alternativa (CAA)"
        badgeBg="#eff6ff"
        badgeColor="#1d4ed8"
        title="Prancha de Comunicação"
        subtitle="Toque nos cartões abaixo para montar sua frase e clique em Falar. Tudo funciona mesmo sem internet."
        steps={[
          "Toque nos cartões grandes para juntar palavras na barra de frase lá em cima.",
          "Clique em 🔊 Falar frase — com 'Frase natural' ligado, a IA conjuga o verbo naturalmente.",
          "Use 🔒 Modo Paciente para travar a tela com PIN para a criança ou ⚙️ Ajustes para trocar idade, voz e cores.",
        ]}
        rightAction={
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <Link
              href="/prancha-ia"
              style={{ fontSize: "13px", color: "white", background: "#C76B4A", textDecoration: "none", padding: "9px 14px", borderRadius: "12px", fontWeight: "800", whiteSpace: "nowrap" }}
            >
              ✨ Prancha com IA
            </Link>
            <Link
              href="/paciente"
              style={{ fontSize: "13px", color: "white", background: "#1B2D5B", textDecoration: "none", padding: "9px 14px", borderRadius: "12px", fontWeight: "800", whiteSpace: "nowrap" }}
            >
              🔒 Modo Paciente
            </Link>
            <button
              type="button"
              onClick={() => setEditMode(!editMode)}
              style={{ padding: "9px 14px", borderRadius: "12px", border: "1.5px solid #cbd5e1", background: editMode ? "#C76B4A" : "white", color: editMode ? "white" : "#1B2D5B", fontWeight: "800", fontSize: "13px", cursor: "pointer" }}
            >
              {editMode ? "✓ Sair da edição" : "✏️ Editar cards"}
            </button>
            <button
              type="button"
              onClick={() => setShowBoardSettings((v) => !v)}
              aria-expanded={showBoardSettings}
              style={{ padding: "9px 14px", borderRadius: "12px", border: "1.5px solid #cbd5e1", background: showBoardSettings ? "#f0f9ff" : "white", color: showBoardSettings ? "#0369a1" : "#1B2D5B", fontWeight: "800", fontSize: "13px", cursor: "pointer" }}
            >
              {showBoardSettings ? "✕ Fechar ajustes" : "⚙️ Ajustes da prancha"}
            </button>
          </div>
        }
      />

      {showBoardSettings && (
        <section
          style={{
            background: "white",
            border: "1.5px solid #e2e8f0",
            borderRadius: "20px",
            padding: "20px",
            marginBottom: "22px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            boxShadow: "0 8px 24px rgba(27,45,91,0.05)",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "800", color: "#475569", marginBottom: "6px" }}>Perfil / Faixa etária</label>
              <select value={profile} onChange={(e) => setProfile(e.target.value)} style={{ width: "100%", padding: "9px 12px", borderRadius: "10px", border: "1.5px solid #cbd5e1", fontSize: "13.5px", fontWeight: "700", background: "white" }}>
                {profiles.map((p) => <option key={p.id} value={p.id}>{p.icon} {p.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "800", color: "#475569", marginBottom: "6px" }}>Prancha / Nível</label>
              <select value={level} onChange={(e) => setLevel(e.target.value)} style={{ width: "100%", padding: "9px 12px", borderRadius: "10px", border: "1.5px solid #cbd5e1", fontSize: "13.5px", fontWeight: "700", background: "white" }}>
                {getLevels(profile).map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "800", color: "#475569", marginBottom: "6px" }}>Idioma & Voz</label>
              <div style={{ display: "flex", gap: "6px" }}>
                <select value={ttsLang} onChange={(e) => setTtsLang(e.target.value)} style={{ flex: 1, padding: "9px 8px", borderRadius: "10px", border: "1.5px solid #cbd5e1", fontSize: "13px", background: "white" }}>
                  <option value="pt-BR">🇧🇷 PT-BR</option>
                  <option value="pt-PT">🇵🇹 PT-PT</option>
                  <option value="en-US">🇺🇸 EN</option>
                  <option value="es-ES">🇪🇸 ES</option>
                  <option value="fr-FR">🇫🇷 FR</option>
                  <option value="de-DE">🇩🇪 DE</option>
                </select>
                <select value={ttsGender} onChange={(e) => setTtsGender(e.target.value)} title="Gênero da voz" style={{ flex: 1, padding: "9px 8px", borderRadius: "10px", border: "1.5px solid #cbd5e1", fontSize: "13px", background: "white" }}>
                  <option value="NEUTRAL">🔊 Padrão</option>
                  <option value="FEMALE">👩 Feminina</option>
                  <option value="MALE">👨 Masculina</option>
                  <option value="CHILD">🧒 Criança</option>
                </select>
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "800", color: "#475569", marginBottom: "6px" }}>Velocidade & Toque</label>
              <div style={{ display: "flex", gap: "6px" }}>
                <select value={ttsRate} onChange={(e) => setTtsRate(Number(e.target.value))} style={{ flex: 1, padding: "9px 8px", borderRadius: "10px", border: "1.5px solid #cbd5e1", fontSize: "13px", background: "white" }}>
                  <option value={0.7}>🐢 Lenta</option>
                  <option value={0.9}>▶️ Normal</option>
                  <option value={1.1}>⏩ Rápida</option>
                </select>
                <select value={dwellMs} onChange={(e) => setDwellMs(Number(e.target.value))} title="Dwell time" style={{ flex: 1, padding: "9px 8px", borderRadius: "10px", border: "1.5px solid #cbd5e1", fontSize: "13px", background: "white" }}>
                  <option value={0}>👆 Toque</option>
                  <option value={800}>⏱ 0.8s</option>
                  <option value={1500}>⏱ 1.5s</option>
                  <option value={2500}>⏱ 2.5s</option>
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", paddingTop: "10px", borderTop: "1px solid #f1f5f9" }}>
            <button type="button" onClick={addCard} style={{ background: "#1B2D5B", color: "white", border: "none", borderRadius: "10px", padding: "8px 14px", fontWeight: "800", fontSize: "13px", cursor: "pointer" }}>
              + Novo card
            </button>
            <button type="button" onClick={() => setShowQuickFires((q) => !q)} style={{ background: showQuickFires ? "#C76B4A" : "#f8fafc", color: showQuickFires ? "white" : "#334155", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "8px 14px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
              ⚡ Frases rápidas
            </button>
            <button type="button" onClick={() => setShowColorLegend((v) => !v)} style={{ background: "#f8fafc", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "8px 14px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
              🎨 Legenda de cores
            </button>
            <button type="button" onClick={() => setShowAccessibility(true)} style={{ background: "#f8fafc", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "8px 14px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
              ♿ Acessibilidade
            </button>
            <button type="button" onClick={() => setDarkMode((d) => !d)} style={{ background: "#f8fafc", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "8px 14px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
              {darkMode ? "☀️ Tema claro" : "🌙 Tema escuro"}
            </button>
            <button type="button" onClick={() => setShowClinicSession((v) => !v)} style={{ background: showClinicSession ? "#1B2D5B" : "#f8fafc", color: showClinicSession ? "white" : "#334155", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "8px 14px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
              🩺 Sessão clínica
            </button>
            <Link href="/pranchoteca" style={{ background: "#f8fafc", color: "#C76B4A", border: "1px solid #f5d0c5", textDecoration: "none", borderRadius: "10px", padding: "8px 14px", fontWeight: "800", fontSize: "13px" }}>
              📋 Pranchoteca
            </Link>
            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/export-board", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cards: cards.filter((c) => !c.empty), title: patientName || "Prancha CAA", cols: 5 }) });
                const html = await res.text();
                const w = window.open("", "_blank");
                w.document.write(html);
                w.document.close();
              }}
              style={{ background: "#f8fafc", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "8px 14px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}
            >
              🖨️ Imprimir PDF
            </button>
            <button type="button" onClick={shareBoard} disabled={sharing} style={{ background: "#f8fafc", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "8px 14px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
              {sharing ? "Gerando..." : "🔗 Compartilhar"}
            </button>
            <button type="button" onClick={resetBoard} style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "10px", padding: "8px 14px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
              ↺ Resetar prancha
            </button>
          </div>

          {shareUrl && (
            <div style={{ background: "#f0fdf4", border: "1px solid #86efac", borderRadius: "12px", padding: "10px 14px", fontSize: "13px", display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span style={{ color: "#065f46", fontWeight: "700" }}>✅ Link copiado!</span>
              <a href={shareUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#C76B4A", wordBreak: "break-all" }}>{shareUrl}</a>
              <button type="button" onClick={() => setShareUrl(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b", fontSize: "16px" }}>✕</button>
            </div>
          )}
        </section>
      )}

      {showColorLegend && (
        <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: "14px", padding: "12px 16px", marginBottom: "18px", display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", fontSize: "12px" }}>
          <strong style={{ color: "#1B2D5B", marginRight: "4px" }}>Código de cores (Fitzgerald Key):</strong>
          {[
            ["Essenciais", "#eab308"],
            ["Ações", "#16a34a"],
            ["Necessidades / Lugares", "#f97316"],
            ["Emoções", "#2563eb"],
            ["Social / Pessoas", "#ec4899"],
            ["Saúde / Emergência", "#dc2626"],
            ["Rotina", "#7c3aed"],
          ].map(([name, color]) => (
            <span key={name} style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#f9fafb", border: `1.5px solid ${color}`, borderRadius: "999px", padding: "3px 10px", fontWeight: "700", color: "#374151" }}>
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: color }} />
              {name}
            </span>
          ))}
        </div>
      )}

      <section className="caa-layout">
        <div>
          <section className="caa-phrase" style={{ padding: "20px", borderRadius: "20px", marginBottom: "22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "10px" }}>
              <div className="caa-phrase-title" style={{ margin: 0 }}>
                💬 Frase atual · <span style={{ fontWeight: "600", color: "#64748b", textTransform: "none" }}>{profiles.find((p) => p.id === profile)?.label} · {getLevels(profile).find((l) => l.id === level)?.label}</span>
              </div>
              <button
                type="button"
                onClick={() => setNaturalSpeech((v) => !v)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "999px",
                  border: `1.5px solid ${naturalSpeech ? "#0d9488" : "#cbd5e1"}`,
                  background: naturalSpeech ? "#ecfdf5" : "#f8fafc",
                  color: naturalSpeech ? "#0f766e" : "#64748b",
                  fontSize: "12px",
                  fontWeight: "800",
                  cursor: "pointer",
                }}
              >
                {naturalSpeech ? "✨ Frase natural (IA): ON" : "Frase palavra por palavra"}
              </button>
            </div>

            {showClinicSession && (
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", margin: "8px 0 12px", padding: "10px", background: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <select value={activePatientId} onChange={(e) => setActivePatientId(e.target.value)} aria-label="Paciente da sessão" style={{ padding: "8px 10px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "13px", background: "white" }}>
                  <option value="">Selecione um paciente</option>
                  {patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.nome || patient.name}</option>)}
                </select>
                <input value={sessionNote} onChange={(e) => setSessionNote(e.target.value)} placeholder="Observação breve da sessão" aria-label="Observação da sessão" style={{ flex: "1 1 200px", padding: "8px 10px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "13px" }} />
                <button type="button" onClick={saveSession} disabled={!activePatientId} style={{ padding: "8px 14px", borderRadius: "8px", border: "none", background: activePatientId ? "#1B2D5B" : "#d1d5db", color: "white", fontWeight: "700", fontSize: "12px", cursor: activePatientId ? "pointer" : "not-allowed" }}>💾 Salvar sessão</button>
              </div>
            )}

            <div className="caa-words">
              {phrase.map((w, i) => <span key={i}>{w}</span>)}
              {!phrase.length && <em>Toque nos cartões abaixo para montar sua frase.</em>}
            </div>

            {naturalPreview && phrase.length > 1 && (
              <div style={{ marginTop: "8px", marginBottom: "8px", padding: "8px 12px", borderRadius: "10px", background: "#ecfdf5", border: "1px solid #a7f3d0", fontSize: "14px", color: "#065f46", fontWeight: "700" }}>
                ✨ Falado naturalmente: “{naturalPreview}”
              </div>
            )}

            {nextSuggestions.length > 0 && (
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", padding: "8px 0 4px", borderBottom: "1px solid #e5e7eb", marginBottom: "8px" }}>
                <span style={{ fontSize: "11px", color: "#9ca3af", alignSelf: "center", marginRight: "2px" }}>💡 Próximo:</span>
                {nextSuggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => { speak(s); setPhrase((p) => [...p, s]); }}
                    style={{ background: "#eff6ff", border: "1px solid #bfdbfe", color: "#2563eb", padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {showQuickFires && (
              <div style={{ background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: "12px", padding: "12px", marginBottom: "10px" }}>
                <div style={{ fontSize: "12px", fontWeight: "800", color: "#C76B4A", marginBottom: "8px" }}>⚡ Frases rápidas (1 toque)</div>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {quickFirePhrases.map((f, i) => (
                    <button
                      key={i}
                      onClick={() => { speak(f); setPhrase((p) => [...p, ...f.split(" ")]); }}
                      style={{ background: "white", border: "1px solid #fed7aa", color: "#374151", padding: "6px 12px", borderRadius: "20px", fontSize: "13px", cursor: "pointer", fontWeight: "600" }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="caa-buttons" style={{ gap: "10px", marginTop: "10px" }}>
              <button className="green" onClick={speakNaturalPhrase} disabled={conjugating} style={{ padding: "11px 20px", fontSize: "14.5px", fontWeight: "800", borderRadius: "12px" }}>
                {conjugating ? "✨ Conjugando..." : "🔊 Falar frase"}
              </button>
              <button className="yellow" onClick={() => setPhrase((p) => p.slice(0, -1))} style={{ padding: "11px 16px", borderRadius: "12px" }}>
                ⌫ Desfazer
              </button>
              <button onClick={() => { setPhrase([]); setNaturalPreview(""); }} style={{ padding: "11px 16px", borderRadius: "12px", background: "#f1f5f9", color: "#475569", border: "none", fontWeight: "700", cursor: "pointer" }}>
                Limpar
              </button>
              <button
                type="button"
                onClick={() => setShowQuickFires((q) => !q)}
                style={{ padding: "11px 14px", borderRadius: "12px", background: showQuickFires ? "#C76B4A" : "#fff5f2", color: showQuickFires ? "white" : "#C76B4A", border: "none", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}
              >
                ⚡ Frases rápidas
              </button>
            </div>
          </section>

          {isMobile ? (
            <section className="caa-mobile-filters caa-mobile-filters-inline">
              <div className="caa-mobile-filter">
                <label>Categoria</label>
                <select value={category} onChange={e=>setCategory(e.target.value)}>
                  <option value="all">Todos</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
                </select>
              </div>
            </section>
          ) : (
            <section className="caa-category-row">
              <button onClick={()=>setCategory("all")} className={category==="all"?"active":""}>Todos</button>
              {categories.map(cat=>(
                <button key={cat.id} onClick={()=>setCategory(cat.id)} className={category===cat.id?"active":""}>{cat.label}</button>
              ))}
            </section>
          )}

          <section className="caa-board">
            {shownCards.map(card => {
              const fz = getFitzgeraldStyle(card.cat);
              return (
              <article key={card.id} className={`caa-card cat-${card.cat} ${editing?.id===card.id?"active":""}`} style={{ borderTop: `5px solid ${fz.border}`, background: fz.bg }}>
                <div className="caa-card-inner">
                  <DwellButton className="caa-card-button" onActivate={()=>selectCard(card)} dwellMs={effectiveDwellMs} ariaLabel={card.label}>
                    <div className={`caa-image-frame${card.image ? "" : " caa-no-image"}`} style={{filter:card.image?contrastFilter:"none"}}>
                      {card.image
                        ? <img src={card.image} alt={card.label} onError={e=>{e.target.style.display="none";e.target.parentElement.classList.add("caa-no-image");}}/>
                        : <div className="caa-empty">🖼️</div>}
                    </div>
                    <div className="caa-label" style={{fontSize:`${20*fontScale}px`,textTransform:"uppercase"}}>{(card.label || "").toUpperCase()}</div>
                  </DwellButton>
                  {editMode && (
                    <div className="caa-tools">
                      <button onClick={(e)=>{e.stopPropagation(); setEditing(card);}}>Editar</button>
                      <button onClick={(e)=>{e.stopPropagation(); downloadImage(card);}}>Baixar</button>
                    </div>
                  )}
                </div>
              </article>
              );
            })}
          </section>
        </div>

        <aside className="caa-editor">
          <h2>Editor do card</h2>
          {editing ? (
            <>
              <div className="caa-editor-preview">
                {editing.image ? <img src={editing.image} alt={editing.label} /> : <div className="caa-empty large">+</div>}
              </div>
              <label>Nome do card</label>
              <input value={editing.label} onChange={e=>setEditing({...editing,label:e.target.value})} />
              <label>Categoria (cor Fitzgerald Key)</label>
              <select value={editing.cat} onChange={e=>setEditing({...editing,cat:e.target.value})}>
                {categories.map(cat=><option key={cat.id} value={cat.id}>{cat.label}</option>)}
              </select>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={e=>uploadImageToLibrary(e.target.files?.[0])} />
              <button onClick={()=>{
                setPickerTab("buscar");
                openImagePicker();
              }}>🔍 Trocar / Gerar imagem</button>
              <div style={{background:"#FFF5F2",border:"1px solid #E8B4A8",borderRadius:"10px",padding:"10px",margin:"4px 0"}}>
                <div style={{fontSize:"12px",fontWeight:"700",color:"#1B2D5B",marginBottom:"6px"}}>
                  🎙️ Voz própria da família ou terapeuta
                </div>
                {!recordingVoice ? (
                  <button type="button" onClick={startRecordingVoice} style={{width:"100%",background:"#1B2D5B",color:"white"}}>
                    {hasCustomVoice ? "🎙️ Regravar voz" : "🎙️ Gravar minha voz"}
                  </button>
                ) : (
                  <button type="button" onClick={stopRecordingVoice} style={{width:"100%",background:"#dc2626",color:"white"}}>
                    ⏹ Parar e salvar gravação
                  </button>
                )}
                {hasCustomVoice && (
                  <div style={{display:"flex",gap:"6px",marginTop:"6px"}}>
                    <button type="button" onClick={()=>speak(editing.label, editing.id)} style={{flex:1,fontSize:"12px"}}>▶ Ouvir</button>
                    <button type="button" onClick={removeRecordedVoice} style={{flex:1,fontSize:"12px",color:"#dc2626"}}>Remover</button>
                  </div>
                )}
              </div>
              <button onClick={()=>downloadImage(editing)}>Baixar imagem</button>
              <button className="green" onClick={saveEditing}>Salvar alterações</button>
              <button type="button" onClick={deleteEditingCard} style={{background:"#fef2f2",color:"#dc2626",border:"1px solid #fecaca"}}>🗑️ Excluir card</button>
              <button onClick={()=>setEditing(null)}>Cancelar</button>
            </>
          ) : (
            <p>Clique em <strong>Editar prancha</strong> e selecione um card para alterar nome, cor, imagem ou gravar a própria voz.</p>
          )}
        </aside>

        
      </section>



      {/* Modal unificado: Buscar + Minhas imagens + Gerar com IA */}
      {imagePickerOpen && (
        <div className="imagePickerOverlay" onClick={()=>setImagePickerOpen(false)}>
          <div className="imagePickerModal" style={{maxWidth:"680px",width:"95%"}} onClick={e=>e.stopPropagation()}>
            <div className="imagePickerHeader">
              <div>
                <h2>Banco de imagens</h2>
                <p>Busque no banco de imagens da plataforma pelo nome do card ou gere com IA</p>
              </div>
              <button onClick={()=>setImagePickerOpen(false)} style={{fontSize:"24px",background:"none",border:"none",cursor:"pointer"}}>×</button>
            </div>

            {imagePickerError && (
              <div style={{background:"#fef2f2",border:"1px solid #fecaca",color:"#b91c1c",borderRadius:"10px",padding:"10px 12px",fontSize:"13px",margin:"0 0 14px"}}>
                {imagePickerError}
              </div>
            )}

            {/* Tabs */}
            <div style={{display:"flex",gap:"4px",padding:"0 0 16px",borderBottom:"1px solid #e5e7eb",marginBottom:"16px"}}>
              {[["buscar","🔍 Buscar imagens"],["minhas","📁 Minhas imagens"],["gerar","✨ Gerar com IA"]].map(([id,label])=>(
                <button key={id} style={tabStyle(pickerTab===id)} onClick={()=>setPickerTab(id)}>{label}</button>
              ))}
            </div>

            {/* Tab: Buscar em todas as bibliotecas */}
            {pickerTab==="buscar" && (
              <div>
                <div style={{display:"flex",gap:"8px",marginBottom:"16px",flexWrap:"wrap"}}>
                  <select
                    value={searchSource}
                    onChange={e=>setSearchSource(e.target.value)}
                    style={{padding:"10px 12px",borderRadius:"8px",border:"1px solid #e5e7eb",fontSize:"14px",background:"white"}}
                  >
                    <option value="all">Todas as bibliotecas</option>
                    <option value="arasaac">ARASAAC</option>
                    <option value="mulberry">Mulberry</option>
                    <option value="sclera">Sclera</option>
                    <option value="symbotalk">SymboTalk</option>
                  </select>
                  <input
                    value={searchQuery}
                    onChange={e=>setSearchQuery(e.target.value)}
                    onKeyDown={e=>e.key==="Enter"&&searchPictogramas(searchQuery, searchSource)}
                    placeholder="Ex: água, comer, feliz, escola..."
                    style={{flex:1,minWidth:"220px",padding:"10px 12px",borderRadius:"8px",border:"1px solid #e5e7eb",fontSize:"14px"}}
                  />
                  <button
                    onClick={()=>searchPictogramas(searchQuery, searchSource)}
                    disabled={searchLoading}
                    style={{padding:"10px 20px",background:"#2563eb",color:"white",border:"none",borderRadius:"8px",cursor:"pointer",fontWeight:"600",fontSize:"14px"}}
                  >
                    {searchLoading?"...":"Buscar"}
                  </button>
                </div>
                {searchLoading && <p style={{textAlign:"center",color:"#6b7280",fontSize:"13px"}}>Buscando imagens em todas as bibliotecas...</p>}
                {!searchLoading && searchResults.length===0 && searchQuery && (
                  <p style={{textAlign:"center",color:"#9ca3af",fontSize:"13px"}}>Nenhum resultado. Tente outra palavra.</p>
                )}
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(90px,1fr))",gap:"8px",maxHeight:"380px",overflowY:"auto"}}>
                  {searchResults.map(item=>(
                    <button key={item.id} onClick={()=>chooseImage(item.url, item.label)}
                      style={{background:"white",border:"1px solid #e5e7eb",borderRadius:"10px",padding:"8px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:"6px",transition:"border-color 0.15s"}}
                      onMouseEnter={e=>e.currentTarget.style.borderColor="#2563eb"}
                      onMouseLeave={e=>e.currentTarget.style.borderColor="#e5e7eb"}
                    >
                      <img src={item.url} alt={item.label} style={{width:"64px",height:"64px",objectFit:"contain"}} />
                      <span style={{fontSize:"11px",color:"#374151",textAlign:"center",lineHeight:"1.3",textTransform:"uppercase"}}>{(item.label || "").toUpperCase()}</span>
                      <span style={{fontSize:"10px",fontWeight:"700",color:item.source_color || "#6b7280",background:"#f8fafc",border:"1px solid #e5e7eb",borderRadius:"999px",padding:"2px 8px"}}>
                        {item.source || "Biblioteca"}
                      </span>
                    </button>
                  ))}
                </div>
                <p style={{fontSize:"11px",color:"#9ca3af",marginTop:"12px",textAlign:"center"}}>
                  Resultados de ARASAAC, Mulberry, Sclera e SymboTalk
                </p>
              </div>
            )}

            {/* Tab: Minhas imagens */}
            {pickerTab==="minhas" && (
              <div>
                <div style={{marginBottom:"12px"}}>
                  <button onClick={()=>fileRef.current?.click()}
                    style={{padding:"10px 20px",border:"1px dashed #d1d5db",borderRadius:"8px",background:"white",cursor:"pointer",fontSize:"13px",color:"#374151",width:"100%"}}
                  >
                    + Enviar imagem do dispositivo
                  </button>
                </div>
                {imageLibraryLoading && <p style={{textAlign:"center",color:"#6b7280",fontSize:"13px"}}>Carregando...</p>}
                {!!imageLibrary.userImages?.length && (
                  <>
                    <p style={{fontSize:"12px",fontWeight:"600",color:"#374151",marginBottom:"8px"}}>Suas imagens enviadas</p>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(90px,1fr))",gap:"8px",marginBottom:"16px"}}>
                      {imageLibrary.userImages.map(image=>(
                        <button key={image.id} onClick={()=>chooseImage(image.url, image.label)}
                          style={{background:"white",border:"1px solid #e5e7eb",borderRadius:"10px",padding:"8px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:"4px"}}
                        >
                          <img src={image.url} alt={image.label} style={{width:"64px",height:"64px",objectFit:"contain"}} />
                          <span style={{fontSize:"11px",color:"#374151",textAlign:"center"}}>{image.label}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {false && (
                  <>
                    <p style={{fontSize:"12px",fontWeight:"600",color:"#374151",marginBottom:"8px"}}>Banco da plataforma</p>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(90px,1fr))",gap:"8px"}}>
                      {imageLibrary.platformImages.map(image=>(
                        <button key={image.id} onClick={()=>chooseImage(image.url, image.label)}
                          style={{background:"white",border:"1px solid #e5e7eb",borderRadius:"10px",padding:"8px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:"4px"}}
                        >
                          <img src={image.url} alt={image.label} style={{width:"64px",height:"64px",objectFit:"contain"}} />
                          <span style={{fontSize:"11px",color:"#374151",textAlign:"center"}}>{image.label}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Tab: Gerar com IA — Hook Story Offer */}
            {pickerTab==="gerar" && (
              <div>
                {/* HOOK */}
                <div style={{textAlign:"center",padding:"8px 0 20px"}}>
                  <div style={{fontSize:"32px",marginBottom:"8px"}}>✨</div>
                  <h3 style={{fontSize:"18px",fontWeight:"900",color:"#1e0a3c",margin:"0 0 6px"}}>
                    E se você pudesse criar o pictograma exato que seu paciente precisa?
                  </h3>
                  <p style={{fontSize:"13px",color:"#6b7280",margin:0,lineHeight:"1.6"}}>
                    Sem depender de bancos genéricos. Sem adaptar o que existe. <strong>Do zero, em segundos.</strong>
                  </p>
                </div>

                {/* STORY */}
                <div style={{background:"#faf5ff",border:"1px solid #e9d5ff",borderRadius:"12px",padding:"16px",marginBottom:"16px"}}>
                  <p style={{fontSize:"13px",color:"#4c1d95",margin:"0 0 10px",lineHeight:"1.7"}}>
                    <strong>Fonoaudiólogos nos contam:</strong> "Meu paciente tem uma rotina específica — a terapia dele, o lanche dele, o remédio com o nome certo. Nunca encontro um pictograma exato para isso."
                  </p>
                  <p style={{fontSize:"13px",color:"#4c1d95",margin:0,lineHeight:"1.7"}}>
                    Com geração por IA, você digita <em>"criança tomando Ritalina de manhã"</em> ou <em>"cadeira de rodas verde, vista de frente"</em> — e a imagem é criada exclusivamente para aquele paciente.
                  </p>
                </div>

                {/* OFFER */}
                <div style={{background:"linear-gradient(135deg,#1B2D5B,#C76B4A)",borderRadius:"14px",padding:"20px",marginBottom:"16px"}}>
                  <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"12px",flexWrap:"wrap"}}>
                    <span style={{background:"rgba(255,255,255,0.2)",borderRadius:"20px",padding:"3px 12px",fontSize:"11px",fontWeight:"700",color:"white"}}>✨ GRÁTIS NA VALIDAÇÃO</span>
                    <span style={{fontSize:"12px",color:"rgba(255,255,255,0.85)"}}>Até 10 pictogramas exclusivos por mês</span>
                  </div>
                  <label style={{fontSize:"13px",fontWeight:"700",color:"white",display:"block",marginBottom:"8px"}}>
                    Descreva o pictograma que você precisa:
                  </label>
                  <input
                    value={generatePrompt}
                    onChange={e=>setGeneratePrompt(e.target.value)}
                    placeholder={`Ex: "${editing?.label||"criança bebendo água"}" estilo pictograma simples`}
                    onKeyDown={e=>e.key==="Enter"&&generateImage()}
                    style={{width:"100%",padding:"12px 14px",borderRadius:"10px",border:"2px solid rgba(255,255,255,0.3)",fontSize:"14px",marginBottom:"12px",boxSizing:"border-box",background:"rgba(255,255,255,0.1)",color:"white",outline:"none"}}
                  />
                  {generateError && (
                    <div style={{background:"rgba(0,0,0,0.3)",borderRadius:"8px",padding:"10px",marginBottom:"12px",fontSize:"12px",color:"#fca5a5",lineHeight:"1.5"}}>
                      {generateError}
                    </div>
                  )}
                  <button
                    onClick={generateImage}
                    disabled={generating||!generatePrompt.trim()}
                    style={{width:"100%",padding:"14px",background:generating?"rgba(255,255,255,0.3)":"white",color:generating?"white":"#1B2D5B",border:"none",borderRadius:"10px",fontWeight:"900",cursor:generating?"wait":"pointer",fontSize:"15px",transition:"all 0.2s",boxShadow:"0 4px 20px rgba(0,0,0,0.3)"}}
                  >
                    {generating?"⏳ Gerando e salvando no seu banco...":"✨ Gerar pictograma exclusivo"}
                  </button>
                  <p style={{fontSize:"11px",color:"rgba(255,255,255,0.75)",marginTop:"8px",textAlign:"center"}}>
                    Salvo permanentemente na sua biblioteca · Gerado em poucos segundos
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {showAccessibility && (
        <AccessibilityPanel
          diagnostico={diagnostico}
          setDiagnostico={setDiagnostico}
          config={{...a11yConfig, ...a11yOverrides}}
          overrides={a11yOverrides}
          setOverrides={setA11yOverrides}
          onClose={()=>setShowAccessibility(false)}
        />
      )}
    </main>
    </AppShell>
  );
}
