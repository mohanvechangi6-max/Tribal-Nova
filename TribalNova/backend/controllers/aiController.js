import ChatSession from "../models/ChatSession.js";
import AppError from "../utils/appError.js";
import { findRelevantSchemes, generateGeminiReply } from "../services/aiService.js";

const conversationContextLimit = 12;
const mySchemeUrl = "https://www.myscheme.gov.in/";

const medicalTerms = /\b(?:health|medical|medicine|medication|symptom|diagnos\w*|treat\w*|doctor|hospital|disease|clinic)\b|వైద్య|ఆరోగ్య|మందు|లక్షణ|చికిత్స|డాక్టర్|ఆసుపత్రి|स्वास्थ्य|चिकित्सा|दवा|लक्षण|इलाज|डॉक्टर|अस्पताल/iu;
const schemeTerms = /\b(?:scheme|schemes|eligib\w*|qualif\w*|entitled|benefit|benefits|subsidy|pension|who can apply|can i apply)\b|పథకం|పథకాలు|అర్హత|యోజన|पात्रता|लाभ/iu;
const medicalSafetyNotes = {
  en: "Health information here is for general awareness only, not a diagnosis or treatment. Please consult a qualified doctor. For an emergency, call 112 or 108.",
  te: "ఈ ఆరోగ్య సమాచారం సాధారణ అవగాహన కోసం మాత్రమే; ఇది నిర్ధారణ లేదా చికిత్స కాదు. అర్హత కలిగిన వైద్యుడిని సంప్రదించండి. అత్యవసర పరిస్థితిలో 112 లేదా 108కు కాల్ చేయండి.",
  hi: "यह स्वास्थ्य जानकारी केवल सामान्य जागरूकता के लिए है, निदान या उपचार नहीं। कृपया योग्य डॉक्टर से सलाह लें। आपात स्थिति में 112 या 108 पर कॉल करें।",
};
const eligibilityQuestion = /\b(?:eligib\w*|qualif\w*|who can apply|can i apply|am i entitled)\b|పాత్రత|అర్హత|అర్హుడ|అర్హురాల|पात्रता|पात्र|योग्य|कौन आवेदन|क्या मैं आवेदन/iu;
const eligibilityNotes = {
  en: "I cannot determine personal eligibility or confirm current criteria. Please use the official sources linked below and verify your situation at your Mandal office.",
  te: "మీ వ్యక్తిగత అర్హతను లేదా ప్రస్తుత నిబంధనలను నేను నిర్ధారించలేను. క్రింది అధికారిక మూలాలను చూడండి; మీ పరిస్థితిని మండల కార్యాలయంలో నిర్ధారించండి.",
  hi: "मैं आपकी व्यक्तिगत पात्रता या वर्तमान शर्तों की पुष्टि नहीं कर सकता। नीचे दिए आधिकारिक स्रोत देखें और अपनी स्थिति की पुष्टि मंडल कार्यालय में करें।",
};

function serializeMessage(message) {
  return {
    id: message._id?.toString(),
    role: message.role,
    text: message.text,
    createdAt: message.createdAt,
    sourceUrls: message.sourceUrls || [],
  };
}

function serializeSession(session, includeMessages = false) {
  const messages = session.messages || [];
  const lastMessage = messages[messages.length - 1];
  return {
    id: session._id.toString(),
    title: session.title,
    updatedAt: session.updatedAt,
    messageCount: messages.length,
    preview: lastMessage?.text?.slice(0, 140) || "",
    isSampleData: Boolean(session.isSampleData),
    ...(includeMessages ? { messages: messages.map(serializeMessage) } : {}),
  };
}

export async function listChatSessions(request, response) {
  const sessions = await ChatSession.find({
    userId: request.user._id,
    isSampleData: false,
  })
    .select("title updatedAt messages isSampleData")
    .sort({ updatedAt: -1 })
    .limit(30)
    .lean();
  return response.status(200).json({
    success: true,
    data: { sessions: sessions.map((session) => serializeSession(session)) },
  });
}

export async function getChatSession(request, response) {
  const session = await ChatSession.findOne({
    _id: request.params.sessionId,
    userId: request.user._id,
    isSampleData: false,
  }).lean();
  if (!session) throw new AppError("Chat session was not found", 404);
  return response.status(200).json({
    success: true,
    data: { session: serializeSession(session, true) },
  });
}

export async function clearChatSession(request, response) {
  const result = await ChatSession.deleteOne({
    _id: request.params.sessionId,
    userId: request.user._id,
    isSampleData: false,
  });
  if (!result.deletedCount) throw new AppError("Chat session was not found", 404);
  return response.status(200).json({
    success: true,
    data: { sessionId: request.params.sessionId },
  });
}

export async function chat(request, response) {
  const message = request.body.message.trim();
  const language = request.body.language || request.user.preferredLanguage || "te";
  let session;

  if (request.body.sessionId) {
    session = await ChatSession.findOne({
      _id: request.body.sessionId,
      userId: request.user._id,
      isSampleData: false,
    });
    if (!session) throw new AppError("Chat session was not found", 404);
  }

  const schemes = await findRelevantSchemes(message, request.user.villageId);
  const history = (session?.messages || [])
    .slice(-conversationContextLimit)
    .map((item) => ({ role: item.role, text: item.text }));
  const generatedAnswer = await generateGeminiReply({
    language,
    messages: [...history, { role: "user", text: message }],
    schemes,
    topic: request.body.topic || "general",
  });
  const answer = eligibilityQuestion.test(message)
    ? eligibilityNotes[language] || eligibilityNotes.te
    : generatedAnswer;
  const reply = medicalTerms.test(message)
    ? `${answer}\n\n${medicalSafetyNotes[language] || medicalSafetyNotes.te}`
    : answer;
  const sourceUrls = [...new Set([
    ...schemes.map((scheme) => scheme.officialSourceUrl),
    ...(!schemes.length && schemeTerms.test(message) ? [mySchemeUrl] : []),
  ])];

  if (!session) {
    session = new ChatSession({
      userId: request.user._id,
      villageId: request.user.villageId || null,
      title: message.slice(0, 160),
      messages: [],
      isSampleData: false,
    });
  } else if (session.messages.length === 0) {
    session.title = message.slice(0, 160);
  }

  session.messages.push(
    { role: "user", text: message },
    { role: "assistant", text: reply, sourceUrls },
  );
  await session.save();

  return response.status(200).json({
    success: true,
    data: {
      session: serializeSession(session, true),
      reply: serializeMessage(session.messages[session.messages.length - 1]),
    },
  });
}
