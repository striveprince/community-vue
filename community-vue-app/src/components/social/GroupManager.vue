<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  NCard, NButton, NModal, NForm, NFormItem, NInput,
  NSelect, NAvatar, NText, NTag, NSpace, NSpin, NEmpty,
  NList, NListItem, NThing, NIcon
} from 'naive-ui'
import { TeamOutlined, PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined } from '@vicons/antd'
import { useSocialStore } from '@/stores/socialStore'
import type { Group as GroupType } from '@/types'

interface Group {
  id: string
  name: string
  description: string
  avatar: string
  ownerId: string
  memberCount: number
  maxMembers: number
  createdAt: string
  isPublic: boolean
  tags: string[]
}

const socialStore = useSocialStore()
const groups = ref<Group[]>([])
const isLoading = ref(false)
const showCreateModal = ref(false)
const showEditModal = ref(false)
const selectedGroup = ref<Group | null>(null)

const groupForm = ref({
  name: '',
  description: '',
  avatar: '',
  isPublic: 'true',
  maxMembers: '100',
  tags: [] as string[]
})

// 加载群组列表
const loadGroups = async () => {
  isLoading.value = true
  try {
    // 模拟数据 - 实际应该调用API
    groups.value = [
      {
        id: '1',
        name: '技术交流群',
        description: '分享技术经验和学习资源',
        avatar: '',
        ownerId: 'current-user',
        memberCount: 45,
        maxMembers: 200,
        createdAt: '2024-01-15',
        isPublic: true,
        tags: ['技术', '编程', '学习']
      },
      {
        id: '2',
        name: '户外活动爱好者',
        description: '组织各种户外活动和探险',
        avatar: '',
        ownerId: 'user2',
        memberCount: 78,
        maxMembers: 100,
        createdAt: '2024-02-20',
        isPublic: true,
        tags: ['户外', '运动', '探险']
      }
    ]
  } catch (error) {
    console.error('加载群组失败:', error)
  } finally {
    isLoading.value = false
  }
}

// 创建群组
const createGroup = async () => {
  try {
    // 这里应该调用API创建群组
    const newGroup: Group = {
      id: Date.now().toString(),
      name: groupForm.value.name,
      description: groupForm.value.description,
      avatar: groupForm.value.avatar,
      ownerId: 'current-user',
      memberCount: 1,
      maxMembers: parseInt(groupForm.value.maxMembers),
      createdAt: new Date().toISOString(),
      isPublic: groupForm.value.isPublic === 'true',
      tags: groupForm.value.tags
    }
    
    groups.value.push(newGroup)
    showCreateModal.value = false
    resetForm()
  } catch (error) {
    console.error('创建群组失败:', error)
  }
}

// 编辑群组
const editGroup = async () => {
  if (!selectedGroup.value) return
  
  try {
    // 这里应该调用API更新群组
    const group = groups.value.find(g => g.id === selectedGroup.value?.id)
    if (group) {
      group.name = groupForm.value.name
      group.description = groupForm.value.description
      group.avatar = groupForm.value.avatar
      group.maxMembers = parseInt(groupForm.value.maxMembers)
      group.isPublic = groupForm.value.isPublic === 'true'
      group.tags = groupForm.value.tags
    }
    
    showEditModal.value = false
    resetForm()
  } catch (error) {
    console.error('编辑群组失败:', error)
  }
}

// 删除群组
const deleteGroup = async (groupId: string) => {
  try {
    // 这里应该调用API删除群组
    groups.value = groups.value.filter(g => g.id !== groupId)
  } catch (error) {
    console.error('删除群组失败:', error)
  }
}

// 打开编辑模态框
const openEditModal = (group: Group) => {
  selectedGroup.value = group
  groupForm.value = {
    name: group.name,
    description: group.description,
    avatar: group.avatar,
    isPublic: group.isPublic.toString(),
    maxMembers: group.maxMembers.toString(),
    tags: [...group.tags]
  }
  showEditModal.value = true
}

// 重置表单
const resetForm = () => {
  groupForm.value = {
    name: '',
    description: '',
    avatar: '',
    isPublic: 'true',
    maxMembers: '100',
    tags: []
  }
  selectedGroup.value = null
}

// 加入群组
const joinGroup = async (groupId: string) => {
  try {
    // 这里应该调用API加入群组
    console.log('加入群组:', groupId)
  } catch (error) {
    console.error('加入群组失败:', error)
  }
}

// 离开群组
const leaveGroup = async (groupId: string) => {
  try {
    // 这里应该调用API离开群组
    console.log('离开群组:', groupId)
  } catch (error) {
    console.error('离开群组失败:', error)
  }
}

onMounted(() => {
  loadGroups()
})
</script>

<template>
  <div class="group-manager">
    <!-- 头部操作区 -->
    <div class="mb-6 flex justify-between items-center">
      <h2 class="text-2xl font-bold text-gray-900">群组管理</h2>
      <NButton
        type="primary"
        @click="showCreateModal = true"
      >
        <template #icon>
          <NIcon :component="PlusOutlined" />
        </template>
        创建群组
      </NButton>
    </div>

    <!-- 群组列表 -->
    <NSpin v-if="isLoading" size="large" class="w-full py-8" />
    
    <NEmpty
      v-else-if="groups.length === 0"
      description="暂无群组"
      class="py-20"
    />
    
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <NCard
        v-for="group in groups"
        :key="group.id"
        :title="group.name"
        hoverable
        class="group-card"
      >
        <template #cover>
          <div class="h-32 bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
            <NIcon
              v-if="!group.avatar"
              :component="TeamOutlined"
              size="48"
              class="text-white"
            />
            <NAvatar
              v-else
              :src="group.avatar"
              :size="64"
              round
            />
          </div>
        </template>

        <div class="space-y-3">
          <NText class="text-gray-600 line-clamp-2">
            {{ group.description }}
          </NText>
          
          <div class="flex items-center justify-between text-sm text-gray-500">
            <span>成员: {{ group.memberCount }}/{{ group.maxMembers }}</span>
            <span>{{ new Date(group.createdAt).toLocaleDateString() }}</span>
          </div>

          <NSpace>
            <NTag
              v-for="tag in group.tags"
              :key="tag"
              size="small"
              type="info"
            >
              {{ tag }}
            </NTag>
            <NTag
              size="small"
              :type="group.isPublic ? 'success' : 'warning'"
            >
              {{ group.isPublic ? '公开' : '私密' }}
            </NTag>
          </NSpace>
        </div>

        <template #action>
          <NSpace class="w-full justify-between">
            <NButton
              v-if="group.ownerId === 'current-user'"
              size="small"
              @click="openEditModal(group)"
            >
              <template #icon>
                <NIcon :component="EditOutlined" />
              </template>
              编辑
            </NButton>
            
            <NButton
              v-else-if="groups.some(g => g.id === group.id)"
              size="small"
              type="warning"
              @click="leaveGroup(group.id)"
            >
              退出
            </NButton>
            
            <NButton
              v-else
              size="small"
              type="primary"
              @click="joinGroup(group.id)"
            >
              加入
            </NButton>

            <NButton
              v-if="group.ownerId === 'current-user'"
              size="small"
              type="error"
              @click="deleteGroup(group.id)"
            >
              <template #icon>
                <NIcon :component="DeleteOutlined" />
              </template>
              删除
            </NButton>
          </NSpace>
        </template>
      </NCard>
    </div>

    <!-- 创建群组模态框 -->
    <NModal v-model:show="showCreateModal" preset="dialog" title="创建群组">
      <NForm :model="groupForm" label-placement="top">
        <NFormItem label="群组名称" required>
          <NInput v-model:value="groupForm.name" placeholder="请输入群组名称" />
        </NFormItem>
        
        <NFormItem label="群组描述">
          <NInput
            v-model:value="groupForm.description"
            type="textarea"
            placeholder="请输入群组描述"
            :autosize="{ minRows: 3, maxRows: 6 }"
          />
        </NFormItem>
        
        <NFormItem label="最大成员数">
          <NInput
            v-model:value="groupForm.maxMembers"
            type="text"
            :min="1"
            :max="1000"
          />
        </NFormItem>
        
        <NFormItem label="群组类型">
          <NSelect
            v-model:value="groupForm.isPublic"
            :options="[
              { label: '公开群组', value: 'true', type: 'option' },
              { label: '私密群组', value: 'false', type: 'option' }
            ]"
          />
        </NFormItem>
        
        <NFormItem label="标签">
          <NSelect
            v-model:value="groupForm.tags"
            multiple
            filterable
            tag
            placeholder="输入标签并按回车添加"
            :options="[]"
          />
        </NFormItem>
      </NForm>
      
      <template #action>
        <NSpace>
          <NButton @click="showCreateModal = false">取消</NButton>
          <NButton
            type="primary"
            @click="createGroup"
            :disabled="!groupForm.name"
          >
            创建
          </NButton>
        </NSpace>
      </template>
    </NModal>

    <!-- 编辑群组模态框 -->
    <NModal v-model:show="showEditModal" preset="dialog" :title="`编辑群组 - ${selectedGroup?.name}`">
      <NForm :model="groupForm" label-placement="top">
        <NFormItem label="群组名称" required>
          <NInput v-model:value="groupForm.name" placeholder="请输入群组名称" />
        </NFormItem>
        
        <NFormItem label="群组描述">
          <NInput
            v-model:value="groupForm.description"
            type="textarea"
            placeholder="请输入群组描述"
            :autosize="{ minRows: 3, maxRows: 6 }"
          />
        </NFormItem>
        
        <NFormItem label="最大成员数">
          <NInput
            v-model:value="groupForm.maxMembers"
            type="text"
            :min="1"
            :max="1000"
          />
        </NFormItem>
        
        <NFormItem label="群组类型">
          <NSelect
            v-model:value="groupForm.isPublic"
            :options="[
              { label: '公开群组', value: 'true', type: 'option' },
              { label: '私密群组', value: 'false', type: 'option' }
            ]"
          />
        </NFormItem>
        
        <NFormItem label="标签">
          <NSelect
            v-model:value="groupForm.tags"
            multiple
            filterable
            tag
            placeholder="输入标签并按回车添加"
            :options="[]"
          />
        </NFormItem>
      </NForm>
      
      <template #action>
        <NSpace>
          <NButton @click="showEditModal = false">取消</NButton>
          <NButton
            type="primary"
            @click="editGroup"
            :disabled="!groupForm.name"
          >
            保存
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.group-card {
  transition: all 0.2s ease;
}

.group-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>