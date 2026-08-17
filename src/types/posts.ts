export interface Post {
  id: number
  title: string
  body: string
  created_at: string
  updated_at: string
}

export interface PostPayload {
  title: string
  body: string
}