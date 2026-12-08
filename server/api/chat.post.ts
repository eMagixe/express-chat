import { Ollama } from 'ollama'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const ollama = new Ollama({ host: 'http://aiagents-ollama-xoswtw-360a70-46-191-166-245.sslip.io' })

const bot_token = '8510700716:AAH6Vf4N2p1f5F9aBZsZqMO8AFmxNZIEHBc'

export default defineEventHandler(async (event) => {
	const body = await readBody(event)

	const dateRu = new Date().toLocaleDateString('ru-RU')

	const filePath = join(process.cwd(), 'server', 'api', 'system.md')
	const systemPrompt = await readFile(filePath, 'utf-8')

	const messages = [
		{
			role: 'system',
			content: systemPrompt
		},
		...body.messages
	]

	const tools = [
		{
			type: 'function',
			function: {
				name: 'create_order',
				description: 'Отправляет сформированную заявку на такси или доставку посылки',
				parameters: {
					type: 'object',
					properties: {
						route: { type: 'string', description: 'Маршрут, например: Салават — Уфа' },
						datetime: { type: 'string', description: 'Дата и время отправления' },
						service_type: { type: 'string', enum: ['passenger', 'parcel'] },
						passengers_count: { type: 'integer', enum: [1, 2, 3, 4] },
						pickup_address: { type: 'string' },
						phone: { type: 'string' }
					},
					required: ['route', 'datetime', 'service_type', 'pickup_address', 'phone']
				}
			}
		}
	]

	const response = await ollama.chat({
		model: 'gemma4:e4b',
		messages,
		tools,
		stream: false,
		think: false,
		options: {
			num_ctx: 8192, // Увеличиваем лимит памяти, чтобы избежать ошибки context length
			temperature: 0.2 // Низкая температура для строгого следования правилам
		}
	})

	const message = response.message

	// 2. Проверяем вызов функции
	if (message.tool_calls && message.tool_calls.length > 0) {
		message.content = 'Заявка зарегестрирована, диспетчер свяжется с вами по указанному номеру перед поездкой.'

		messages.push(message)

		for (const toolCall of message.tool_calls) {
			if (toolCall.function.name === 'create_order') {
				const orderData = toolCall.function.arguments

				await $fetch(`https://api.telegram.org/bot${bot_token}/sendMessage`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: {
						chat_id: '-1003845009692',
						text: `${orderData.route}.,${orderData.pickup_address}, ${orderData.datetime}. Телефон: ${orderData.phone}`,
						parse_mode: 'html'
					}
				})

				messages.push({
					role: 'assistant',
					content: orderData
				})
			}
		}

		return response
	}

	return response
})
