import { FinishalbeEntity } from '../common/finishable/finishable.model'
import { TaskPriority } from '../simpleTask/simpleTask.model'

export class RTaskInstance extends FinishalbeEntity {
    constructor(
        public id: number,
        public createdAt: Date,
        public updatedAt: Date,
        public deletedAt: Date | null,
        public finishedAt: Date | null,
        public tableId: number,
        public title: string,
        public description: string | null,
        public priority: TaskPriority,
        public deadline: Date | null,
        public stateId: number | null,
    ) {
        super(id, createdAt, updatedAt, deletedAt, finishedAt)
    }
}

// #region AI-GENERATED SWAGGER
/**
 * @swagger
 * components:
 *  schemas:
 *      RTaskInstance:
 *          type: object
 *          required:
 *              - id
 *              - tableId
 *              - createdAt
 *              - updatedAt
 *              - title
 *              - priority
 *          properties:
 *              id:
 *                  type: number
 *              tableId:
 *                  type: number
 *              createdAt:
 *                  type: string
 *                  format: date-time
 *              updatedAt:
 *                  type: string
 *                  format: date-time
 *              deletedAt:
 *                  type: string
 *                  format: date-time
 *                  nullable: true
 *              finishedAt:
 *                  type: string
 *                  format: date-time
 *                  nullable: true
 *              title:
 *                  type: string
 *              description:
 *                  type: string
 *                  nullable: true
 *              priority:
 *                  $ref: '#/components/schemas/TaskPriority'
 *              deadline:
 *                  type: string
 *                  format: date-time
 *                  nullable: true
 *              stateId:
 *                  type: number
 *                  nullable: true
 *                  description: Id of a state of the instance table. Null means the instance has no state.
 *
 *      RTaskInstanceInput:
 *          type: object
 *          required:
 *              - tableId
 *              - title
 *          properties:
 *              tableId:
 *                  type: number
 *              title:
 *                  type: string
 *              description:
 *                  type: string
 *                  nullable: true
 *              priority:
 *                  $ref: '#/components/schemas/TaskPriority'
 *              deadline:
 *                  type: string
 *                  format: date-time
 *                  nullable: true
 *              stateId:
 *                  type: number
 *                  nullable: true
 *                  description: Id of a state of the instance table. Defaults to the first state of the table by position.
 *
 *      RTaskInstancePatchInput:
 *          type: object
 *          properties:
 *              title:
 *                  type: string
 *              description:
 *                  type: string
 *                  nullable: true
 *              priority:
 *                  $ref: '#/components/schemas/TaskPriority'
 *              deadline:
 *                  type: string
 *                  format: date-time
 *                  nullable: true
 *              stateId:
 *                  type: number
 *                  nullable: true
 *                  description: Id of a state of the instance table. Null removes the state.
 *
 */
// #endregion
