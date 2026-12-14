import { validate } from "../middlewares/validate.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { Router } from "express";
import {createProject, updateProject, deleteProject, getAllProjects, getAllProjectsbyId,
    addMemberToProject, listProjectMembers, deleteProjectMember, updateProjectMemberRole
} from "../controllers/project.contollers.js"
import requireProjectRole from "../middlewares/role.middleware.js";
import { createProjectSchema, updateProjectSchema, addMemberToProjectSchema, updateMemberRoleSchema} from "../validators/project.validators.js";
import { UserRolesEnum, AvailableUserRoles } from "../utils/constants.js";


const router = Router()
router.use(verifyJWT) // this middleware will run before all the below mW and controllers

router.route("/")
.post( validate(createProjectSchema), createProject)
.get( getAllProjects)


router.route("/:projectID")
.put( validate(updateProjectSchema) ,requireProjectRole(UserRolesEnum.ADMIN),updateProject)
.delete(requireProjectRole(UserRolesEnum.ADMIN), deleteProject)
.get(requireProjectRole(...AvailableUserRoles), getAllProjectsbyId) // spread operator

router.route("/:projectID/members")
.get(listProjectMembers)
.post(validate(addMemberToProjectSchema), requireProjectRole(UserRolesEnum.ADMIN), addMemberToProject)

router.route("/:projectID/members/:userID")
.delete(requireProjectRole(UserRolesEnum.ADMIN), deleteProjectMember)
.put(validate(updateMemberRoleSchema), requireProjectRole(UserRolesEnum.ADMIN), updateProjectMemberRole)



export default router

