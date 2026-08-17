import apiClient from './client'
import type { Post, PostPayload } from '@/types/posts'

export const postsApi = {
  getAll: () => apiClient.get<Post[]>('/posts'),
  getById: (id: number) => apiClient.get<Post>(`/posts/${id}`),
  create: (payload: PostPayload) =>
    apiClient.post<Post>('/posts', { post: payload }),
  update: (id: number, payload: PostPayload) =>
    apiClient.patch<Post>(`/posts/${id}`, { post: payload }),
  delete: (id: number) => apiClient.delete(`/posts/${id}`),
}