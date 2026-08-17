import { defineStore } from 'pinia'
import { ref } from 'vue'
import { isAxiosError } from 'axios'
import { postsApi } from '@/api/posts'
import type { Post, PostPayload } from '@/types/posts'

function extractErrorMessage(e: unknown, fallback: string): string {
  if (isAxiosError(e) && e.response?.data) {
    const data = e.response.data as Record<string, string[]>
    const messages = Object.entries(data).map(([field, msgs]) => `${field} ${msgs.join(', ')}`)
    if (messages.length) return messages.join('; ')
  }
  return fallback
}

export const usePostsStore = defineStore('posts', () => {
  const posts = ref<Post[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchPosts() {
    loading.value = true
    error.value = null
    try {
      const { data } = await postsApi.getAll()
      posts.value = data
    } catch (e) {
      error.value = 'Failed to load posts'
    } finally {
      loading.value = false
    }
  }

  async function createPost(payload: PostPayload) {
    error.value = null
    try {
      const { data } = await postsApi.create(payload)
      posts.value.push(data)
    } catch (e) {
      error.value = extractErrorMessage(e, 'Failed to create post')
      throw e
    }
  }

  async function updatePost(id: number, payload: PostPayload) {
    error.value = null
    try {
      const { data } = await postsApi.update(id, payload)
      const index = posts.value.findIndex((p) => p.id === id)
      if (index !== -1) posts.value[index] = data
    } catch (e) {
      error.value = extractErrorMessage(e, 'Failed to update post')
      throw e
    }
  }

  async function deletePost(id: number) {
    error.value = null
    try {
      await postsApi.delete(id)
      posts.value = posts.value.filter((p) => p.id !== id)
    } catch (e) {
      error.value = extractErrorMessage(e, 'Failed to delete post')
      throw e
    }
  }

  return { posts, loading, error, fetchPosts, createPost, updatePost, deletePost }
})