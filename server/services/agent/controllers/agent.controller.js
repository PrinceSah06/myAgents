import axios from "axios";
import { graph } from "../graph/graph.js";
import { addMessage } from "../config/memory.js";
import { AppError, asyncHandler, sendSuccess } from "../../../shared/http/error.js";

const chatServiceUrl = (path) =>
  `${process.env.CHAT_SERVICE.replace(/\/$/, "")}${path}`;

export const agent = asyncHandler(async (req, res) => {
    const { prompt, conversationId } = req.body;
    const userId = req.get("x-user-id");

    if (
      !userId ||
      typeof prompt !== "string" ||
      !prompt.trim() ||
      !conversationId
    ) {
      throw new AppError(400, "VALIDATION_ERROR", "prompt and conversationId are required");
    }

    const requestConfig = { headers: { "x-user-id": userId } };
    const messagePayload = {
      conversationId,
      role: "user",
      content: prompt.trim(),
    };
    await axios.post(
      chatServiceUrl("/save-message"),
      messagePayload,
      requestConfig,
    );

    const result = await graph.invoke({
      prompt,
      conversationId,
      userId,
    });

    const response = result.aiResponse;

    if (typeof response !== "string" || !response) {
      throw new AppError(502, "EMPTY_AGENT_RESPONSE", "The agent did not return a response");
    }

    await axios.post(
      chatServiceUrl("/save-message"),
      {
        conversationId,
        role: "assistant",
        content: response,
      },
      requestConfig,
    );

    await addMessage(conversationId, "user", prompt.trim(), userId);
    await addMessage(conversationId, "assistant", response, userId);

    return sendSuccess(res, { message: response });
});
