import { FastifyInstance } from 'fastify';
import { knex } from './../database'
import z from 'zod';
import { randomUUID } from 'node:crypto';
import { checkSessionIdExists } from '../middlewares/check-session-id-exists';

export async function registerUsers(app: FastifyInstance) {

    app.get('/', async () => {
        const usuarios = await knex('usuarios').select('*')
        return { usuarios }
    })

    app.post('/', async (request, reply) => {

        const createUserBodySchema = z.object({
            nome: z.string(),
            email: z.string()
        })

        const { nome, email } = createUserBodySchema.parse(request.body)

        let sessionId = request.cookies.sessionId

        if (!sessionId) {
            sessionId = randomUUID()

            reply.setCookie('sessionId', sessionId, {
                path: '/',
                maxAge: 1000 * 60 * 60 * 24 * 7
            })
        }

        await knex('usuarios').insert({
            id: randomUUID(),
            nome,
            email,
            session_id: sessionId
        })

        return reply.status(201).send()
    })

    app.get('/summary/:id', async (request, reply) => {
        const schemaParams = z.object({
            id: z.string().uuid()
        })

        const { id } = schemaParams.parse(request.params)

        const refeicoes = await knex('refeicoes').where({ user_id: id })

        if (!refeicoes || refeicoes.length === 0) {
            return reply.status(404).send({ message: "Nenhuma refeição encontrada para esse usuário" })
        }

        const total = refeicoes.length
        const dentroDaDieta = refeicoes.filter(r => r.dieta).length
        const foraDaDieta = refeicoes.filter(r => !r.dieta).length

        let melhorSequencia = 0
        let atual = 0

        for (const refeicao of refeicoes) {
            if (refeicao.dieta) {
                atual++
                melhorSequencia = Math.max(melhorSequencia, atual)
            } else {
                atual = 0
            }
        }

        const summary = {
            total,
            dentroDaDieta,
            foraDaDieta,
            melhorSequencia
        }

        return reply.status(200).send({
            summary
        })
    })
}