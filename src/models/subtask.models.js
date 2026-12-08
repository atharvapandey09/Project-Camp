import mongoose, { Schema } from "mongoose";

const subTaskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    task: {
      type: (Schema.Types.u = ObjectId),
      ref: "Task",
      required: true,
    },

    isCompleted: {
      type: Boolean,
      default: false,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

const SubTask = mongoose.model("SubTask", subTaskSchema);

export default SubTask;
