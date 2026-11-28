import { asyncHandler, sendSuccess } from "../../shared/http/error.js";

const getCurrentUser = asyncHandler(async (req, res) => sendSuccess(res, req.user));

export default getCurrentUser;
