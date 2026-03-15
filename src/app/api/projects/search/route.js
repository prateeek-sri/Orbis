import mongoose from "mongoose";
import db from "@/lib/connectDb";
import Project from "@/models/projectModel";

export async function POST(request) {
  await db();
  const { tags = [], excludeIds = [] } = await request.json();
  const exclude = (excludeIds || []).map((id) => new mongoose.Types.ObjectId(id));
  let projects = [];
  if (tags.length > 0) {
    projects = await Project.find({
      tags: { $all: tags },
      _id: exclude.length ? { $nin: exclude } : { $exists: true },
      isOpen: true,
    })
      .limit(20)
      .populate("ownerId", "username avatar");
  }
  else {
    projects = await Project.aggregate([
      { $match: { _id: exclude.length ? { $nin: exclude } : { $exists: true }, isOpen: true } },
      { $sample: { size: 20 } },
      { $lookup: { from: "users", localField: "ownerId", foreignField: "_id", as: "ownerId", pipeline: [{ $project: { username: 1, avatar: 1 } }] } },
      { $unwind: { path: "$ownerId", preserveNullAndEmptyArrays: true } },
    ]);
  }
    return Response.json(projects, { status: 200 });
}