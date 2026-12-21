import Village from "../models/Village.js";

export async function listActiveVillages(request, response) {
  const villages = await Village.find({ isActive: true })
    .select("name slug district mandal state population households latitude longitude isSampleData")
    .sort({ name: 1 })
    .lean();

  return response.status(200).json({
    success: true,
    data: {
      villages: villages.map((village) => ({ ...village, id: village._id.toString() })),
    },
  });
}
