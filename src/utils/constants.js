export const UserRolesEnum = { // this is an object that contains the different user roles in the application
    ADMIN: "admin",
    PROJECT_ADMIN: "project_admin",
    MEMBER: "member",
}

export const AvailableUserRoles = Object.values(UserRolesEnum); // ["admin", "project_admin", "member"]
// this is an array that contains the different user roles in the application


export const TaskStatusEnum = {
     TODO: "todo",
     IN_PROGRESS: "in_progress",
     DONE: "done"
}
// this is an object that contains the different Task statuses in the application

export const AvailableTaskStatus = Object.values(TaskStatusEnum); // ["todo", "in_progress", "done"]

//What each piece does
//UserRolesEnum is the single source of truth. Every file uses UserRolesEnum.ADMIN instead of retyping "admin".
//  If you mistype UserRolesEnum.ADMN, you get undefined, which is easy to catch, and your editor autocompletes the keys.
//AvailableUserRoles (Object.values(...)) derives the array from the object