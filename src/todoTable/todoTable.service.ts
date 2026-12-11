import {
    TodoTable,
    TodoTableBase,
    TodoTableState,
    TodoTree,
} from './todoTable.model'
import db from '../db'
import { Knex } from 'knex'
import { CRUDService } from '../common/CRUD/CRUD.service'
import simpleTaskService from '../simpleTask/simpleTask.service'
import { SimpleTask, SimpleTaskShort } from '../simpleTask/simpleTask.model'
import userService from '../user/user.service'
import HttpError, { BadRequest, NotFound } from '../common/httpError'

export class TodoTableService extends CRUDService<TodoTableBase, TodoTable> {
    public async getTree(
        tableId: number,
        modifier?: Knex.QueryCallbackWithArgs<any, any>,
    ): Promise<TodoTree> {
        const tasks = await simpleTaskService
            .getAll(modifier)
            .then((tasks) =>
                tasks.map(
                    (task) =>
                        new SimpleTaskShort(
                            task.id,
                            task.finishedAt,
                            task.deadline,
                            task.title,
                            task.priority,
                            task.parentId,
                        ),
                ),
            )
        const table = await this.get(tableId).then(
            (todotable) => new TodoTree(todotable.id, todotable.name, tasks),
        )
        return table
    }

    public get(id: number): Promise<TodoTable> {
        return super.get(id, async (record) => {
            const userIds = (
                (await db('users_todo_tables')
                    .select('user_id')
                    .where('todo_table_id', record.id)) as { userId: number }[]
            ).map((record) => record.userId)
            const users = await userService.getAll((query) =>
                query.whereIn('id', userIds),
            )
            const states = await this.getStates(record.id)
            return new TodoTable(
                record.id,
                record.createdAt,
                record.updatedAt,
                record.deletedAt,
                record.name,
                record.silent,
                users,
                states,
            )
        })
    }

    public async getStates(tableId: number): Promise<TodoTableState[]> {
        return (await db('states')
            .where('table_id', tableId)
            .orderBy('position', 'ASC')) as TodoTableState[]
    }

    public async addState(
        tableId: number,
        state: string,
    ): Promise<TodoTableState> {
        if (typeof state !== 'string' || state.trim() === '')
            throw new HttpError(BadRequest)

        /**
         * Check if table exists
         */
        await this.get(tableId)

        const { maxPosition } = (await db('states')
            .where('table_id', tableId)
            .max('position as maxPosition')
            .first()) as { maxPosition: number | null }
        const id = Number(
            (
                await db('states').insert(
                    {
                        tableId,
                        state: state.trim(),
                        position: maxPosition === null ? 0 : maxPosition + 1,
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    },
                    'id',
                )
            )[0],
        )
        return (await db('states').where('id', id).first()) as TodoTableState
    }

    /**
     * Moves the state to the given index (0-based) of the ordered states and renumbers
     * all states of the table to 0..n-1. Index past the end moves the state to the end.
     */
    public async setStatePosition(
        tableId: number,
        stateId: number,
        position: number,
    ): Promise<TodoTableState[]> {
        if (!Number.isInteger(position) || position < 0)
            throw new HttpError(BadRequest)

        const states = await this.getStates(tableId)
        const index = states.findIndex((state) => state.id === stateId)
        if (index === -1) throw new HttpError(NotFound)

        const [moved] = states.splice(index, 1)
        states.splice(Math.min(position, states.length), 0, moved)

        await db.transaction(async (trx) => {
            /**
             * Two phases so that the (table_id, position) unique index is never violated:
             * first move everything above the current max, then assign final positions.
             */
            const offset =
                Math.max(...states.map((state) => state.position)) + 1
            for (let i = 0; i < states.length; i++)
                await trx('states')
                    .where('id', states[i].id)
                    .update({ position: offset + i })
            for (let i = 0; i < states.length; i++)
                await trx('states')
                    .where('id', states[i].id)
                    .update({ position: i, updatedAt: new Date() })
        })

        return await this.getStates(tableId)
    }

    /**
     * Tasks and instances in the deleted state are left without a state.
     */
    public async deleteState(tableId: number, stateId: number): Promise<void> {
        const state = await db('states')
            .where('id', stateId)
            .where('table_id', tableId)
            .first()
        if (state === undefined) throw new HttpError(NotFound)

        await db.transaction(async (trx) => {
            await trx('simple_tasks')
                .where('state_id', stateId)
                .update({ stateId: null })
            await trx('repeated_task_instances')
                .where('state_id', stateId)
                .update({ stateId: null })
            await trx('states').where('id', stateId).delete()
        })
    }
}

export default new TodoTableService('todo_tables')
