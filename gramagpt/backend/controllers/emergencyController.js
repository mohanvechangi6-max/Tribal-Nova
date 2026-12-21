import Facility from "../models/Facility.js";
import Village from "../models/Village.js";
import { resolveContentVillage } from "./contentController.js";

const nationalContacts = [
  { id: "112", labelKey: "policeFireMedical", phone: "112" },
  { id: "108", labelKey: "ambulance", phone: "108" },
  { id: "100", labelKey: "police", phone: "100" },
  { id: "101", labelKey: "fire", phone: "101" },
  { id: "1098", labelKey: "childHelpline", phone: "1098" },
];

export async function listEmergencyContacts(request, response) {
  const resolvedVillage = await resolveContentVillage(request, request.query.villageId);
  const [village, facilities] = await Promise.all([
    Village.findById(resolvedVillage._id)
      .select("name contactPhone isSampleData")
      .lean(),
    Facility.find({
      villageId: resolvedVillage._id,
      isActive: true,
      type: { $in: ["health", "government"] },
      contactPhone: { $exists: true, $nin: [""] },
    })
      .select("name type address contactPhone isSampleData")
      .sort({ type: 1, name: 1 })
      .lean(),
  ]);
  const localContacts = [];
  if (village.contactPhone) {
    localContacts.push({
      id: `village-${village._id}`,
      labelKey: "villageOffice",
      name: village.name,
      phone: village.contactPhone,
      isSampleData: village.isSampleData,
    });
  }
  for (const facility of facilities) {
    localContacts.push({
      id: facility._id.toString(),
      labelKey: facility.type === "health" ? "healthFacility" : "governmentOffice",
      name: facility.name,
      address: facility.address,
      phone: facility.contactPhone,
      isSampleData: facility.isSampleData,
    });
  }

  return response.status(200).json({
    success: true,
    data: {
      village: { id: village._id.toString(), name: village.name, isSampleData: village.isSampleData },
      nationalContacts,
      localContacts,
    },
  });
}
