import ikonBaseApi from "../ikonBaseApi";

export const getAllQuestions = async (): Promise<Record<string, string>> => {
  const result = await ikonBaseApi({
    service: "applicationReviewService",
    operation: "getAllQuestions",
    arguments_: [],
  });
  return result.data;
};

export const getAllReviews = async (): Promise<Record<string, string>> => {
  const result = await ikonBaseApi({
    service: "applicationReviewService",
    operation: "getAllReviews",
    arguments_: [],
  });
  return result.data;
};

export const createApplicationReview = async ({
  userId,
  questionsId,
  accountId,
  rating,
  reviewText,
}: {
  userId: string;
  questionsId: string;
  accountId: string;
  rating: number | null;
  reviewText: string;
}): Promise<any> => {
  const result = await ikonBaseApi({
    service: "applicationReviewService",
    operation: "createApplicationReview",
    arguments_: [userId, questionsId, accountId, rating, reviewText],
  });
  return result.data;
};
