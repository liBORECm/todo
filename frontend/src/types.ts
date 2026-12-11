export type TaskPriority = 'critical' | 'standard' | 'low'

export interface TodoTable {
    id: number
    name: string
    silent: boolean
    createdAt: string
    updatedAt: string
    deletedAt: string | null
}

export interface User {
    id: number
    name: string
    // 5-field cron (Europe/Prague), null means no notifications
    notificationCron: string | null
    createdAt: string
    updatedAt: string
    deletedAt: string | null
}

export interface UserInput {
    name: string
}

export interface UserPatchInput {
    name?: string
    notificationCron?: string | null
}

export interface TodoTableState {
    id: number
    tableId: number
    state: string
    position: number
    createdAt: string
    updatedAt: string
}

export interface TodoTableWithUsers extends TodoTable {
    users: User[]
    states: TodoTableState[]
}

export interface TodoTableTaskCounts {
    tableId: number
    urgentCount: number
    normalCount: number
}

export interface SimpleTaskBase {
    id: number
    tableId: number
    createdAt: string
    updatedAt: string
    deletedAt: string | null
    finishedAt: string | null
    deadline: string | null
    title: string
    description?: string
    priority: TaskPriority
    parentId: number | null
    stateId: number | null
}

export interface SimpleTask extends SimpleTaskBase {
    subtasks: SimpleTaskBase[]
}

export interface SimpleTaskInput {
    tableId: number
    title: string
    description?: string
    deadline?: string
    priority?: TaskPriority
    parentId?: number | null
    stateId?: number | null
}

export interface RTaskInstance {
    id: number
    tableId: number
    title: string
    description: string | null
    priority: TaskPriority
    deadline: string | null
    finishedAt: string | null
    createdAt: string
    updatedAt: string
    deletedAt: string | null
    stateId: number | null
}

export interface RTaskInstancePatchInput {
    stateId?: number | null
}

export interface RepeatedTask {
    id: number
    tableId: number
    title: string
    description: string | null
    priority: TaskPriority
    cron: string
    duration: number
    createdAt: string
    updatedAt: string
    deletedAt: string | null
}

export interface RepeatedTaskInput {
    tableId: number
    title: string
    description?: string
    priority?: TaskPriority
    cron: string
    duration: number
}

export interface RepeatedTaskPatchInput {
    title?: string
    description?: string
    priority?: TaskPriority
    cron?: string
    duration?: number
}

export interface TreeTask {
    id: number
    title: string
    priority: TaskPriority
    finishedAt: string | null
    deadline: string | null
    parentId: number | null
}

export interface TodoTreeResponse {
    id: number
    name: string
    tasks: TreeTask[]
}

export interface SimpleTaskPatchInput {
    title?: string
    description?: string
    deadline?: string
    priority?: TaskPriority
    parentId?: number | null
    stateId?: number | null
}
