<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useFavoritesStore } from '@/stores/favoritesStores'
import CharacterCard from "@/components/CharacterCard.vue";

const store = useFavoritesStore()

const personagens = ref([]) // array de personagens completos
const loading = ref(false)
const error = ref('')

// IDs atuais dos favoritos (sempre sincronizados com o store)
const ids = computed(() => store.ids)

// 🔧 util para dividir em blocos (caso tenha muitos favoritos)
function chunk(arr, size = 20) {
  const out = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

async function carregarFavoritos() {
  error.value = ''
  personagens.value = []

  if (!ids.value.length) {
    // nada pra carregar
    return
  }

  loading.value = true
  try {
    // A API do Rick & Morty aceita /character/[1,2,3]
    // Se tiver muitos IDs, buscamos em blocos para evitar URLs enormes
    const grupos = chunk(ids.value, 30)

    const requisicoes = grupos.map(async (grupo) => {
      const res = await fetch(`https://rickandmortyapi.com/api/character/${grupo.join(',')}`)
      if (!res.ok) throw new Error('Falha ao carregar favoritos.')
      const data = await res.json()
      // Se pedir 1 id, a API retorna OBJETO; se vários, retorna ARRAY
      return Array.isArray(data) ? data : [data]
    })

    const resultados = await Promise.all(requisicoes)
    personagens.value = resultados.flat()
  } catch (e) {
    error.value = e.message || 'Erro inesperado.'
  } finally {
    loading.value = false
  }
}

// carrega na entrada da página
onMounted(carregarFavoritos)

// recarrega quando a lista de favoritos mudar
watch(ids, carregarFavoritos)
</script>

<template>

  <section>
    <h1 style="color: #fff">Favoritos</h1>

    <p v-if="!ids.length && !loading" class="empty">
      Você ainda não favoritou ninguém.
      <RouterLink to="/personagens" class="link">Explorar personagens →</RouterLink>
    </p>

    <p v-if="loading">Carregando seus favoritos...</p>
    <p v-if="error" class="error">{{ error }}</p>

    <div v-if="personagens.length" class="grid">
      <CharacterCard v-for="p in personagens" :key="p.id" :personagem="p" />
    </div>
  </section>
</template>

<style scoped>
.empty {
  color: #e5e5e5;
  margin-top: 8px;
}

.link {
  color: #00ffe1;
  text-decoration: none;
  margin-left: 6px;
}

.error {
  color: #ff9aa2;
}

.grid {
  margin-top: 20px;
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
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.card img {
  width: 100%;
  border-radius: 10px;
}

.fav-btn {
  margin-top: 10px;
  width: 100%;
  padding: 8px;
  border: none;
  outline: none;
  cursor: pointer;
  border-radius: 8px;
  font-weight: bold;
  background: #00ffe1;
  color: #000;
  transition: 0.2s;
}

.fav-btn.ativo {
  background: #ff0055;
  color: #fff;
}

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
