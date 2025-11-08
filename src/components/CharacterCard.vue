<script setup>
import { inject } from "vue";
import { useFavoritesStore } from "@/stores/favoritesStores";

const props = defineProps({
  personagem: { type: Object, required: true },
});

const store = useFavoritesStore();

// pega a ref do Toast que o App.vue "provide"u
const toast = inject("toast");

function toggleFav() {
  const wasFav = store.isFavorite(props.personagem.id);
  store.toggle(props.personagem.id);

  // feedback visual
  toast?.value?.showToast(
    wasFav ? "Removido dos favoritos!" : "Adicionado aos favoritos!"
  );
}
</script>

<template>
  <div class="card">
    <img :src="personagem.image" :alt="personagem.name" />
    <h3>{{ personagem.name }}</h3>
    <p>Status: {{ personagem.status }}</p>

    <button
      class="fav-btn"
      :class="{ ativo: store.isFavorite(personagem.id) }"
      @click="toggleFav"
    >
      {{ store.isFavorite(personagem.id) ? "Remover Favorito" : "Favoritar" }}
    </button>

    <RouterLink :to="`/personagem/${personagem.id}`" class="det-btn">
      Ver Detalhes
    </RouterLink>
  </div>
</template>

<style scoped>
.card {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(6px);
  padding: 16px;
  border-radius: 16px;
  text-align: center;
  color: #fff;
  border: 1px solid rgba(255,255,255,0.12);
}
.card img { width: 100%; border-radius: 12px; display: block; }

.fav-btn {
  margin-top: 10px;
  width: 100%;
  padding: 8px;
  border: none;
  cursor: pointer;
  border-radius: 8px;
  font-weight: 700;
  background: #17a135;
  color: #002b2b;
}
.fav-btn.ativo { background: #ff0055; color: #fff; }

.det-btn {
  display: block;
  margin-top: 10px;
  background: #0078ff;
  padding: 8px;
  border-radius: 8px;
  color: #fff;
  text-decoration: none;
}
</style>
