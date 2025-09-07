import { FastifyInstance } from "fastify";
import { knex } from "../database";
import z from "zod";
import { randomUUID } from "node:crypto";
import { checkSessionIdExists } from "../middlewares/check-session-id-exists";

export async function registerMeals(app: FastifyInstance) {

    app.get('/', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {
        const { sessionId } = request.cookies

        const refeicoes = await knex('refeicoes').select('*')

        return { refeicoes }
    })

    app.get('/usuario/:id', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const typeId = z.object({
            id: z.string().uuid()
        })

        const { id } = typeId.parse(request.params)

        const refeicoes = await knex('refeicoes').where({ id }).first()

        if (!refeicoes) {
            reply.status(404).send({ message: "O usuário não possui refeições cadastradas" })
        }

        reply.status(200).send({ refeicoes })
    })

    app.get('/refeicao/:id', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const typeId = z.string().uuid()

        const id = typeId.parse(request.params)

        const refeicao = await knex('refeicoes').where({
            id: id
        })

        if (!refeicao) {
            reply.status(404).send({ message: "Refeição não encontrada" })
        }

        reply.status(200).send({ refeicao })
    })

    app.post('/', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const createMealsBodySchema = z.object({
            nome: z.string(),
            descricao: z.string(),
            data_hora: z.coerce.date(),
            dieta: z.boolean(),
            user_id: z.string().uuid()
        })

        const {
            nome,
            descricao,
            data_hora,
            dieta,
            user_id
        } = createMealsBodySchema.parse(request.body)

        await knex('refeicoes').insert({
            id: randomUUID(),
            nome,
            descricao,
            data_hora,
            dieta,
            user_id
        })

        return reply.status(201).send({ message: "refeicao criada" })
    })

    app.put('/:id', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const editMealsBodySchema = z.object({
            nome: z.string(),
            descricao: z.string(),
            data_hora: z.coerce.date(),
            dieta: z.boolean(),
            user_id: z.string().uuid()
        })

        const typeId = z.object({
            id: z.string().uuid()
        })

        const { id } = typeId.parse(request.params)

        const refeicao = await knex('refeicoes')
            .where({ id })
            .first()

        if (!refeicao) {
            return reply.status(404).send({ message: "Refeição não cadastrada" })
        }

        const {
            nome,
            descricao,
            data_hora,
            dieta,
            user_id
        } = editMealsBodySchema.parse(request.body)

        // Corrigido: update onde o id bate
        await knex('refeicoes')
            .where({ id })
            .update({
                nome,
                descricao,
                data_hora,
                dieta,
                user_id,
            })

        return reply.status(200).send()
    })

}