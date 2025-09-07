import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable('usuarios', (table) => {
        table.uuid('session_id').after('id').index()
    })
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable('usuarios', (table) => {
        table.dropColumn('session_id')
    })
}

