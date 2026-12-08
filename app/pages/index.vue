<script setup lang="ts">
const messages = ref<{ role: string; content: string }[]>([])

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

function onSubmit() {
	messages.value.push({
		role: 'user',
		content: input.value
	})

	input.value = ''
	bot_writing.value = true

	$fetch('/api/chat', {
		method: 'POST',
		body: {
			messages: messages.value
		}
	}).then((data: any) => {
		bot_writing.value = false
		messages.value.push(data.message)
	})
}
</script>

<template>
	<UContainer class="py-10">
		<template v-if="!loading">
			<div class="flex flex-col justify-center items-center gap-10">
				<p>Вам ответит первый освободившийся диспетчер. Вы 1 в очереди.</p>
				<UProgress />
			</div>
		</template>
		<UChatMessages
			:ui="{
				root: 'h-[calc(100vh-100px)]',
				viewport: 'overflow-y-scroll'
			}"
			v-else
		>
			<template #default>
				<UChatMessage
					:side="message.role === 'user' ? 'right' : 'left'"
					:icon="message.role === 'user' ? 'i-lucide-user' : 'i-lucide-bot'"
					variant="subtle"
					v-for="(message, index) in messages"
					:key="useId()"
					v-bind="message"
				/>
				<UChatShimmer v-if="bot_writing" text="Печатает..." class="text-sm font-mono my-3" />
			</template>

			<template #footer>
				<UChatPrompt
					v-model="input"
					placeholder="Введите ваше сообщение..."
					:autofocus="true"
					class="w-full"
					@submit="onSubmit"
				>
					<template #footer>
						<UChatPromptSubmit size="sm" />
					</template>
				</UChatPrompt>
				<div class="flex justify-center items-center mt-5">
					<p class="text-[12px]">
						ИИ - диспетчер может делать ошибки, при их обнаружении с вами свяжется дежурный диспетчер для
						уточнения данных.
					</p>
				</div>
			</template>
		</UChatMessages>
	</UContainer>
</template>
