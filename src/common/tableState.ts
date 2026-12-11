import db from '../db'
import HttpError, { StateNotInTable } from './httpError'

/**
 * @returns id of the first state of the table by position or null if the table has no states
 */
export async function getFirstStateId(tableId: number): Promise<number | null> {
    const state = await db('states')
        .where('table_id', tableId)
        .orderBy('position', 'ASC')
        .first()
    return state === undefined ? null : state.id
}

/**
 * Tasks may only be in a state of their own table. Null and undefined (no state) are allowed.
 */
export async function assertStateOfTable(
    tableId: number,
    stateId: number | null | undefined,
): Promise<void> {
    if (stateId === null || stateId === undefined) return

    const state = await db('states')
        .where('id', stateId)
        .where('table_id', tableId)
        .first()
    if (state === undefined) throw new HttpError(StateNotInTable)
}
