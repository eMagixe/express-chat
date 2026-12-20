import {ChatResponse, Message, Tool, ToolCall} from 'ollama'
import {prices_json} from './prices_data'

const tools: Tool[] = [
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
	},
	{
		type: 'function',
		function: {
			name: 'get_districts',
			description: 'Получение списка районов города',
			parameters: {
				type: 'object',
				properties: {
					city: { type: 'string', description: 'Город, например: Салават' }
				},
				required: ['city']
			}
		}
	},
	{
		type: 'function',
		function: {
			name: 'get_places',
			description: 'Получение списка мест в Уфе',
			parameters: {
				type: 'object',
				properties: {
					city: { type: 'string', description: 'Город отправления, например: Салават' }
				},
				required: ['city']
			}
		}
	},
	{
		type: 'function',
		function: {
			name: 'get_addresses',
			description: 'Получение списка адресов в Уфе'
		}
	}
]

//TOOLS
async function create_order(response: ChatResponse, toolCall: ToolCall, messages: Message[]) {
	const orderData = toolCall.function.arguments

	const bot_token = '8510700716:AAF4V_e2EyHFmbXq9IQNDom73WNdgZRDz9c'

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
		content: `${orderData.route}.,${orderData.pickup_address}, ${orderData.datetime}. Телефон: ${orderData.phone}`
	})

	return response
}

function get_districts(toolCall: ToolCall) {
	const { city } = toolCall.function.arguments
    let districts = null
	switch (city) {
		case 'Кумертау':
			districts = prices_json.districts.kumertau
			break
		case 'Салават':
			districts = prices_json.districts.salavat
			break
		case 'Мелеуз':
			districts = prices_json.districts.meleuz
			break
		case 'Уфа':
			districts = prices_json.districts.ufa
			break
	}

	const data = {
		selected_city: city,
		districts
	}

	return {
		role: 'tool',
		content: JSON.stringify(data),
		tool_name: toolCall.function.name
	}
}

function get_places(toolCall: ToolCall) {
	const { city } = toolCall.function.arguments
	const data = {
		selected_city: city,
		places: prices_json.places
	}

	return {
		role: 'tool',
		content: JSON.stringify(data),
		tool_name: toolCall.function.name
	}
}

function get_addresses(toolCall: ToolCall) {
	return {
		role: 'tool',
		content: JSON.stringify(prices_json.addresses),
		tool_name: toolCall.function.name
	}
}

export { tools, get_places, get_addresses, get_districts, create_order }
