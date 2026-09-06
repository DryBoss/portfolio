import { Schema, model, models } from "mongoose";

const ProjectSchema = new Schema(
  {
    name: String,
    description: String,
    technologies: [String],
    links: { type: Schema.Types.Mixed, default: {} },
    images: [String],
  },
  { collection: "project-details" },
);

export const ProjectDetails =
  models.ProjectDetails || model("ProjectDetails", ProjectSchema);
