<template>
    <div class="user-list">
        <h1>User Management Dashboard</h1>

        <div class="filters">
            <input v-model="searchQuery" type="text" placeholder="Search by name or email..." class="search-input" />
            <select v-model="statusFilter" class="status-select">
                <option value="all">All Users</option>
                <option value="active">Active Users</option>
                <option value="inactive">Inactive Users</option>
            </select>
        </div>

        <div v-if="loading" class="loading">
            Loading...
        </div>

        <div v-else-if="error" class="error">
            Error: {{ error }}
        </div>

        <div v-else-if="filteredUsers.length > 0" class="table-container">
            <table class="users-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="user in filteredUsers" :key="user.id">
                        <td>{{ user.name }}</td>
                        <td>{{ user.email }}</td>
                        <td>
                            <span class="status-badge" :class="{
                                'status-active': user.status === 'active',
                                'status-inactive': user.status === 'inactive'
                            }">
                                {{ user.status }}
                            </span>
                        </td>
                        <td>
                            <button @click="handleDeleteUser(user.id)" class="delete-btn" :disabled="loading">
                                Delete
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div v-else class="no-results">
            No users found matching your criteria.
        </div>

        <div v-if="toastMessage" class="toast" :class="{ 'toast-success': toastType === 'success' }">
            {{ toastMessage }}
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUsers } from '@/composables/useUsers'
import { useToast } from '@/composables/useToast'

const { users, loading, error, fetchUsers, deleteUser } = useUsers()
const { message: toastMessage, type: toastType, show: showToast } = useToast()

const searchQuery = ref('')
const statusFilter = ref<'all' | 'active' | 'inactive'>('all')

const filteredUsers = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const status = statusFilter.value
    
    return users.value.filter(user => {
        if (status !== 'all' && user.status !== status) return false
        
        if (query && !(
            user.name.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query)
        )) return false
        
        return true
    })
})

const handleDeleteUser = async (userId: number) => {
    const user = users.value.find(u => u.id === userId)
    if (!user || !confirm(`Are you sure you want to delete ${user.name}?`)) return

    const success = await deleteUser(userId)
    showToast(
        success ? 'User deleted successfully!' : 'Failed to delete user. Please try again.',
        success ? 'success' : 'error'
    )
}

onMounted(fetchUsers)
</script>

<style scoped>
.user-list {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

h1 {
    text-align: center;
    color: #333;
    margin-bottom: 30px;
}

.filters {
    display: flex;
    gap: 15px;
    margin-bottom: 20px;
    flex-wrap: wrap;
}

.search-input,
.status-select {
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
}

.search-input {
    flex: 1;
    min-width: 200px;
}

.status-select {
    min-width: 150px;
}

.loading,
.error,
.no-results {
    text-align: center;
    padding: 40px;
    font-size: 16px;
}

.loading {
    color: #666;
}

.error {
    color: #e74c3c;
    background-color: #fdf2f2;
    border: 1px solid #fecaca;
    border-radius: 4px;
}

.no-results {
    color: #666;
    font-style: italic;
}

.table-container {
    overflow-x: auto;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    border-radius: 8px;
}

.users-table {
    width: 100%;
    border-collapse: collapse;
    background: white;
}

.users-table th,
.users-table td {
    padding: 12px 15px;
    text-align: left;
    border-bottom: 1px solid #eee;
}

.users-table th {
    background-color: #f8f9fa;
    font-weight: 600;
    color: #333;
    text-transform: uppercase;
    font-size: 12px;
    letter-spacing: 0.5px;
}

.users-table tbody tr:hover {
    background-color: #f8f9fa;
}

.users-table tbody tr:last-child td {
    border-bottom: none;
}

.status-badge {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.status-active {
    background-color: #d4edda;
    color: #155724;
}

.status-inactive {
    background-color: #f8d7da;
    color: #721c24;
}

.delete-btn {
    background-color: #e74c3c;
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 500;
    transition: background-color 0.2s;
}

.delete-btn:hover:not(:disabled) {
    background-color: #c0392b;
}

.delete-btn:disabled {
    background-color: #bdc3c7;
    cursor: not-allowed;
}

.toast {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 24px;
    border-radius: 4px;
    color: white;
    font-weight: 500;
    z-index: 1000;
    animation: slideIn 0.3s ease-out;
}

.toast-success {
    background-color: #27ae60;
}

.toast:not(.toast-success) {
    background-color: #e74c3c;
}

@keyframes slideIn {
    from {
        transform: translateX(100%);
        opacity: 0;
    }

    to {
        transform: translateX(0);
        opacity: 1;
    }
}
</style>