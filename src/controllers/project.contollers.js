import User from "../models/user.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import Project from "../models/project.models.js";
import ProjectMember from "../models/projectmember.models.js";
import mongoose from "mongoose";
import { UserRolesEnum } from "../utils/constants.js";

const getAllProjects = async (req, res) => {
   // this controller list all the projects and projMembers where
    //the current user is a project member.

    const projects = await ProjectMember.aggregate([
      [
        { // 1st stage
          $match: {
            user: new mongoose.Types.ObjectId(req.user._id)
          },
        },
        { // 2nd stage
          $lookup: {
            from: "projects",
            localField: "project",
            foreignField: "_id",
            as: "projects",
          },
        },
        { // 3rd stage
          $unwind: {
            path: "$projects",
          },
        },
        { // 4th stage
          $lookup: {
            from: "projectmembers",
            localField: "project._id",
            foreignField: "project",
            as: "allMembers",
          },
        },
        { // 5th stage
          $addFields: {
            "projects.members": {
              $size: "$allMembers",
            },
          },
        },
        { // 6th stage
          $project: {
            allMembers: 0,
            user: 0,
            project: 0,
            _id: 0,
            createdAt: 0,
            updatedAt: 0,
          },
        },
      ],
    ]);

    return res
    .status(200)
    .json(new ApiResponse(200 , projects, "Project fetched successfully"))
};

const getAllProjectsbyId = async (req, res) => {
  const {projectID} = req.params
  const project = Project.findById(projectID)
  if(!project){
    throw new ApiError(404,"Project not found")
  }
  return res
  .status(200)
  .json(new ApiError(200, project, "Project fetched successfully"))
}

const createProject = async (req, res) => {
  const { name, description } = req.body;

  const project = await Project.create({
    name: name,
    description: description,
    // createdBy: req.user._id // this gives a string we have to make sure it is mongoDb type id
    createdBy: new mongoose.Types.ObjectId(req.user._id),
  });

  await ProjectMember.create({
    user: new mongoose.Types.ObjectId(req.user._id),
    project: new mongoose.Types.ObjectId(project._id),
    role: UserRolesEnum.ADMIN,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, project, "Project created successfully"));
};

const updateProject = async (req, res) => {
  const { name, description } = req.body;
  const { projectID } = req.params;

  const project = await Project.findByIdAndUpdate(
    id,
    { name, description },
    { new: true }, // this returns the updated value
  );

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return res.status(201).json(201, project, "Project updated successfully");
};

const deleteProject = async (req, res) => {
    const {projectID} = req.params

    const project = await Project.findByIdAndDelete(projectID)
    if(!project){
        throw new ApiError(404, "Project not found")
    }

    return res.
    status(200)
    .json(new ApiResponse(200,{}, "Project delted successfully"))
};

const addMemberToProject = async (req, res) => {};

const listProjectMembers = async (req, res) => {};

const updateProjectMemberRole = async (req, res) => {};

const deleteProjectMember = async (req, res) => {};

export {
  getAllProjects,
  getAllProjectsbyId,
  createProject,
  updateProject,
  deleteProject,
  addMemberToProject,
  listProjectMembers,
  updateProjectMemberRole,
  deleteProjectMember,
};
