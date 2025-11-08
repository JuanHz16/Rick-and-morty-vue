import { defineStore } from 'pinia'

const STORAGE_KEY = 'favorites';

export const useFavoritesStore = defineStore('favorites', {
  state: () => ({
    // carrega do localStorage ou começa com []
    ids: JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'),
  }),
  getters: {
    isFavorite: (state) => (id) => state.ids.includes(id),
    count: (state) => state.ids.length,
  },
  actions: {
    toggle(id) {
      if (this.ids.includes(id)) {
        this.ids = this.ids.filter(x => x !== id)
      } else {
        this.ids.push(id)
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.ids))
    },
    clear() {
      this.ids = []
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.ids))
    }
  }
})
