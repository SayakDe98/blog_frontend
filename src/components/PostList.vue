<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { usePostsStore } from '@/stores/posts'
import type { Post } from '@/types/posts'

const store = usePostsStore()
const title = ref('')
const body = ref('')
const creating = ref(false)

const editingId = ref<number | null>(null)
const editTitle = ref('')
const editBody = ref('')
const savingId = ref<number | null>(null)

const deleteConfirmId = ref<number | null>(null)
const deletingId = ref<number | null>(null)

const successMessage = ref<string | null>(null)
let successTimer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  store.fetchPosts()
})

function flashSuccess(message: string) {
  successMessage.value = message
  clearTimeout(successTimer)
  successTimer = setTimeout(() => {
    successMessage.value = null
  }, 2500)
}

async function handleCreate() {
  creating.value = true
  try {
    await store.createPost({ title: title.value, body: body.value })
    title.value = ''
    body.value = ''
    flashSuccess('Post created')
  } catch {
    // error is already surfaced via store.error
  } finally {
    creating.value = false
  }
}

function startEdit(post: Post) {
  editingId.value = post.id
  editTitle.value = post.title
  editBody.value = post.body
}

function cancelEdit() {
  editingId.value = null
}

async function handleUpdate(id: number) {
  savingId.value = id
  try {
    await store.updatePost(id, { title: editTitle.value, body: editBody.value })
    editingId.value = null
    flashSuccess('Post updated')
  } catch {
    // keep the edit form open so the user can see the error and retry
  } finally {
    savingId.value = null
  }
}

function requestDelete(id: number) {
  deleteConfirmId.value = id
}

function cancelDelete() {
  deleteConfirmId.value = null
}

async function confirmDelete(id: number) {
  deletingId.value = id
  try {
    await store.deletePost(id)
    flashSuccess('Post deleted')
  } catch {
    // error surfaced via store.error
  } finally {
    deletingId.value = null
    deleteConfirmId.value = null
  }
}
</script>

<template>
  <div class="post-list">
    <div v-if="successMessage" class="banner banner-success" role="status">
      {{ successMessage }}
    </div>
    <div v-if="store.error" class="banner banner-error" role="alert">
      {{ store.error }}
    </div>

    <div v-if="store.loading" class="state-message">Loading posts…</div>
    <div v-else-if="store.posts.length === 0" class="state-message">
      No posts yet — create your first one below.
    </div>

    <ul v-else class="posts">
      <li v-for="post in store.posts" :key="post.id" class="post-card">
        <template v-if="editingId === post.id">
          <form class="edit-form" @submit.prevent="handleUpdate(post.id)">
            <div class="field">
              <label :for="`edit-title-${post.id}`">Title</label>
              <input
                :id="`edit-title-${post.id}`"
                v-model="editTitle"
                type="text"
                required
              />
            </div>
            <div class="field">
              <label :for="`edit-body-${post.id}`">Body</label>
              <textarea :id="`edit-body-${post.id}`" v-model="editBody" required></textarea>
            </div>
            <div class="actions">
              <button type="submit" class="btn btn-primary" :disabled="savingId === post.id">
                <svg viewBox="0 0 24 24" class="icon" aria-hidden="true">
                  <path
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M20 6 9 17l-5-5"
                  />
                </svg>
                {{ savingId === post.id ? 'Saving…' : 'Save' }}
              </button>
              <button type="button" class="btn btn-ghost" @click="cancelEdit">Cancel</button>
            </div>
          </form>
        </template>

        <template v-else>
          <div class="post-body">
            <h2 class="post-title">{{ post.title }}</h2>
            <p class="post-text">{{ post.body }}</p>
          </div>

          <div v-if="deleteConfirmId === post.id" class="confirm-delete">
            <span>Delete this post?</span>
            <div class="actions">
              <button
                type="button"
                class="btn btn-destructive"
                :disabled="deletingId === post.id"
                @click="confirmDelete(post.id)"
              >
                {{ deletingId === post.id ? 'Deleting…' : 'Yes, delete' }}
              </button>
              <button type="button" class="btn btn-ghost" @click="cancelDelete">Cancel</button>
            </div>
          </div>
          <div v-else class="actions">
            <button
              type="button"
              class="btn btn-icon"
              :aria-label="`Edit ${post.title}`"
              @click="startEdit(post)"
            >
              <svg viewBox="0 0 24 24" class="icon" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"
                />
              </svg>
              Edit
            </button>
            <button
              type="button"
              class="btn btn-icon btn-icon-destructive"
              :aria-label="`Delete ${post.title}`"
              @click="requestDelete(post.id)"
            >
              <svg viewBox="0 0 24 24" class="icon" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6h16Z"
                />
              </svg>
              Delete
            </button>
          </div>
        </template>
      </li>
    </ul>

    <form class="create-form" @submit.prevent="handleCreate">
      <h2 class="section-title">New post</h2>
      <div class="field">
        <label for="new-title">Title</label>
        <input id="new-title" v-model="title" type="text" placeholder="Give it a title" required />
      </div>
      <div class="field">
        <label for="new-body">Body</label>
        <textarea
          id="new-body"
          v-model="body"
          placeholder="Write something…"
          required
        ></textarea>
      </div>
      <button type="submit" class="btn btn-primary" :disabled="creating">
        {{ creating ? 'Publishing…' : 'Publish post' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.post-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.banner {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
  font-weight: 500;
}

.banner-success {
  background: color-mix(in srgb, var(--color-success) 15%, transparent);
  color: var(--color-success);
}

.banner-error {
  background: color-mix(in srgb, var(--color-destructive) 12%, transparent);
  color: var(--color-destructive);
}

.state-message {
  padding: var(--space-8) var(--space-4);
  text-align: center;
  color: var(--color-muted-foreground);
}

.posts {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.post-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-4) var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.post-title {
  margin: 0 0 var(--space-2);
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--color-card-foreground);
}

.post-text {
  margin: 0;
  color: var(--color-secondary);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.section-title {
  margin: 0 0 var(--space-2);
  font-size: 1.1rem;
  font-weight: 600;
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin-bottom: var(--space-4);
}

.field label {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--color-muted-foreground);
}

input[type='text'],
textarea {
  width: 100%;
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-background);
  color: var(--color-foreground);
  font-size: 1rem;
  min-height: 44px;
  transition: border-color 150ms ease;
}

textarea {
  min-height: 96px;
  resize: vertical;
}

input[type='text']:focus,
textarea:focus {
  border-color: var(--color-ring);
}

.actions {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.confirm-delete {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
  font-size: 0.9rem;
  color: var(--color-destructive);
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: 0 var(--space-4);
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  font-size: 0.9rem;
  font-weight: 500;
  transition:
    background-color 150ms ease,
    border-color 150ms ease,
    opacity 150ms ease;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--color-primary);
  color: var(--color-on-primary);
}

.btn-primary:hover:not(:disabled) {
  opacity: 0.9;
}

.btn-ghost {
  background: transparent;
  color: var(--color-secondary);
  border-color: var(--color-border);
}

.btn-ghost:hover:not(:disabled) {
  background: var(--color-muted);
}

.btn-destructive {
  background: var(--color-destructive);
  color: var(--color-on-destructive);
}

.btn-destructive:hover:not(:disabled) {
  opacity: 0.9;
}

.btn-icon {
  background: transparent;
  color: var(--color-secondary);
  border-color: var(--color-border);
  padding: 0 var(--space-3);
}

.btn-icon:hover:not(:disabled) {
  background: var(--color-muted);
}

.btn-icon-destructive:hover:not(:disabled) {
  background: color-mix(in srgb, var(--color-destructive) 12%, transparent);
  color: var(--color-destructive);
  border-color: var(--color-destructive);
}

.icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.create-form {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
}
</style>
