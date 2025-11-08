<script setup>
import { ref, onMounted, computed } from "vue";
import { useRoute, RouterLink } from "vue-router";
import { useFavoritesStore } from "@/stores/favoritesStores";

const route = useRoute();
const store = useFavoritesStore();

const loading = ref(true);
const error = ref("");
const character = ref(null);
const episodes = ref([]); // { id, name, code }[]

const id = computed(() => route.params.id);

async function loadCharacter() {
  try {
    loading.value = true;
    error.value = "";

    // 1) Busca o personagem pelo ID
    const res = await fetch(`https://rickandmortyapi.com/api/character/${id.value}`);
    if (!res.ok) throw new Error("Falha ao carregar personagem.");
    const data = await res.json();
    character.value = data;

    // 2) Busca os episódios (a API fornece uma lista de URLs)
    // Para não estourar requisições, você pode limitar (ex.: 12 primeiros)
    const epUrls = (data.episode || []).slice(0, 12);

    const epPromises = epUrls.map(async (url) => {
      const r = await fetch(url);
      const d = await r.json();
      return { id: d.id, name: d.name, code: d.episode };
    });

    episodes.value = await Promise.all(epPromises);
  } catch (e) {
    error.value = e.message || "Erro inesperado.";
  } finally {
    loading.value = false;
  }
}

onMounted(loadCharacter);

// status badge
const statusClass = computed(() => {
  const s = (character.value?.status || "").toLowerCase();
  if (s === "alive") return "alive";
  if (s === "dead") return "dead";
  return "unknown";
});
</script>

<template>
  <section class="wrap">
    <div class="top">
      <RouterLink to="/personagens" class="back">← Voltar</RouterLink>

      <button
        v-if="character"
        class="fav-btn"
        :class="{ ativo: store.isFavorite(character.id) }"
        @click="store.toggle(character.id)"
      >
        {{ store.isFavorite(character.id) ? "Remover dos Favoritos" : "Adicionar aos Favoritos" }}
      </button>
    </div>

    <div v-if="loading" class="loading">Carregando detalhes...</div>
    <div v-else-if="error" class="error">{{ error }}</div>

    <div v-else class="card">
      <img :src="character.image" :alt="character.name" class="avatar" />

      <div class="info">
        <h1>{{ character.name }}</h1>

        <div class="chips">
          <span class="chip" :class="statusClass">
            ● {{ character.status }}
          </span>
          <span class="chip">{{ character.species }}</span>
          <span v-if="character.gender" class="chip">{{ character.gender }}</span>
        </div>

        <div class="meta">
          <p><strong>Origem:</strong> {{ character.origin?.name }}</p>
          <p><strong>Localização atual:</strong> {{ character.location?.name }}</p>
        </div>

        <div class="episodes">
          <h3>Episódios ({{ episodes.length }})</h3>
          <ul>
            <li v-for="ep in episodes" :key="ep.id">
              <span class="ep-code">{{ ep.code }}</span>
              <span class="ep-name">{{ ep.name }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wrap { color: #fff; }
.top {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 16px;
}
.back {
  color: #00ffe1; text-decoration: none; font-weight: 600;
}
.loading, .error { padding: 12px; }

.card {
  display: grid; grid-template-columns: 260px 1fr; gap: 24px;
  padding: 20px; border-radius: 16px;
  background: rgba(255,255,255,0.08); backdrop-filter: blur(6px);
  border: 1px solid rgba(255,255,255,0.1);
}
.avatar {
  width: 100%; border-radius: 12px; display: block;
}
.info h1 { margin: 0 0 10px; }

.chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 16px; }
.chip {
  padding: 6px 10px; border-radius: 999px; font-size: 0.85rem;
  background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.15);
}
.chip.alive   { background: rgba(0,255,128,0.2); border-color: rgba(0,255,128,0.35); }
.chip.dead    { background: rgba(255,0,85,0.2);  border-color: rgba(255,0,85,0.35); }
.chip.unknown { background: rgba(0,200,255,0.2); border-color: rgba(0,200,255,0.35); }

.meta p { margin: 6px 0; }

.episodes h3 { margin: 16px 0 8px; }
.episodes ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; }
.episodes li {
  display: grid; grid-template-columns: 110px 1fr; gap: 10px;
  padding: 8px 10px; border-radius: 8px;
  background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
}
.ep-code { font-weight: 700; opacity: 0.9; }
.ep-name { opacity: 0.95; }

.fav-btn {
  padding: 8px 12px; border-radius: 10px; border: none; cursor: pointer;
  font-weight: 700; background: #00ffe1; color: #002b2b; transition: .2s;
}
.fav-btn.ativo { background: #ff0055; color: #fff; }
.fav-btn:hover { transform: translateY(-1px); }
@media (max-width: 780px) {
  .card { grid-template-columns: 1fr; }
}
</style>
