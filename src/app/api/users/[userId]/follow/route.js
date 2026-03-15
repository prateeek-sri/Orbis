import db from "@/lib/connectDb";
import User from "@/models/userModel";
import { getLoggedUser } from "@/lib/auth";

export async function POST(request, { params }) {
  await db();
  const viewer = await getLoggedUser();
  if (!viewer) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { userId } = await params;
  if (viewer._id.toString() === userId) {
    return Response.json({ error: "Cannot follow yourself" }, { status: 400 });
  }

  const target = await User.findById(userId);
  if (!target) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const vId = viewer._id;
  const alreadyFollowing = (target.followers || []).some((f) => f.toString() === vId.toString());
  if (alreadyFollowing) {
    return Response.json({ message: "Already following", isFollowing: true }, { status: 200 });
  }

  await User.findByIdAndUpdate(userId, { $addToSet: { followers: vId } });
  await User.findByIdAndUpdate(vId, { $addToSet: { following: target._id } });

  return Response.json({ message: "Following", isFollowing: true }, { status: 200 });
}

export async function DELETE(request, { params }) {
  await db();
  const viewer = await getLoggedUser();
  if (!viewer) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { userId } = await params;

  const target = await User.findById(userId);
  if (!target) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const vId = viewer._id;
  await User.findByIdAndUpdate(userId, { $pull: { followers: vId } });
  await User.findByIdAndUpdate(vId, { $pull: { following: target._id } });

  return Response.json({ message: "Unfollowed", isFollowing: false }, { status: 200 });
}
