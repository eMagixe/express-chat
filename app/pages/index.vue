<script setup lang="ts">
type Message = {
  role: string
  content: string
  tool_name?: string
}

const messages = ref<Message[]>([])

const loading = ref(false)

onMounted(async () => {
	const { data, pending } = await useFetch('/api/chat', {
		method: 'POST',
		body: {
			messages: messages.value
		}
	})

	if (pending) {
		if (data.value) {
			loading.value = true
			messages.value.push(data.value?.message)
		}
	}
})

const input = ref('')
const bot_writing = ref(false)

async function sendMessage(messages: Message[]) {
  bot_writing.value = true
  await $fetch('/api/chat', {
    method: 'POST',
    body: {
      messages
    }
  }).then((data: any) => {
    bot_writing.value = false
    messages.push(data.message)
  })
}

async function onSubmit() {
	messages.value.push({
		role: 'user',
		content: input.value
	})

	input.value = ''
  await sendMessage(messages.value)
}
</script>

<template>
	<UContainer class="py-10 h-screen">
		<template v-if="!loading">
			<div class="flex flex-col justify-center items-center gap-10">
				<p>Вам ответит первый освободившийся диспетчер. Вы 1 в очереди.</p>
				<UProgress />
			</div>
		</template>
		<UChatMessages class="h-full" :key="useId()" v-else>
			<template #default>
        <div class="h-full overflow-y-auto p-10">
          <template v-for="(message, index) in messages">
            <UChatMessage
                :side="message.role === 'user' ? 'right' : 'left'"
                :icon="message.role === 'user' ? 'i-lucide-user' : 'i-lucide-bot'"
                variant="subtle"
                :id="useId()"
                :parts="messages"
                v-bind="message"
            />
          </template>
        </div>
				<UChatShimmer v-if="bot_writing" text="Печатает..." class="text-sm font-mono my-3" />
			</template>

			<template #footer>
				<UChatPrompt
					v-model="input"
					placeholder="Введите ваше сообщение..."
					:autofocus="true"
					class="w-full mt-10"
					@submit="onSubmit"
				>
					<template #footer>
						<UChatPromptSubmit size="sm" />
					</template>
				</UChatPrompt>
				<div class="flex justify-center items-center mt-5">
					<p class="text-[12px] pb-5">
						ИИ - диспетчер может делать ошибки, при их обнаружении с вами свяжется дежурный диспетчер для
						уточнения данных.
					</p>
				</div>
			</template>
		</UChatMessages>
	</UContainer>
</template>
