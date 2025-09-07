import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('refeicoes', (table) => {
        table.uuid('id').primary()
        table.text('nome')
        table.text('descricao')
        table.dateTime('data_hora')
        table.boolean('dieta')
        table.uuid('user_id').unsigned().notNullable().references('id').inTable('usuarios').onDelete('CASCADE')
    })
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('refeicoes')
}

