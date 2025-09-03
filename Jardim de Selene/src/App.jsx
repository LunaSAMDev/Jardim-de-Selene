import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

// =============================
// Jardim de Selene — SaaS de Flores & Ervas
// Single-file React app (preview-ready)
// - TailwindCSS classes for styling
// - Sem dependências externas além de framer-motion (animações sutis)
// - Mock de dados local + persistência simples em localStorage
// - Busca, filtros, cards, modal de detalhes, construtor de receitas
// =============================

// ---------- Mock de banco de dados ----------
const PLANTS = [
  {
    id: "rosa-damascena",
    name: "Rosa Damascena",
    scientific: "Rosa × damascena",
    family: "Rosaceae",
    tags: ["perfumaria", "ritual", "amor"],
    properties: ["calmante", "afrodisíaca", "cicatrizante"],
    partsUsed: ["pétalas", "óleo essencial"],
    aroma: "floral, mel, levemente frutada",
    chakra: "cardíaco",
    color: "rosa",
    correspondences: { planet: "Vênus", element: "Água", deities: ["Afrodite", "Oxum"] },
    warnings: ["Óleo essencial pode irritar peles sensíveis"],
    notes:
      "Rosa clássica da perfumaria e magia do amor. Excelente em hidrovoláteis (hidrolatos) e unguentos leves.",
  },
  {
    id: "lavandula-angustifolia",
    name: "Lavanda",
    scientific: "Lavandula angustifolia",
    family: "Lamiaceae",
    tags: ["medicinal", "ritual", "aromaterapia"],
    properties: ["calmante", "ansiolítica", "protetora"],
    partsUsed: ["flores", "óleo essencial"],
    aroma: "herbáceo, floral, limpo",
    chakra: "coronário",
    color: "roxo",
    correspondences: { planet: "Mercúrio", element: "Ar", deities: ["Hécate", "Iemanjá"] },
    warnings: ["Evitar uso excessivo em gestantes sem orientação"],
    notes:
      "Muito usada para ansiedade leve, rituais de purificação e como nota aromática em sinergias relaxantes.",
  },
  {
    id: "rosmarinus-officinalis",
    name: "Alecrim",
    scientific: "Salvia rosmarinus (Rosmarinus officinalis)",
    family: "Lamiaceae",
    tags: ["medicinal", "ritual", "culinária"],
    properties: ["estimulante", "foco", "protetora"],
    partsUsed: ["folhas", "óleo essencial"],
    aroma: "canforado, verde, fresco",
    chakra: "plexo solar",
    color: "verde",
    correspondences: { planet: "Sol", element: "Fogo", deities: ["Apolo", "Ogum"] },
    warnings: ["Evitar doses altas em hipertensos"],
    notes:
      "Excelente para memória e foco. Em rituais, limpeza e proteção. Em perfumaria, nota aromática fresca.",
  },
  {
    id: "chamomilla-recutita",
    name: "Camomila Alemã",
    scientific: "Matricaria chamomilla",
    family: "Asteraceae",
    tags: ["medicinal", "ritual", "chá"],
    properties: ["calmante", "digestiva", "anti-inflamatória"],
    partsUsed: ["capítulos florais", "hidrolato"],
    aroma: "doce, mel, maçã",
    chakra: "garganta",
    color: "amarelo",
    correspondences: { planet: "Sol", element: "Água", deities: ["Brígida"] },
    warnings: ["Pode causar alergia em sensíveis à Asteraceae"],
    notes:
      "Clássica para relaxamento e pele sensível. Em magia suave, traz conforto e paz ao ambiente.",
  },
  {
    id: "ocimum-basilicum",
    name: "Manjericão",
    scientific: "Ocimum basilicum",
    family: "Lamiaceae",
    tags: ["culinária", "ritual", "prosperidade"],
    properties: ["tônico", "alegria", "prosperidade"],
    partsUsed: ["folhas", "sumidades floridas"],
    aroma: "verdejante, doce-anisado (qt linalol)",
    chakra: "coração/plexo",
    color: "verde",
    correspondences: { planet: "Marte", element: "Fogo", deities: ["Lakshmi"] },
    warnings: ["OE QT estragol: evitar em gestantes/crianças"],
    notes:
      "Bom para abrir caminhos e elevar o humor. Em perfumaria natural, funciona em acordes verdes frescos.",
  },
];

// ---------- Helpers ----------
const saveLocal = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const loadLocal = (k, def) => {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : def;
  } catch {
    return def;
  }
};

const TAGS = ["medicinal", "ritual", "perfumaria", "culinária", "amor", "aromaterapia", "prosperidade", "chá"];
const PROPS = ["calmante", "ansiolítica", "protetora", "estimulante", "foco", "afrodisíaca", "digestiva", "anti-inflamatória", "tônico", "alegria", "prosperidade", "cicatrizante"];

// ---------- UI Básica ----------
function Pill({ children, active = false, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-full text-sm border transition hover:shadow ${
        active
          ? "bg-purple-600/90 text-white border-purple-700"
          : "bg-white/60 backdrop-blur border-purple-200 text-purple-900 hover:bg-purple-50"
      }`}
    >
      {children}
    </button>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-4">
      <h2 className="text-xl md:text-2xl font-semibold text-purple-900">{title}</h2>
      {subtitle && <p className="text-purple-700/80 text-sm mt-1">{subtitle}</p>}
    </div>
  );
}

function Card({ children }) {
  return (
    <div className="rounded-2xl border border-purple-200 bg-white/80 backdrop-blur p-4 shadow-sm hover:shadow-md transition">
      {children}
    </div>
  );
}

// ---------- Componentes ----------
function Header({ onNewRecipeClick }) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-white/70 border-b border-purple-200/60">
      <div className="max-w-6xl mx-auto flex items-center justify-between p-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-red-500 to-purple-600" />
          <div>
            <h1 className="text-lg md:text-2xl font-bold text-purple-900">Jardim de Selene</h1>
            <p className="text-xs text-purple-700/70 -mt-1">SaaS de flores & ervas para florescer saberes</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onNewRecipeClick}
            className="px-3 py-2 rounded-xl text-sm font-medium bg-purple-600 text-white hover:bg-purple-700 transition"
          >
            Nova receita
          </button>
          <button className="px-3 py-2 rounded-xl text-sm font-medium border border-purple-300 text-purple-800 hover:bg-purple-50">
            Entrar
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-purple-50 to-white">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <div className="grid md:grid-cols-2 items-center gap-8">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h2 className="text-2xl md:text-4xl font-extrabold text-purple-900 leading-tight">
              Conhecimento botânico,<br className="hidden md:block" /> perfumaria e magia em um só lugar.
            </h2>
            <p className="mt-3 text-purple-800/80">
              Pesquise espécies, filtre por propriedades, crie sinergias e salve receitas. Ideal para
              floristas, botânicos, alquimistas e magistas.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <span className="px-3 py-1.5 rounded-full text-xs bg-red-600 text-white">perfumaria</span>
              <span className="px-3 py-1.5 rounded-full text-xs bg-purple-600 text-white">ritual</span>
              <span className="px-3 py-1.5 rounded-full text-xs bg-purple-900 text-white">medicinal</span>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative"
          >
            <div className="aspect-[4/3] rounded-3xl border border-purple-200 shadow-lg bg-white/70 backdrop-blur p-4">
              <div className="w-full h-full rounded-2xl bg-gradient-to-br from-red-100 via-purple-100 to-white flex items-center justify-center text-6xl">
                🌸🌿✨
              </div>
            </div>
            <div className="absolute -bottom-3 -left-3 text-[10px] text-purple-700/70">
              *cores base: branco, vermelho e roxo
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function SearchFilters({ query, setQuery, activeTags, setActiveTags, activeProps, setActiveProps }) {
  const toggle = (list, setList, val) =>
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);

  return (
    <Card>
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <input
          className="w-full md:flex-1 px-4 py-2 rounded-xl border border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-400"
          placeholder="Buscar por nome, família ou aroma…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {TAGS.map((t) => (
              <Pill key={t} active={activeTags.includes(t)} onClick={() => toggle(activeTags, setActiveTags, t)}>
                #{t}
              </Pill>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            {PROPS.map((p) => (
              <Pill key={p} active={activeProps.includes(p)} onClick={() => toggle(activeProps, setActiveProps, p)}>
                {p}
              </Pill>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

function PlantCard({ plant, onOpen }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <Card>
        <div className="flex items-start gap-3">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-purple-500 to-red-500 flex items-center justify-center text-2xl">
            {plant.color === "roxo" ? "💜" : plant.color === "verde" ? "💚" : plant.color === "amarelo" ? "💛" : "🌸"}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold text-purple-900">{plant.name}</h3>
                <p className="text-xs text-purple-700/70 italic">{plant.scientific}</p>
              </div>
              <button onClick={() => onOpen(plant)} className="text-sm px-3 py-1.5 rounded-xl bg-purple-600 text-white hover:bg-purple-700">
                Detalhes
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              {plant.tags.slice(0, 3).map((tg) => (
                <span key={tg} className="px-2 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-800">#{tg}</span>
              ))}
            </div>
            <p className="mt-2 text-sm text-purple-900/80 line-clamp-2">{plant.notes}</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function DetailModal({ plant, onClose, onAddToRecipe }) {
  if (!plant) return null;
  return (
    <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm flex items-end md:items-center md:justify-center">
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full md:max-w-2xl">
        <div className="m-3 rounded-3xl border border-purple-200 bg-white p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-red-500 to-purple-600 flex items-center justify-center text-xl">🌺</div>
              <div>
                <h3 className="text-lg md:text-xl font-semibold text-purple-900">{plant.name}</h3>
                <p className="text-xs text-purple-700/70 italic">{plant.scientific}</p>
              </div>
            </div>
            <button className="px-3 py-1.5 rounded-xl border border-purple-300 hover:bg-purple-50" onClick={onClose}>
              Fechar
            </button>
          </div>

          <div className="mt-4 grid md:grid-cols-2 gap-3 text-sm">
            <div className="space-y-2">
              <InfoRow label="Família" value={plant.family} />
              <InfoRow label="Aroma" value={plant.aroma} />
              <InfoRow label="Partes usadas" value={plant.partsUsed.join(", ")} />
              <InfoRow label="Propriedades" value={plant.properties.join(", ")} />
              <InfoRow label="Chakra" value={plant.chakra} />
              <InfoRow label="Correspondências" value={`${plant.correspondences.planet} • ${plant.correspondences.element} • ${plant.correspondences.deities.join(", ")}`} />
            </div>
            <div className="space-y-2">
              <InfoRow
                label="Tags"
                value={plant.tags.map((t) => `#${t}`).join("  ")}
              />
              <div>
                <p className="text-purple-700/90">Notas</p>
                <p className="text-purple-900/80">{plant.notes}</p>
              </div>
              {plant.warnings?.length > 0 && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-800">
                  <p className="font-medium">Avisos</p>
                  <ul className="list-disc ml-5 text-sm">
                    {plant.warnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={() => onAddToRecipe(plant)}
              className="px-3 py-2 rounded-xl bg-purple-600 text-white hover:bg-purple-700"
            >
              Adicionar à receita
            </button>
            <a
              className="px-3 py-2 rounded-xl border border-purple-300 hover:bg-purple-50"
              href={`https://www.google.com/search?q=${encodeURIComponent(plant.scientific)}`}
              target="_blank"
              rel="noreferrer"
            >
              Pesquisar mais
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start gap-2">
      <span className="min-w-28 text-purple-700/80">{label}</span>
      <span className="text-purple-900/90">{value}</span>
    </div>
  );
}

function RecipeBuilder({ open, onClose, recipe, setRecipe, onSave }) {
  if (!open) return null;

  const add = (plant) => {
    if (recipe.items.find((i) => i.id === plant.id)) return;
    if (recipe.items.length >= 8) return;
    setRecipe({ ...recipe, items: [...recipe.items, { id: plant.id, name: plant.name, ratio: 1 }] });
  };

  const remove = (id) => setRecipe({ ...recipe, items: recipe.items.filter((i) => i.id !== id) });
  const setRatio = (id, ratio) =>
    setRecipe({ ...recipe, items: recipe.items.map((i) => (i.id === id ? { ...i, ratio } : i)) });

  const total = recipe.items.reduce((s, i) => s + Number(i.ratio || 0), 0) || 1;

  const copyText = async () => {
    const lines = [
      `Receita: ${recipe.name || "Sem nome"}`,
      `Objetivo: ${recipe.goal || "-"}`,
      `Notas: ${recipe.notes || "-"}`,
      "Ingredientes:",
      ...recipe.items.map((i) => `- ${i.name}: ${i.ratio} partes (${((i.ratio / total) * 100).toFixed(1)}%)`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(lines);
      alert("Receita copiada! ✨");
    } catch {
      alert("Não foi possível copiar automaticamente.");
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm flex items-end md:items-center md:justify-center">
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full md:max-w-3xl">
        <div className="m-3 rounded-3xl border border-purple-200 bg-white p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg md:text-xl font-semibold text-purple-900">Construtor de receitas</h3>
              <p className="text-sm text-purple-700/80">Crie sinergias para chás, unguentos, defumações, sprays aromáticos e rituais.</p>
            </div>
            <button className="px-3 py-1.5 rounded-xl border border-purple-300 hover:bg-purple-50" onClick={onClose}>
              Fechar
            </button>
          </div>

          <div className="mt-3 grid md:grid-cols-3 gap-3">
            <div className="md:col-span-2 space-y-3">
              <Card>
                <div className="grid md:grid-cols-2 gap-2">
                  <input
                    className="px-3 py-2 rounded-xl border border-purple-300"
                    placeholder="Nome da receita"
                    value={recipe.name}
                    onChange={(e) => setRecipe({ ...recipe, name: e.target.value })}
                  />
                  <input
                    className="px-3 py-2 rounded-xl border border-purple-300"
                    placeholder="Objetivo (ex: relaxar, proteção, perfume verde)"
                    value={recipe.goal}
                    onChange={(e) => setRecipe({ ...recipe, goal: e.target.value })}
                  />
                </div>
                <textarea
                  className="mt-2 w-full px-3 py-2 rounded-xl border border-purple-300"
                  rows={3}
                  placeholder="Notas e instruções (ex: macerar em álcool de cereais, filtrar em 7 dias)"
                  value={recipe.notes}
                  onChange={(e) => setRecipe({ ...recipe, notes: e.target.value })}
                />
              </Card>

              <Card>
                <SectionTitle title="Ingredientes" subtitle="Ajuste as partes (proporções) de cada planta" />
                <div className="space-y-2">
                  {recipe.items.length === 0 && (
                    <p className="text-sm text-purple-700/80">Nenhum ingrediente ainda. Adicione a partir do catálogo.</p>
                  )}
                  {recipe.items.map((it) => (
                    <div key={it.id} className="flex items-center gap-2">
                      <span className="flex-1 text-purple-900">{it.name}</span>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        className="w-24 px-2 py-1 rounded-lg border border-purple-300"
                        value={it.ratio}
                        onChange={(e) => setRatio(it.id, parseFloat(e.target.value || "0"))}
                      />
                      <span className="w-20 text-right text-sm text-purple-700/80">{((it.ratio / total) * 100).toFixed(1)}%</span>
                      <button className="px-2 py-1 rounded-lg border border-red-300 text-red-700 hover:bg-red-50" onClick={() => remove(it.id)}>
                        remover
                      </button>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="flex flex-wrap gap-2">
                <button className="px-3 py-2 rounded-xl bg-purple-600 text-white hover:bg-purple-700" onClick={() => onSave(recipe)}>
                  Salvar receita
                </button>
                <button className="px-3 py-2 rounded-xl border border-purple-300 hover:bg-purple-50" onClick={copyText}>
                  Copiar como texto
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <Card>
                <SectionTitle title="Catálogo rápido" subtitle="Clique para adicionar" />
                <div className="space-y-1">
                  {PLANTS.map((p) => (
                    <button key={p.id} className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-purple-50" onClick={() => add(p)}>
                      {p.name}
                    </button>
                  ))}
                </div>
              </Card>
              <Card>
                <SectionTitle title="Dica rápida" />
                <p className="text-sm text-purple-900/80">
                  Comece com {""}
                  <span className="font-medium">3 a 5 ingredientes</span>: uma nota base (resina/raiz), uma nota corpo (floral/herbácea) e um
                  topo (cítrica/verde). Ajuste as partes até o equilíbrio desejado.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function SavedRecipes({ recipes, onDelete }) {
  return (
    <Card>
      <SectionTitle title="Minhas receitas" subtitle="Armazenadas localmente no seu navegador" />
      {recipes.length === 0 ? (
        <p className="text-sm text-purple-700/80">Você ainda não salvou receitas.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {recipes.map((r) => (
            <div key={r.id} className="rounded-xl border border-purple-200 p-3">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-medium text-purple-900">{r.name || "Sem nome"}</h4>
                  <p className="text-xs text-purple-700/70">{r.goal || "—"}</p>
                </div>
                <button className="text-xs px-2 py-1 rounded-lg border border-red-300 text-red-700 hover:bg-red-50" onClick={() => onDelete(r.id)}>
                  apagar
                </button>
              </div>
              <ul className="mt-2 text-sm list-disc ml-5">
                {r.items.map((i) => (
                  <li key={i.id}>
                    {i.name}: {i.ratio} partes
                  </li>
                ))}
              </ul>
              {r.notes && <p className="mt-2 text-sm text-purple-900/80">{r.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

// ---------- App principal ----------
export default function App() {
  const [query, setQuery] = useState("");
  const [activeTags, setActiveTags] = useState([]);
  const [activeProps, setActiveProps] = useState([]);

  const [detail, setDetail] = useState(null);

  const [recipeOpen, setRecipeOpen] = useState(false);
  const [recipe, setRecipe] = useState({ name: "", goal: "", notes: "", items: [] });
  const [recipes, setRecipes] = useState(() => loadLocal("jardimdeselene:recipes", []));

  useEffect(() => saveLocal("jardimdeselene:recipes", recipes), [recipes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLANTS.filter((p) => {
      const textMatch = !q ||
        p.name.toLowerCase().includes(q) ||
        p.scientific.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q) ||
        (p.aroma || "").toLowerCase().includes(q);

      const tagsMatch = activeTags.length === 0 || activeTags.every((t) => p.tags.includes(t));
      const propsMatch = activeProps.length === 0 || activeProps.every((t) => p.properties.includes(t));
      return textMatch && tagsMatch && propsMatch;
    });
  }, [query, activeTags, activeProps]);

  const openDetail = (p) => setDetail(p);
  const closeDetail = () => setDetail(null);

  const addFromDetail = (p) => {
    setRecipeOpen(true);
    if (!recipe.items.find((i) => i.id === p.id)) setRecipe((r) => ({ ...r, items: [...r.items, { id: p.id, name: p.name, ratio: 1 }] }));
  };

  const saveRecipe = (r) => {
    const withId = { ...r, id: r.id || `${Date.now()}` };
    setRecipes((prev) => {
      const exists = prev.find((x) => x.id === withId.id);
      return exists ? prev.map((x) => (x.id === withId.id ? withId : x)) : [withId, ...prev];
    });
    alert("Receita salva!");
  };

  const deleteRecipe = (id) => setRecipes((prev) => prev.filter((r) => r.id !== id));

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-purple-50 text-purple-900">
      <Header onNewRecipeClick={() => setRecipeOpen(true)} />
      <Hero />

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-6">
        <SearchFilters
          query={query}
          setQuery={setQuery}
          activeTags={activeTags}
          setActiveTags={setActiveTags}
          activeProps={activeProps}
          setActiveProps={setActiveProps}
        />

        <div>
          <SectionTitle title="Catálogo de plantas" subtitle={`${filtered.length} resultado(s)`} />
          {filtered.length === 0 ? (
            <Card>
              <p className="text-sm text-purple-700/80">Nenhum resultado. Tente remover alguns filtros.</p>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map((p) => (
                <PlantCard key={p.id} plant={p} onOpen={openDetail} />
              ))}
            </div>
          )}
        </div>

        <SavedRecipes recipes={recipes} onDelete={deleteRecipe} />

        <footer className="py-10 text-center text-sm text-purple-700/70">
          <p>
            © {new Date().getFullYear()} Jardim de Selene — protótipo. Conteúdo meramente educativo; consulte fontes confiáveis e profissionais de saúde quando necessário.
          </p>
        </footer>
      </main>

      <DetailModal plant={detail} onClose={closeDetail} onAddToRecipe={addFromDetail} />
      <RecipeBuilder
        open={recipeOpen}
        onClose={() => setRecipeOpen(false)}
        recipe={recipe}
        setRecipe={setRecipe}
        onSave={saveRecipe}
      />
    </div>
  );
}
