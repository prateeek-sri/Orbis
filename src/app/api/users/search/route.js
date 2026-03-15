import db from "@/lib/connectDb";
import User from "@/models/userModel";

export async function GET(request) {
  await db();
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const skillsParam = searchParams.get("skills");
  const skills = skillsParam ? skillsParam.split(",").map((s) => s.trim()).filter(Boolean) : [];

  const filter = {};
  if (q) {
    filter.$or = [
      { username: { $regex: q, $options: "i" } },
      { "basicInfo.name": { $regex: q, $options: "i" } },
    ];
  }
  if (skills.length > 0) {
    filter.skills = { $in: skills };
  }

  const users = await User.find(filter)
    .select("-password -email -__v")
    .limit(30)
    .lean();

  return Response.json(users, { status: 200 });
}
