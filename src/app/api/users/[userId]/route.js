import db from "@/lib/connectDb";
import User from "@/models/userModel";
import { getLoggedUser } from "@/lib/auth";
import Model from "@/models/projectModel";

/** GET public profile. Respects isPrivate: if target is private and viewer is not following, return basic only. */
export async function GET(request, { params }) {
    await db();
    const { userId } = await params;
    const viewer = await getLoggedUser();
    if (!viewer) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const target = await User.findById(userId)
        .select("-password -email -__v")
        .populate("followers", "username avatar")
        .populate("following", "username avatar")
        .lean();

    if (!target) {
        return Response.json({ error: "User not found" }, { status: 404 });
    }
    //   console.log("Followers:", target.followers);
    //   console.log("Following:", target.following);

    const isSelf = viewer && viewer._id.toString() === userId;
    const viewerId = viewer?._id?.toString();
    const isFollowing = viewerId && (target.followers || []).some((f) => (f._id || f).toString() === viewerId);
    const canSeeFull = isSelf || !target.isPrivate || isFollowing;

    const basic = {
        _id: target._id,
        username: target.username,
        avatar: target.avatar,
        bio: target.bio,
        skills: target.skills,
        basicInfo: target.basicInfo,
        account: target.account,
        isPrivate: target.isPrivate,
        followersCount: (target.followers || []).length,
        followingCount: (target.following || []).length,
        isSelf,
        isFollowing,
        canSeeFull,
    };

    if (!canSeeFull) {
        return Response.json({ ...basic, createdProjects: [], joinedProjects: [], contributedProjects: [], followers: [], following: [] }, { status: 200 });
    }

    const full = await User.findById(userId)
        .select("-password -email -__v")
        .populate("createdProjects", "title description tags difficulty isOpen")
        .populate("joinedProjects", "title description tags difficulty isOpen")
        .populate("contributedProjects", "title description tags difficulty isOpen")
        .populate("followers", "username avatar")
        .populate("following", "username avatar")
        .lean();

    return Response.json({ ...full, isSelf, isFollowing, canSeeFull: true }, { status: 200 });
}

export async function PATCH(request, { params }) {
  await db();
  const { userId } = await params;
  const viewer = await getLoggedUser();

  if (!viewer) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  if (viewer._id.toString() !== userId) {
    return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 });
  }

  try {
    const body = await request.json();

    // Only allow updating specific fields
    const updateFields = {};
    if (body.username !== undefined) updateFields.username = body.username;
    if (body.avatar !== undefined) updateFields.avatar = body.avatar;
    if (body.bio !== undefined) updateFields.bio = body.bio;
    if (body.skills !== undefined) updateFields.skills = body.skills;
    if (body.isPrivate !== undefined) updateFields.isPrivate = body.isPrivate;
    if (body.basicInfo !== undefined) updateFields.basicInfo = body.basicInfo;
    if (body.account !== undefined) updateFields.account = body.account;
    if (body.banner !== undefined) updateFields.banner = body.banner;

    const updatedUser = await User.findByIdAndUpdate(userId, updateFields, {
      new: true,
      runValidators: true,
    }).select("-password -__v");

    return new Response(JSON.stringify(updatedUser), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Failed to update user" }), { status: 500 });
  }
}
