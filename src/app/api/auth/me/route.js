import { getLoggedUser } from "@/lib/auth";
import db from "@/lib/connectDb";
import User from "@/models/userModel";

export async function GET() {
  await db();
  const user = await getLoggedUser();
  return Response.json(user, { status: 200 });
}

export async function PUT(request) {
  await db();
  const user = await getLoggedUser();
  if (!user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const { username, avatar, bio, skills, isPrivate, basicInfo = {}, account = {} } = body;

  if (typeof isPrivate === "boolean") user.isPrivate = isPrivate;
  if (Array.isArray(skills)) user.skills = skills;

  if (username !== undefined && username !== user.username) {
    const existingUser = await User.findOne({ username });
    if (existingUser && existingUser._id.toString() !== user._id.toString()) {
      return Response.json({ message: "Username already taken" }, { status: 400 });
    }
    user.username = username;
  }
  if (avatar !== undefined) user.avatar = avatar || "";
  if (bio !== undefined) user.bio = bio || "";

  if (!user.basicInfo) user.basicInfo = {};
  if (basicInfo.name !== undefined) user.basicInfo.name = basicInfo.name || "";
  if (basicInfo.gender !== undefined) user.basicInfo.gender = basicInfo.gender || "";
  if (basicInfo.location && typeof basicInfo.location === "object") {
    user.basicInfo.location = {
      country: basicInfo.location.country ?? "",
      state: basicInfo.location.state ?? "",
      city: basicInfo.location.city ?? "",
    };
  }
  if (basicInfo.work !== undefined) {
    if (!Array.isArray(basicInfo.work)) {
      return Response.json({ message: "Invalid work data" }, { status: 400 });
    }
    user.basicInfo.work = basicInfo.work;
  }
  if (basicInfo.education !== undefined) {
    if (!Array.isArray(basicInfo.education)) {
      return Response.json({ message: "Education data must be an array" }, { status: 400 });
    }
    user.basicInfo.education = basicInfo.education;
  }
  if (basicInfo.birthday !== undefined) {
    const date = basicInfo.birthday ? new Date(basicInfo.birthday) : null;

    if (date && isNaN(date.getTime())) {
      return Response.json({ message: "Invalid birthday" }, { status: 400 });
    }

    user.basicInfo.birthday = date;
  }

  if (!user.account) user.account = {};
  if (account.github !== undefined) user.account.github = account.github || "";
  if (account.linkedin !== undefined) user.account.linkedin = account.linkedin || "";
  if (account.leetcode !== undefined) user.account.leetcode = account.leetcode || "";
  if (account.gmail !== undefined) user.account.gmail = account.gmail || "";
  if (account.portfolio !== undefined) user.account.portfolio = account.portfolio || "";

  await user.save();
  const updated = await User.findById(user._id).select("-password -__v").lean();
  return Response.json(updated, { status: 200 });
}