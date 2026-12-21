import User from "../models/User.js";

export async function listUsers(request, response) {
  const filter =
    request.user.roles.includes("District Admin")
      ? {}
      : { villageId: request.user.villageId };

  const users = await User.find(filter)
    .select("name email phone roles villageId preferredLanguage isActive createdAt")
    .populate("villageId", "name district")
    .sort({ name: 1 })
    .limit(200)
    .lean();

  return response.status(200).json({
    success: true,
    data: { users },
  });
}

