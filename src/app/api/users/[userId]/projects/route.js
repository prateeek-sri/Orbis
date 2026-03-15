import db from "@/lib/connectDb";
import User from "@/models/userModel";
import { getLoggedUser } from "@/lib/auth";

/** GET created, joined, contributed projects for a user. Respects isPrivate. */
export async function GET(request, { params }) {
  await db();
  const { userId } = await params;
  const viewer = await getLoggedUser();

  const target = await User.findById(userId).select("isPrivate followers following").lean();
  if (!target) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const viewerId = viewer?._id?.toString();
  const isSelf = viewerId === userId;
  const isFollowing = (target.followers || []).some((f) => f.toString() === viewerId);
  const isFollowedBy = (target.following || []).some((f) => f.toString() === viewerId);
  const canSee = isSelf || !target.isPrivate || isFollowing || isFollowedBy;

  if (!canSee) {
    return Response.json({ created: [], joined: [], contributed: [], private: true }, { status: 200 });
  }

  const user = await User.findById(userId)
    .populate("createdProjects", "title tags difficulty isOpen ownerId")
    .populate("joinedProjects", "title tags difficulty isOpen ownerId")
    .populate("contributedProjects", "title tags difficulty isOpen ownerId")
    .lean();

  const created = (user.createdProjects || []).map((p) => ({ ...p, role: "owner" }));
  const joined = (user.joinedProjects || []).map((p) => ({ ...p, role: "member" }));
  const contributed = (user.contributedProjects || []).map((p) => ({ ...p, role: "contributor" }));

  return Response.json({
    created,
    joined,
    contributed,
    private: false,
  }, { status: 200 });
}
