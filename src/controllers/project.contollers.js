import User from "../models/user.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import Project from "../models/project.models.js";
import ProjectMember from "../models/projectmember.models.js";
import mongoose, { mongo } from "mongoose";
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";

const getAllProjects = async (req, res) => {
  // this controller list all the projects and projMembers where
  //the current user is a project member.

  const projects = await ProjectMember.aggregate([
    [
      {
        // 1st stage
        $match: {
          user: new mongoose.Types.ObjectId(req.user._id),
        },
      },
      {
        // 2nd stage
        $lookup: {
          from: "projects",
          localField: "project",
          foreignField: "_id",
          as: "projects",
        },
      },
      {
        // 3rd stage
        $unwind: {
          path: "$projects",
        },
      },
      {
        // 4th stage
        $lookup: {
          from: "projectmembers",
          localField: "project._id",
          foreignField: "project",
          as: "allMembers",
        },
      },
      {
        // 5th stage
        $addFields: {
          "projects.members": {
            $size: "$allMembers",
          },
        },
      },
      {
        // 6th stage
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
    .json(new ApiResponse(200, projects, "Project fetched successfully"));
};

const getAllProjectsbyId = async (req, res) => {
  const { projectID } = req.params;
  const project = Project.findById(projectID);
  if (!project) {
    throw new ApiError(404, "Project not found");
  }
  return res
    .status(200)
    .json(new ApiError(200, project, "Project fetched successfully"));
};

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
  const { projectID } = req.params;

  const project = await Project.findByIdAndDelete(projectID);
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Project delted successfully"));
};

const addMemberToProject = async (req, res) => {
  // the admin will enter email and role of the member as body and projectID as param,
  // after that we will query DB with the projectID, if we find the project we will update or upsert this proj member
  const { email, role } = req.body;
  const { projectID } = req.params;

  const user = await User.findOne({ email: email });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const member =  await ProjectMember.findOneAndUpdate(
    {
      // filter
      project: new mongoose.Types.ObjectId(projectID),
      user: new mongoose.Types.ObjectId(user._id),
    },
    {
      // toUpdate
      user: new mongoose.Types.ObjectId(user._id),
      project: new mongoose.Types.ObjectId(projectID),
      role: role,
    },
    {
      upsert: true, // if nothing is found with filter, then new document will be created
      returnDocument: "after", // returns value after update/upsert
    },
  );

  return res
    .status(201)
    .json(new ApiResponse(201, member, "Member added successfully"));
};

const listProjectMembers = async (req, res) => {
  const { projectID } = req.params;
  const project = await Project.findById(projectID);

  if (!project) throw new ApiError(404, "Project not found");

  const projectMembers = await ProjectMember.aggregate([
    {
      $match: {
        project: new mongoose.Types.ObjectId(projectID),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    },
    {
      $unwind: {
        path: "$user",
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "project",
        foreignField: "_id",
        as: "project",
      },
    },
    {
      $unwind: {
        path: "$project",
      },
    },
    {
      $project: {
        user: {
          _id: 1,
          username: 1,
          avatar: 1,
        },
        project: {
          _id: 1,
          name: 1,
        },
        role: 1,
        _id: 0,
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, projectMembers, "Project members fetched"));
};

const updateProjectMemberRole = async (req, res) => {
  // edge case - what if the last admin is demoted to member, then there will be not admin left 
  const { projectID, userID } = req.params;
  const { newRole } = req.body;
  if (!AvailableUserRoles.includes(newRole)) {
    throw new ApiError(400, "Invalid member role");
  }
  const updatedProjectMember = await ProjectMember.findOneAndUpdate(
    {
      project: new mongoose.Types.ObjectId(projectID),
      user: new mongoose.Types.ObjectId(userID),
    },
    {
      role: newRole,
    },
    { returnDocument: "after" },
  );

  if(!updatedProjectMember) {
    throw new ApiError(404, "User is not a member of this project")
  }

  return res
  .status(200)
  .json(new ApiResponse(200, updatedProjectMember, "Role updated successfully"))
};

const deleteProjectMember = async (req, res) => {
  const{projectID, userID} = req.params
  const deletedMember = ProjectMember.findOneAndDelete({
    project: new mongoose.Types.ObjectId(projectID),
    user: new mongoose.Types.ObjectId(userID)
  })

  if(!deletedMember){
    throw new ApiError(404, "User is not a member of this project");
  }

  return res
  .status(200)
  .json(new ApiResponse(200, {}, "Member deleted successfully"))
};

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
