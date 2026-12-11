import ProjectMember from "../models/projectmember.models.js";
import { ApiResponse } from "../utils/api-response.js";

const requireProjectRole =
  (...roles) => // rest -> for packing
  async (req, res, next) => {
    const member = await ProjectMember.findOne({
      user: req.user._id,
      project: req.params.projectId,
    });

    if (!member || !roles.includes(member.role)) {
      return res.status(403).json(new ApiResponse(403, {}, "Access Forbidden"));
    }

    next();
  };

export default requireProjectRole;
