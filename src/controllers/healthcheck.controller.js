import { asyncHandler } from "../helpers/asynchandlers.js";
import { ApiResponse } from "../helpers/apiResponses.js";

const healthCheck = asyncHandler(async (req, res) => {
  //TODO: build a healthCheck response that simply returns the OK status as json with a message
  res.status(200).json(new ApiResponse(200, "Everything is working well"));
});

export { healthCheck };
