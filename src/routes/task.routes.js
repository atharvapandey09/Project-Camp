import { validate } from "../middlewares/validate.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { Router } from "express";
import {
  createSubTaskSchema,
  createTaskSchema,
  updateSubTaskSchema,
  updateTaskSchema,
} from "../validators/task.validators.js";
import requireProjectRole from "../middlewares/role.middleware.js";
import {
  createSubTask,
  createTask,
  deleteSubTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateSubTask,
  updateTask,
} from "../controllers/task.controllers.js";

import {
  AvailableTaskStatus,
  AvailableUserRoles,
  TaskStatusEnum,
  UserRolesEnum,
} from "../utils/constants.js";

const router = Router();

router
  .route("/:projectID")
  .post(
    validate(createTaskSchema),
    verifyJWT,
    requireProjectRole(UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN),
    createTask,
  )
  .get(verifyJWT, requireProjectRole(...AvailableUserRoles), getTasks);

router
  .route("/:projectID/t/:taskID")
  .get(verifyJWT, requireProjectRole(...AvailableUserRoles), getTaskById)
  .delete(
    verifyJWT,
    requireProjectRole(UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN),
    deleteTask,
  )
  .put(
    validate(updateTaskSchema),
    verifyJWT,
    requireProjectRole(UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN),
    updateTask,
  );

router
  .route("/:projectID/t/:taskID/subtasks")
  .post(
    validate(createSubTaskSchema),
    verifyJWT,
    requireProjectRole(UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN),
    createSubTask,
  );

router
  .route("/:projectID/st/:subTaskID")
  .put(
    validate(updateSubTaskSchema),
    verifyJWT,
    requireProjectRole(...AvailableTaskStatus),
    updateSubTask,
  )
  .delete(
    verifyJWT,
    requireProjectRole(UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN),
    deleteSubTask,
  );

export default router;
