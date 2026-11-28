import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import { AppError, asyncHandler, sendSuccess } from "../../../shared/http/error.js";

const getUserId = (req) => {
  const userId = req.get("x-user-id");
  if (!userId) throw new AppError(401, "UNAUTHORIZED", "A valid user session is required");
  return userId;
};

const requireText = (value, field, maxLength = 10_000) => {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(400, "VALIDATION_ERROR", `${field} is required`);
  }
  if (value.trim().length > maxLength) {
    throw new AppError(400, "VALIDATION_ERROR", `${field} must be at most ${maxLength} characters`);
  }
  return value.trim();
};

export const createConversation = asyncHandler(async (req, res) => {
  const conversation = await Conversation.create({ userId: getUserId(req) });
  return sendSuccess(res, conversation, { status: 201 });
});




export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ userId: getUserId(req) }).sort({ updatedAt: -1 });
  return sendSuccess(res, conversations);
});



export const updateConversation = asyncHandler(async (req, res) => {
  const { id } = req.body;
  if (!id) throw new AppError(400, "VALIDATION_ERROR", "Conversation id is required");
  const title = requireText(req.body.title, "Title", 120);
  const conversation = await Conversation.findOneAndUpdate(
    { _id: id, userId: getUserId(req) },
    { title },
    { new: true, runValidators: true },
  );
  if (!conversation) throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found");
  return sendSuccess(res, conversation);
});



export const saveMessage = asyncHandler(async (req, res) => {
  const { conversationId, role } = req.body;
  if (!conversationId || !["user", "assistant"].includes(role)) {
    throw new AppError(400, "VALIDATION_ERROR", "conversationId and a valid role are required");
  }
  const conversation = await Conversation.findOne({ _id: conversationId, userId: getUserId(req) });
  if (!conversation) throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found");
  const message = await Message.create({ conversationId, role, content: requireText(req.body.content, "Content") });
  return sendSuccess(res, message, { status: 201 });
});

export const getMessage = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const conversation = await Conversation.findOne({ _id: conversationId, userId: getUserId(req) });
  if (!conversation) throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found");
  const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
  return sendSuccess(res, messages);
});




// 3:41:44
