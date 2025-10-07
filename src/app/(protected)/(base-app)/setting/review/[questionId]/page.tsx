import ReviewCategoryClient from "../components/review-category-client";

export default function ReviewCategoryPage({ params }: { params: { questionId: string } }) {
  const { questionId } = params;
  return <ReviewCategoryClient questionId={questionId} />;
}
