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

const selected_city = ref()

function get_places(content: string) {
  const data = JSON.parse(content)
  selected_city.value = data.selected_city
  return data.places
}

function get_districts(content: string) {
  const data = JSON.parse(content)
  selected_city.value = data.selected_city
  return data.districts
}

const price_for_places = ref< { dest: string, prices: { city: string, price: number }[] } | null>(null)

watch(price_for_places, async (newValue, oldValue) => {
  if (newValue && newValue !== oldValue) {
    const city = newValue.prices.find(i => i.city === selected_city.value)

    messages.value.push({
      role: 'assistant',
      content: `
      Город отправления: ${selected_city.value}. \n
      Город прибытия: Уфа, место: ${price_for_places?.value?.dest}. \n
       Цена: ${city?.price ? city?.price + ' руб.' : 'Уточняется диспетчером'}  \n
      На какую дату будет поездка?
      `
    })
  }
})

const price_for_address = ref<{ address: string, price: number } | null>(null)

watch(price_for_address, async (newValue, oldValue) => {
  if (newValue && newValue !== oldValue) {
    messages.value.push({
      role: 'assistant',
      content: `
      Город отправления: ${selected_city.value}. \n
      Город прибытия: Уфа, адрес: ${price_for_address?.value?.address}. \n
      Цена: ${price_for_address?.value?.price ? price_for_address?.value?.price + ' руб.' : 'Уточняется диспетчером'}  \n
      На какую дату будет поездка?
      `
    })
  }
})

const price_for_districts = ref<{ dest: string, prices: object[] } | null>(null)
</script>

<template>
	<UContainer class="py-10">
		<template v-if="!loading">
			<div class="flex flex-col justify-center items-center gap-10">
				<p>Вам ответит первый освободившийся диспетчер. Вы 1 в очереди.</p>
				<UProgress />
			</div>
		</template>
		<UChatMessages :key="useId()" v-else>
			<template #default>
				<template v-for="(message, index) in messages">
<!--          <UFormField-->
<!--              v-if="message.tool_name === 'get_places'"-->
<!--              description="Популярные места остановок в Уфе"-->
<!--              class="w-full"-->
<!--              label="Список мест"-->
<!--          >-->
<!--            <UInputMenu-->
<!--                size="lg"-->
<!--                class="w-full my-5"-->
<!--                placeholder="Введите место"-->
<!--                type="search"-->
<!--                v-model="price_for_places"-->
<!--                label-key="dest"-->
<!--                :items="get_places(message.content)"-->
<!--            />-->
<!--          </UFormField>-->
<!--          <UFormField v-else-if="message.tool_name === 'get_addresses'" description="Популярные адреса в Уфе" label="Список мест">-->
<!--            <UInputMenu-->
<!--                size="lg"-->
<!--                placeholder="Введите адрес..."-->
<!--                type="search"-->

<!--                v-model="price_for_address"-->
<!--                label-key="address"-->
<!--                :items="JSON.parse(message.content)"-->
<!--            />-->
<!--          </UFormField>-->
<!--          <UFormField v-else-if="message.tool_name === 'get_districts'" description="Районы рядом с городом" label="Список районов">-->
<!--            <UInputMenu-->
<!--                size="lg"-->
<!--                placeholder="Введите район..."-->
<!--                type="search"-->
<!--                v-model="price_for_districts"-->
<!--                label-key="district"-->
<!--                :items="get_districts(message.content)"-->
<!--            />-->
<!--          </UFormField>-->
					<UChatMessage
						:side="message.role === 'user' ? 'right' : 'left'"
						:icon="message.role === 'user' ? 'i-lucide-user' : 'i-lucide-bot'"
						variant="subtle"
						:id="useId()"
						:parts="messages"
						v-bind="message"
					/>
				</template>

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
					<p class="text-[12px]">
						ИИ - диспетчер может делать ошибки, при их обнаружении с вами свяжется дежурный диспетчер для
						уточнения данных.
					</p>
				</div>
			</template>
		</UChatMessages>
	</UContainer>
</template>
