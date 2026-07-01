import { reactive } from 'vue'
import { loadFromLocalStorage, saveToLocalStorage } from '../utils/api'

const DREAMS_KEY = 'dream_gallery'

const state = reactive({
  dreams: loadFromLocalStorage(DREAMS_KEY, []),
  currentDream: null,
  isGenerating: false,
  showTransition: false,
  transitionText: '重塑梦境中...'
})

function saveDreams() {
  saveToLocalStorage(DREAMS_KEY, state.dreams)
}

export function useDreamStore() {
  function addDream(dream) {
    const newDream = {
      type: 'image',
      messages: [],
      duration: null,
      videoUrl: null,
      coverUrl: null,
      ...dream,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    }
    state.dreams.unshift(newDream)
    saveDreams()
    return newDream
  }

  function getDreamById(id) {
    return state.dreams.find(d => d.id === id)
  }

  function updateDream(id, updates) {
    const index = state.dreams.findIndex(d => d.id === id)
    if (index !== -1) {
      state.dreams[index] = { ...state.dreams[index], ...updates }
      saveDreams()
      if (state.currentDream && state.currentDream.id === id) {
        state.currentDream = state.dreams[index]
      }
    }
  }

  function deleteDream(id) {
    const index = state.dreams.findIndex(d => d.id === id)
    if (index !== -1) {
      state.dreams.splice(index, 1)
      saveDreams()
      if (state.currentDream && state.currentDream.id === id) {
        state.currentDream = null
      }
    }
  }

  function addMessageToDream(dreamId, message) {
    const index = state.dreams.findIndex(d => d.id === dreamId)
    if (index !== -1) {
      const newMessage = {
        id: Date.now().toString(),
        ...message,
        timestamp: new Date().toISOString()
      }
      state.dreams[index].messages = [...(state.dreams[index].messages || []), newMessage]
      saveDreams()
      if (state.currentDream && state.currentDream.id === dreamId) {
        state.currentDream = state.dreams[index]
      }
      return newMessage
    }
    return null
  }

  function setCurrentDream(dream) {
    state.currentDream = dream
  }

  function setIsGenerating(value) {
    state.isGenerating = value
  }

  function setShowTransition(value, text = '重塑梦境中...') {
    state.showTransition = value
    state.transitionText = text
  }

  return {
    state,
    addDream,
    getDreamById,
    updateDream,
    deleteDream,
    addMessageToDream,
    setCurrentDream,
    setIsGenerating,
    setShowTransition
  }
}