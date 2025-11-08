<script setup>
import { ref, watch, onMounted } from "vue";
import { useFavoritesStore } from "@/stores/favoritesStores";
import CharacterCard from "@/components/CharacterCard.vue";

const store = useFavoritesStore();

const personagens = ref([]);
const loading = ref(false);
const error = ref("");

// ---- Filtros / estado de página ----
const page = ref(1);
const totalPages = ref(1);

const filterName = ref("");
const filterStatus = ref("");  // "", "alive", "dead", "unknown"
const filterSpecies = ref("");

// debounce para o campo "name"
let nameTimer = null;

// monta URL com base em filtros/página
function buildUrl() {
  const u = new URL("https://rickandmortyapi.com/api/character");
  u.searchParams.set("page", page.value);

  if (filterName.value.trim())  u.searchParams.set("name", filterName.value.trim());
  if (filterStatus.value)       u.searchParams.set("status", filterStatus.value);
  if (filterSpecies.value.trim()) u.searchParams.set("species", filterSpecies.value.trim());

  return u.toString();
}

async function carregar() {
  loading.value = true;
  error.value = "";
  try {
    const res = await fetch(buildUrl());
    if (!res.ok) {
      // quando não encontra nada, a API devolve 404
      if (res.status === 404) {
        personagens.value = [];
        totalPages.value = 1;
        return;
      }
      throw new Error("Falha ao carregar personagens.");
    }
    const data = await res.json();
    personagens.value = data.results;
    totalPages.value = data.info?.pages ?? 1;
  } catch (e) {
    error.value = e.message || "Erro inesperado.";
  } finally {
    loading.value = false;
  }
}

function nextPage() {
  if (page.value < totalPages.value) {
    page.value++;
  }
}
function prevPage() {
  if (page.value > 1) {
    page.value--;
  }
}

// Sempre que a página mudar, recarrega
watch(page, carregar);

// Quando filtros mudarem, volta pra pág 1 e recarrega
function onFilterChange() {
  page.value = 1;
  carregar();
}

// Debounce específico do nome para não chamar a API a cada tecla
function onNameInput() {
  clearTimeout(nameTimer);
  nameTimer = setTimeout(() => {
    onFilterChange();
  }, 400);
}

onMounted(carregar);
</script>

<template>
  <section>
    <h1 style="color:#fff">Personagens</h1>

    <!-- FILTROS -->
    <div class="filters">
      <input class="input" type="text" placeholder="Buscar por nome..." v-model="filterName" @input="onNameInput" />

      <select class="select" v-model="filterStatus" @change="onFilterChange">
        <option value="">Status (todos)</option>
        <option value="alive">Alive</option>
        <option value="dead">Dead</option>
        <option value="unknown">Unknown</option>
      </select>

      <input class="input" type="text" placeholder="Espécie (ex.: Human)" v-model="filterSpecies"
        @keyup.enter="onFilterChange" @blur="onFilterChange" />
    </div>

    <!-- FEEDBACK -->
    <p v-if="loading">Carregando...</p>
    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="!loading && !error && personagens.length === 0" class="empty">Nenhum resultado encontrado.</p>

    <!-- GRID -->
    <div v-if="!loading && personagens.length" class="grid">
      <CharacterCard v-for="p in personagens" :key="p.id" :personagem="p" />
    </div>

    <!-- PAGINAÇÃO -->
    <div v-if="!loading && personagens.length" class="pagination">
      <button class="pg-btn" :disabled="page === 1" @click="prevPage">← Anterior</button>
      <span class="pg-label">Página {{ page }} de {{ totalPages }}</span>
      <button class="pg-btn" :disabled="page === totalPages" @click="nextPage">Próxima →</button>
    </div>
  </section>
</template>

<style scoped>
.filters {
  margin: 12px 0 16px;
  display: flex; gap: 10px; flex-wrap: wrap;
}
.input, .select {
  padding: 10px 12px; border-radius: 8px; border: none; outline: none;
  background: rgba(255,255,255,0.12); color: #119b0c;
  border: 1px solid rgba(255,255,255,0.15);
  min-width: 220px;
}
.input::placeholder { color:#119b0c }
.select { min-width: 180px; }

.error { color: #ff9aa2; }
.empty { color: #e5e5e5; }

.grid {
  margin-top: 8px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}
.card {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(6px);
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  color: #fff;
  border: 1px solid rgba(255,255,255,0.1);
}
.card img { width: 100%; border-radius: 10px; }

.fav-btn {
  margin-top: 10px; width: 100%; padding: 8px;
  border: none; outline: none; cursor: pointer;
  border-radius: 8px; font-weight: bold;
  background: #00ffe1; color: #000; transition: 0.2s;
}
.fav-btn.ativo { background: #ff0055; color: #fff; }

.det-btn {
  display: block; margin-top: 10px; background: #0078ff;
  padding: 8px; border-radius: 8px; color: #fff; text-decoration: none;
}

.pagination {
  display: flex; align-items: center; justify-content: center;
  gap: 16px; margin: 18px 0;
}
.pg-btn {
  padding: 8px 12px; border-radius: 8px; border: none; cursor: pointer;
  background: rgba(255,255,255,0.15); color: #fff;
}
.pg-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.pg-label { color: #fff; }
</style>
