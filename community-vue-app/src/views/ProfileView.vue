<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { 
  NLayout, NLayoutContent, NLayoutHeader, NLayoutSider,
  NMenu, NAvatar, NText, NButton, NSpace, NTabs, NTabPane,
  NList, NListItem, NThing, NTag, NIcon, NSpin, NEmpty,
  NModal, NForm, NFormItem, NInput, NUpload, NImage
} from 'naive-ui'
import { 
  UserOutlined, EditOutlined, CameraOutlined, 
  HeartOutlined, MessageOutlined, StarOutlined,
  SettingOutlined, LogoutOutlined, TeamOutlined
} from '@vicons/antd'
import { useAuthStore } from '@/stores/authStore'
import { useActivityStore } from '@/stores/activityStore'
import type { User, Activity } from '@/types'

const authStore = useAuthStore()
const activityStore = useActivityStore()

const currentUser = computed(() => authStore.userInfo)
const userActivities = ref<Activity[]>([])
const userFavorites = ref<Activity[]>([])
const activeTab = ref('activities')
const showEditModal = ref(false)
const editForm = ref({
  nickname: '',
  bio: '',
  avatar: ''
})

const menuOptions = [
  {
    label: '我的活动',
    key: 'activities',
    icon: () => h(UserOutlined),
    type: 'option'
  },
  {
    label: '我的收藏',
    key: 'favorites',
    icon: () => h(HeartOutlined),
    type: 'option'
  },
  {
    label: '我的关注',
    key: 'following',
    icon: () => h(TeamOutlined),
    type: 'option'
  },
  {
    label: '设置',
    key: 'settings',
    icon: () => h(SettingOutlined),
    type: 'option'
  }
]

const loadUserData = async () => {
  if (!currentUser.value?.id) return
  
  try {
    // 加载用户参与的活动
    const activities = await activityStore.getUserActivities(currentUser.value.id)
    userActivities.value = activities
    
    // 加载用户收藏的活动
    const favorites = await activityStore.getUserFavorites(currentUser.value.id)
    userFavorites.value = favorites
  } catch (error) {
    console.error('Failed to load user data:', error)
  }
}

const openEditModal = () => {
  if (currentUser.value) {
    editForm.value = {
      nickname: currentUser.value.nickname || '',
      bio: currentUser.value.bio || '',
      avatar: currentUser.value.avatar || ''
    }
  }
  showEditModal.value = true
}

const saveProfile = async () => {
  try {
    await authStore.updateProfile(editForm.value)
    showEditModal.value = false
  } catch (error) {
    console.error('Failed to update profile:', error)
  }
}

const handleLogout = () => {
  authStore.logout()
}

onMounted(() => {
  loadUserData()
})
</script>

<template>
  <NLayout class="min-h-screen">
    <NLayoutHeader class="bg-white shadow-sm px-6 py-4">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-gray-900">个人中心</h1>
        <NButton type="primary" @click="openEditModal">
          <template #icon>
            <NIcon :component="EditOutlined" />
          </template>
          编辑资料
        </NButton>
      </div>
    </NLayoutHeader>

    <NLayout has-sider class="mt-6">
      <NLayoutSider
        :width="240"
        :native-scrollbar="false"
        class="bg-white shadow-sm rounded-lg mx-4"
      >
        <div class="p-6 text-center">
          <NAvatar
            :src="currentUser?.avatar"
            :size="80"
            round
            class="mb-4"
          >
            <template #fallback>
              <NIcon :component="UserOutlined" size="32" />
            </template>
          </NAvatar>
          
          <h2 class="text-xl font-semibold text-gray-900 mb-2">
            {{ currentUser?.nickname || currentUser?.username }}
          </h2>
          
          <NText class="text-gray-600" v-if="currentUser?.bio">
            {{ currentUser.bio }}
          </NText>
          
          <div class="mt-4 flex justify-center space-x-4">
            <div class="text-center">
              <div class="text-2xl font-bold text-primary">0</div>
              <div class="text-sm text-gray-500">关注</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-primary">0</div>
              <div class="text-sm text-gray-500">粉丝</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-primary">{{ userActivities.length }}</div>
              <div class="text-sm text-gray-500">活动</div>
            </div>
          </div>
        </div>

        <NMenu
          :value="activeTab"
          :options="menuOptions"
          @update:value="activeTab = $event"
        />
        
        <div class="p-4">
          <NButton
            type="error"
            ghost
            block
            @click="handleLogout"
          >
            <template #icon>
              <NIcon :component="LogoutOutlined" />
            </template>
            退出登录
          </NButton>
        </div>
      </NLayoutSider>

      <NLayoutContent class="bg-white p-6 rounded-lg mr-4">
        <!-- 我的活动 -->
        <div v-if="activeTab === 'activities'">
          <h3 class="text-lg font-semibold mb-4">我参与的活动</h3>
          
          <NList v-if="userActivities.length > 0">
            <NListItem v-for="activity in userActivities" :key="activity.id">
              <NThing
                :title="activity.title"
                :description="activity.description"
              >
                <template #avatar>
                  <NImage
                    :src="activity.coverImage"
                    width="80"
                    height="60"
                    class="rounded"
                  />
                </template>
                
                <template #footer>
                  <NSpace>
                    <NTag type="info" size="small">
                      {{ activity.category }}
                    </NTag>
                    <NTag type="success" size="small">
                      {{ activity.status }}
                    </NTag>
                    <NText class="text-gray-500 text-sm">
                      {{ activity.startTime }}
                    </NText>
                  </NSpace>
                </template>
              </NThing>
            </NListItem>
          </NList>
          
          <NEmpty v-else description="暂无参与的活动" />
        </div>

        <!-- 我的收藏 -->
        <div v-if="activeTab === 'favorites'">
          <h3 class="text-lg font-semibold mb-4">我收藏的活动</h3>
          
          <NList v-if="userFavorites.length > 0">
            <NListItem v-for="activity in userFavorites" :key="activity.id">
              <NThing
                :title="activity.title"
                :description="activity.description"
              >
                <template #avatar>
                  <NImage
                    :src="activity.coverImage"
                    width="80"
                    height="60"
                    class="rounded"
                  />
                </template>
                
                <template #footer>
                  <NSpace>
                    <NTag type="info" size="small">
                      {{ activity.category }}
                    </NTag>
                    <NTag type="warning" size="small">
                      收藏
                    </NTag>
                    <NText class="text-gray-500 text-sm">
                      {{ activity.startTime }}
                    </NText>
                  </NSpace>
                </template>
              </NThing>
            </NListItem>
          </NList>
          
          <NEmpty v-else description="暂无收藏的活动" />
        </div>

        <!-- 我的关注 -->
        <div v-if="activeTab === 'following'">
          <h3 class="text-lg font-semibold mb-4">我的关注</h3>
          <NEmpty description="功能开发中" />
        </div>

        <!-- 设置 -->
        <div v-if="activeTab === 'settings'">
          <h3 class="text-lg font-semibold mb-4">账户设置</h3>
          <NEmpty description="功能开发中" />
        </div>
      </NLayoutContent>
    </NLayout>
  </NLayout>

  <!-- 编辑资料模态框 -->
  <NModal v-model:show="showEditModal" preset="dialog" title="编辑资料">
    <NForm :model="editForm" label-placement="top">
      <NFormItem label="昵称">
        <NInput v-model:value="editForm.nickname" placeholder="请输入昵称" />
      </NFormItem>
      
      <NFormItem label="个人简介">
        <NInput
          v-model:value="editForm.bio"
          type="textarea"
          placeholder="请输入个人简介"
          :autosize="{ minRows: 3, maxRows: 6 }"
        />
      </NFormItem>
      
      <NFormItem label="头像">
        <NUpload
          v-model:value="editForm.avatar"
          :max="1"
          accept="image/*"
        >
          <NButton>
            <template #icon>
              <NIcon :component="CameraOutlined" />
            </template>
            选择头像
          </NButton>
        </NUpload>
        
        <NImage
          v-if="editForm.avatar"
          :src="editForm.avatar"
          width="80"
          height="80"
          class="rounded mt-2"
        />
      </NFormItem>
    </NForm>
    
    <template #action>
      <NSpace>
        <NButton @click="showEditModal = false">取消</NButton>
        <NButton type="primary" @click="saveProfile">保存</NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped>
.min-h-screen {
  min-height: 100vh;
}
</style>