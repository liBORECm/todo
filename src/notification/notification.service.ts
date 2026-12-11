import cron from 'node-cron'
import userService from '../user/user.service'
import simpleTaskService from '../simpleTask/simpleTask.service'
import { SimpleTaskBase, TaskPriority } from '../simpleTask/simpleTask.model'
import { RTaskInstance } from '../rTaskInstance/rTaskInstance.model'
import rTaskInstanceService from '../rTaskInstance/rTaskInstance.service'
import { isUrgent } from '../common/taskUrgency'

type NotifiableTask = {
    title: string
    priority: TaskPriority
    deadline: Date | null
    tableName: string
}

/**
 * Low priority tasks and standard tasks without a deadline are not worth a daily push.
 */
function isNotifiable(task: {
    priority: TaskPriority
    deadline: Date | null
}): boolean {
    switch (task.priority) {
        case TaskPriority.CRITICAL:
            return true
        case TaskPriority.STANDARD:
            return task.deadline !== null
        case TaskPriority.LOW:
            return false
    }
}

function formatTask(task: NotifiableTask, includeTableName: boolean): string {
    const deadlineText = task.deadline
        ? ` (due ${task.deadline.toLocaleString('en-GB', {
              timeZone: 'Europe/Prague',
              dateStyle: 'short',
              timeStyle: 'short',
          })})`
        : ''
    const tableName = includeTableName ? `${task.tableName} - ` : ''
    const line = `${task.title}${deadlineText}`
    return isUrgent(task)
        ? `- ${tableName}**${line}** ⚠️`
        : `- ${tableName}${line}`
}

class NotificationService {
    ntfyUrl: string

    constructor() {
        this.ntfyUrl = process.env.NTFY_URL ?? 'http://ntfy.liborec.eu'
        cron.schedule('0 7 * * *', () => this.sendNotifications(), {
            timezone: 'Europe/Prague',
        })
    }

    async sendNotifications() {
        for (const userId of (await userService.getAll()).map(
            (user) => user.id,
        )) {
            try {
                await this.sendNotification(userId)
            } catch (e) {
                console.log(e)
            }
        }
    }

    async sendNotification(userId: number) {
        const tables = (await userService.getTodoTables(userId)).filter(
            (table) => !table.silent,
        )
        const tableIds = tables.map((table) => table.id)

        let allSimpleTasks: SimpleTaskBase[] = (
            await simpleTaskService.getAll((query) =>
                query
                    .whereIn('table_id', tableIds)
                    .whereNull('parent_id')
                    .whereNull('finished_at'),
            )
        ).filter(isNotifiable)
        let allRepeatedTasks: RTaskInstance[] = (
            await rTaskInstanceService.getAll((query) =>
                query.whereIn('table_id', tableIds).whereNull('finished_at'),
            )
        ).filter(isNotifiable)

        const totalCount = allSimpleTasks.length + allRepeatedTasks.length
        if (totalCount === 0) return

        const tableIdsWithTasks = new Set(
            [...allSimpleTasks, ...allRepeatedTasks].map(
                (task) => task.tableId,
            ),
        )
        const includeTableName = tableIdsWithTasks.size > 1

        const sections: string[] = []
        if (allSimpleTasks.length > 0) {
            sections.push(
                [
                    '**Tasks**',
                    ...allSimpleTasks.map((task) =>
                        formatTask(
                            {
                                ...task,
                                tableName:
                                    tables.find(
                                        (table) => table.id === task.tableId,
                                    )?.name ?? '',
                            },
                            includeTableName,
                        ),
                    ),
                ].join('\n'),
            )
        }
        if (allRepeatedTasks.length > 0) {
            sections.push(
                [
                    '**Repeated tasks**',
                    ...allRepeatedTasks.map((task) =>
                        formatTask(
                            {
                                ...task,
                                tableName:
                                    tables.find(
                                        (table) => table.id === task.tableId,
                                    )?.name ?? '',
                            },
                            includeTableName,
                        ),
                    ),
                ].join('\n'),
            )
        }

        const hasUrgent = [...allSimpleTasks, ...allRepeatedTasks].some(
            isUrgent,
        )

        await fetch(`${this.ntfyUrl}/todo-${userId}`, {
            method: 'POST',
            body: sections.join('\n\n'),
            headers: {
                Title: `${totalCount} unfinished task${totalCount === 1 ? '' : 's'}`,
                Priority: hasUrgent ? 'high' : 'default',
                Tags: hasUrgent ? 'rotating_light,clipboard' : 'clipboard',
                Markdown: 'yes',
            },
        })
    }
}

export default new NotificationService()
