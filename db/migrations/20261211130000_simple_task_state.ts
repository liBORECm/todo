import type { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable('simple_tasks', (table) => {
        table
            .integer('state_id')
            .unsigned()
            .references('id')
            .inTable('states')
            .nullable()
            .defaultTo(null)
    })
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable('simple_tasks', (table) => {
        table.dropForeign(['state_id'])
        table.dropColumn('state_id')
    })
}
