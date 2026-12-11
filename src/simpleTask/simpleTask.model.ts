import { FinishalbeEntity } from '../common/finishable/finishable.model'

export enum TaskPriority {
    CRITICAL = 'critical',
    STANDARD = 'standard',
    LOW = 'low',
}

export class SimpleTaskBase extends FinishalbeEntity {
    constructor(
        public id: number,
        public createdAt: Date,
        public updatedAt: Date,
        public deletedAt: Date,
        public finishedAt: Date,
        public tableId: number,
        public deadline: Date,
        public title: string,
        public description: string,
        public priority: TaskPriority,
        public parentId: number | null,
        public stateId: number | null,
    ) {
        super(id, createdAt, updatedAt, deletedAt, finishedAt)
    }
}

export class SimpleTask extends SimpleTaskBase {
    constructor(
        public id: number,
        public createdAt: Date,
        public updatedAt: Date,
        public deletedAt: Date,
        public finishedAt: Date,
        public tableId: number,
        public deadline: Date,
        public title: string,
        public description: string,
        public priority: TaskPriority,
        public parentId: number | null,
        public stateId: number | null,
        public subtasks: SimpleTaskBase[],
    ) {
        super(
            id,
            createdAt,
            updatedAt,
            deletedAt,
            finishedAt,
            tableId,
            deadline,
            title,
            description,
            priority,
            parentId,
            stateId,
        )
    }
}

export class SimpleTaskShort {
    constructor(
        public id: number,
        public finishedAt: Date | null,
        public deadline: Date,
        public title: string,
        public priority: TaskPriority,
        public parentId: number | null,
    ) {}
}

// #region AI-GENERATED SWAGGER
/**
 * @swagger
 * components:
 *  schemas:
 *      TaskPriority:
 *          type: string
 *          enum:
 *              - critical
 *              - standard
 *              - low
 *
 *      SimpleTaskBase:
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
 *              deadline:
 *                  type: string
 *                  format: date-time
 *                  nullable: true
 *              title:
 *                  type: string
 *              description:
 *                  type: string
 *              priority:
 *                  $ref: '#/components/schemas/TaskPriority'
 *              parentId:
 *                  type: number
 *                  nullable: true
 *              stateId:
 *                  type: number
 *                  nullable: true
 *                  description: Id of a state of the task table. Null means the task has no state.
 *
 *      SimpleTask:
 *          allOf:
 *              - $ref: '#/components/schemas/SimpleTaskBase'
 *              - type: object
 *                properties:
 *                    subtasks:
 *                        type: array
 *                        items:
 *                            $ref: '#/components/schemas/SimpleTaskBase'
 *
 *      SimpleTaskInput:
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
 *              deadline:
 *                  type: string
 *                  format: date-time
 *              priority:
 *                  $ref: '#/components/schemas/TaskPriority'
 *              parentId:
 *                  type: number
 *                  nullable: true
 *              stateId:
 *                  type: number
 *                  nullable: true
 *                  description: Id of a state of the task table. Defaults to the first state of the table by position.
 *
 *      SimpleTaskPatchInput:
 *          type: object
 *          properties:
 *              title:
 *                  type: string
 *              description:
 *                  type: string
 *              deadline:
 *                  type: string
 *                  format: date-time
 *              priority:
 *                  $ref: '#/components/schemas/TaskPriority'
 *              parentId:
 *                  type: number
 *                  nullable: true
 *              stateId:
 *                  type: number
 *                  nullable: true
 *                  description: Id of a state of the task table. Null removes the state.
 *
 *      SimpleTaskShort:
 *          type: object
 *          required:
 *              - id
 *              - title
 *              - deadline
 *              - priority
 *          properties:
 *              id:
 *                  type: number
 *              title:
 *                  type: string
 *              deadline:
 *                  type: string
 *                  format: date-time
 *              priority:
 *                  $ref: '#/components/schemas/TaskPriority'
 *              parentId:
 *                  type: number
 *                  nullable: true
 *              finishedAt:
 *                  type: string
 *                  format: date-time
 *                  nullable: true
 *
 */
// #endregion
