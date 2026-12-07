<script setup lang="ts">
const messages = ref<{ role: string; content: string }[]>([])

$fetch('/api/chat', {
	method: 'POST',
	body: {
		messages: messages.value
	}
}).then((data: any) => {
	messages.value.push(data.message)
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
	<UChatMessages class="p-10">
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
</template>
