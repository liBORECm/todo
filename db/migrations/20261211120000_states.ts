import type { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('states', (table) => {
        table.increments('id').primary()
        table
            .integer('table_id')
            .unsigned()
            .references('id')
            .inTable('todo_tables')
            .notNullable()
        table.string('state').notNullable()
        table.integer('position').unsigned().notNullable()
        table.timestamp('created_at').notNullable().defaultTo(knex.fn.now())
        table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now())
        table.unique(['table_id', 'position'])
    })
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists('states')
}
