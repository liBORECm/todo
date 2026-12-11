import { CRUDEntity } from '../common/CRUD/CRUD.model'

export class User extends CRUDEntity {
    constructor(
        public id: number,
        public createdAt: Date,
        public updatedAt: Date,
        public deletedAt: Date,
        public name: string,
        public notificationCron: string | null,
    ) {
        super(id, createdAt, updatedAt, deletedAt)
    }
}

// #region AI-GENERATED SWAGGER
/**
 * @swagger
 * components:
 *  schemas:
 *      User:
 *          type: object
 *          required:
 *              - id
 *              - createdAt
 *              - updatedAt
 *              - name
 *          properties:
 *              id:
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
 *              name:
 *                  type: string
 *              notificationCron:
 *                  type: string
 *                  nullable: true
 *                  description: 5-field cron (Europe/Prague) when the notification is sent. Null disables notifications.
 *
 *      UserInput:
 *          type: object
 *          required:
 *              - name
 *          properties:
 *              name:
 *                  type: string
 *              notificationCron:
 *                  type: string
 *                  nullable: true
 *                  description: 5-field cron (Europe/Prague) when the notification is sent. Null disables notifications. Defaults to 0 7 * * *.
 *
 *      UserPatchInput:
 *          type: object
 *          properties:
 *              name:
 *                  type: string
 *              notificationCron:
 *                  type: string
 *                  nullable: true
 *                  description: 5-field cron (Europe/Prague) when the notification is sent. Null disables notifications.
 *
 */
// #endregion
