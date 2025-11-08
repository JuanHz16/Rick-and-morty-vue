<script setup>
import { ref, provide } from "vue";
import Toast from "@/components/Toast.vue";

const toast = ref(null);

provide("toast", toast);
</script>

<template>
  <header class="topbar">
    <nav class="nav">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/personagens">Personagens</RouterLink>
      <RouterLink to="/favoritos">Favoritos</RouterLink>
    </nav>
  </header>

  <main class="content">
    <RouterView />
  </main>

  <!-- Toast -->
  <Toast ref="toast" />
</template>

<style scoped>
.topbar {
  padding: 0.75rem 1rem;
  top: 0;
  height: 90px;
  width: 100%;
}

.nav {
  display: flex;
  margin: 20px;
  justify-content: center;
  align-items: center;
  gap: 1rem;
}
.nav a {
  color: #00ffe1;
  text-shadow: 0 0 8px #00ffe1;
  text-decoration: none;
  text-transform: uppercase;
}

.nav a:hover {
  text-shadow: 0 0 12px #00ffe1;
  transform: scale(1.05);
}

.content {
  padding: 1rem;
}
</style>
