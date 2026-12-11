import { validate } from "../middlewares/validate.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { Router } from "express";
import {createProject, updateProject, deleteProject, getAllProjects} from "../controllers/project.contollers.js"
import requireProjectRole from "../middlewares/role.middleware.js";

const router = Router()

// unsecure routes





// secure routes
router.route("/")
.post(verifyJWT,createProject)
.get(verifyJWT, getAllProjects)


router.route("/:projectID")
.put(verifyJWT,requireProjectRole,updateProject)
.delete(verifyJWT, requireProjectRole, deleteProject)



export default router

