import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/views/Home-page.vue'
import CharactersList from '@/views/CharactersList.vue'
import FavoritesPage from '@/views/FavoritesPage.vue'
import CharacterDetail from '@/views/CharacterDetail.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {path:'/',name: 'home', component: HomePage},
    {path:'/personagens',name: 'characters', component: CharactersList},
    {path:'/favoritos',name: 'favorites', component: FavoritesPage},
    {path:'/personagem/:id',name: 'characters-detail', component: CharacterDetail},

  ],
})

export default router
