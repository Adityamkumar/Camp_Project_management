import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const healthCheck = asyncHandler(async (_, res) => {
  res.status(200).json(new ApiResponse(200, "Server is Healthy✅"));
});

export { healthCheck };
