import { Ollama } from 'ollama'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import {tools, get_places, get_addresses, create_order, get_districts } from './tools'
import dayjs from "dayjs";

const ollama = new Ollama({ host: 'http://aiagents-ollama-xoswtw-360a70-46-191-166-245.sslip.io' })

export default defineEventHandler(async (event) => {
	const body = await readBody(event)

	const date = dayjs().format()
    const formatted = dayjs(date).format('DD MMMM YYYY, dddd')

    const systemDate = `
        # Текущая дата
        Сегодня: ${formatted}.
        Считай текущей только эту дату. Никогда не придумывай и не угадывай дату сам.
        `

	const filePath = join(process.cwd(), 'server', 'api', 'system.md')
	const systemPrompt = await readFile(filePath, 'utf-8') + systemDate

	const messages = [
		{
			role: 'system',
			content: systemPrompt
		},
		...body.messages
	]

	const response = await ollama.chat({
		model: 'gemma4:e4b',
		messages,
		tools,
		stream: false,
		think: false,
		options: {
			num_ctx: 10000,
			temperature: 0.2
		}
	})

	const { message } = response

	messages.push(message)

	// 2. Проверяем вызов функции
	if (message.tool_calls && message.tool_calls.length > 0) {



		for (const toolCall of message.tool_calls) {
			if (toolCall.function.name === 'create_order') {
				return await create_order(response, toolCall, messages)
			}

			if (toolCall.function.name === 'get_places') {
				message.content = "В какой район Уфы Вам нужно?"
				messages.push(get_places(toolCall))
			}

			if (toolCall.function.name === 'get_addresses') {
				message.content = "По какому адресу Вам нужно?"
				messages.push(get_addresses(toolCall))
			}

			if (toolCall.function.name === 'get_districts') {
				message.content = "В какой район города Вы хотите доехать?"
				messages.push(get_districts(toolCall))
			}
		}
	}

	return response
})
