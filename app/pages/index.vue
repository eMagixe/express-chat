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

function onSubmit() {
	messages.value.push({
		role: 'user',
		content: input.value
	})

	input.value = ''

	$fetch('/api/chat', {
		method: 'POST',
		body: {
			messages: messages.value
		}
	}).then((data: any) => {
		messages.value.push(data.message)
	})
}
</script>

<template>
	<UContainer class="my-10">
		<template v-if="!loading">
			<div class="flex flex-col justify-center items-center gap-10">
				<p>Вам ответит первый освободившийся диспетчер. Вы 1 в очереди.</p>
				<UProgress />
			</div>
		</template>
		<UChatMessages v-else>
			<UChatMessage
				:side="message.role === 'user' ? 'right' : 'left'"
				:icon="message.role === 'user' ? 'i-lucide-user' : 'i-lucide-bot'"
				variant="subtle"
				v-for="(message, index) in messages"
				:key="index"
				v-bind="message"
			/>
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
		</UChatMessages>
	</UContainer>
</template>
