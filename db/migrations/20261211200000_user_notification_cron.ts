import type { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable('users', (table) => {
        // Null means the user gets no notifications
        table.string('notification_cron').nullable().defaultTo('0 7 * * *')
    })
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable('users', (table) => {
        table.dropColumn('notification_cron')
    })
}
