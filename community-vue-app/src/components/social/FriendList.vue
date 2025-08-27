<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { 
  NList, NListItem, NThing, NAvatar, NText, NTag, 
  NButton, NSpace, NSpin, NEmpty, NModal, NForm, 
  NFormItem, NInput, NSelect 
} from 'naive-ui'
import { UserOutlined, MessageOutlined, DeleteOutlined, EditOutlined } from '@vicons/antd'
import { useSocialStore } from '@/stores/socialStore'
import type { Friend } from '@/types'

const socialStore = useSocialStore()
const isLoading = ref(false)
const showEditModal = ref(false)
const selectedFriend = ref<Friend | null>(null)
const editForm = ref({
  remark: '',
  tags: [] as string[]
})

const loadFriends = async () => {
  isLoading.value = true
  try {
    await socialStore.loadFriendsList()
  } catch (error) {
    console.error('加载好友列表失败:', error)
  } finally {
    isLoading.value = false
  }
}

const handleDeleteFriend = async (friendId: string) => {
  try {
    await socialStore.deleteFriend(friendId)
  } catch (error) {
    console.error('删除好友失败:', error)
  }
}

const openEditModal = (friend: Friend) => {
  selectedFriend.value = friend
  editForm.value = {
    remark: friend.remark || '',
    tags: friend.tags || []
  }
  showEditModal.value = true
}

const saveFriendInfo = async () => {
  if (!selectedFriend.value) return
  
  try {
    // 这里应该调用API更新好友信息
    const friend = socialStore.friendsList.find(f => f.userId === selectedFriend.value?.userId)
    if (friend) {
      friend.remark = editForm.value.remark
      friend.tags = editForm.value.tags
    }
    showEditModal.value = false
  } catch (error) {
    console.error('更新好友信息失败:', error)
  }
}

const handleMessage = (friendId: string) => {
  // 跳转到聊天页面
  console.log('开始聊天:', friendId)
}

onMounted(() => {
  loadFriends()
})
</script>

<template>
  <div class="friend-list">
    <!-- 加载状态 -->
    <NSpin v-if="isLoading" size="large" class="w-full py-8" />
    
    <!-- 好友列表 -->
    <NList v-else-if="socialStore.friendsList.length > 0">
      <NListItem v-for="friend in socialStore.friendsList" :key="friend.userId">
        <NThing
          :title="friend.remark || friend.nickname"
          :description="friend.nickname"
        >
          <template #avatar>
            <NAvatar
              :src="friend.avatar"
              :size="50"
              round
            >
              <template #fallback>
                <UserOutlined />
              </template>
            </NAvatar>
          </template>
          
          <template #footer>
            <NSpace>
              <NTag
                v-for="tag in friend.tags"
                :key="tag"
                size="small"
                type="info"
              >
                {{ tag }}
              </NTag>
              
              <NText class="text-gray-500 text-sm">
                成为好友: {{ new Date(friend.becomeFriendAt).toLocaleDateString() }}
              </NText>
            </NSpace>
          </template>
        </NThing>
        
        <template #suffix>
          <NSpace>
            <NButton
              size="small"
              type="primary"
              @click="handleMessage(friend.userId)"
            >
              <template #icon>
                <MessageOutlined />
              </template>
              聊天
            </NButton>
            
            <NButton
              size="small"
              @click="openEditModal(friend)"
            >
              <template #icon>
                <EditOutlined />
              </template>
              编辑
            </NButton>
            
            <NButton
              size="small"
              type="error"
              @click="handleDeleteFriend(friend.userId)"
            >
              <template #icon>
                <DeleteOutlined />
              </template>
              删除
            </NButton>
          </NSpace>
        </template>
      </NListItem>
    </NList>
    
    <!-- 空状态 -->
    <NEmpty v-else description="暂无好友" />
    
    <!-- 编辑好友信息模态框 -->
    <NModal v-model:show="showEditModal" preset="dialog" title="编辑好友信息">
      <NForm :model="editForm" label-placement="top">
        <NFormItem label="备注">
          <NInput v-model:value="editForm.remark" placeholder="请输入备注" />
        </NFormItem>
        
        <NFormItem label="标签">
          <NSelect
            v-model:value="editForm.tags"
            multiple
            filterable
            tag
            placeholder="请输入标签"
            :options="[]"
          />
        </NFormItem>
      </NForm>
      
      <template #action>
        <NSpace>
          <NButton @click="showEditModal = false">取消</NButton>
          <NButton type="primary" @click="saveFriendInfo">保存</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.friend-list {
  min-height: 400px;
}
</style>