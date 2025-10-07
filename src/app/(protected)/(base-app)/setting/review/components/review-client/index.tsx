'use client';

import { getAllQuestions, getAllReviews } from "@/ikon/utils/api/applicationReviewService";
import { LoaderCircle, OctagonAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ReviewCategoryCard from "../review-category-card";
import { FeedbackQuestion, ReviewObject } from "../../types";
import ReviewPageWrapper from "../page-wrapper";

export default function ReviewClient() {
  const [fetchingReviews, setFetchingReviews] = useState<boolean>(true);
  const [reviewsError, setReviewsError] = useState<string>('');
  const [questions, setQuestions] = useState<FeedbackQuestion[]>([]);
  const [reviews, setReviews] = useState<ReviewObject[]>([]);
  const [ratingData, setRatingData] = useState<any[]>([]);
  const [viewStatsId, setViewStatsId] = useState<string>('');
  const [viewStatsDisabled, setViewStatsDisabled] = useState<boolean>(false);

  useEffect(() => {
    if (!fetchingReviews) {
      return;
    }

    const fetchData = async () => {
      try {
        const fetchedQuestions: FeedbackQuestion[] = await getAllQuestions() as any || [];
        const fetchedReviews: ReviewObject[] = await getAllReviews() as any || [];

        setQuestions(fetchedQuestions);
        setReviews(fetchedReviews);
        setFetchingReviews(false);
      } catch (error) {
        const errorMessage = error?.toString() || null;
        const message = 'Could not fetch feedback questions.';
        console.error(message, error);
        toast.error(message + (errorMessage ? ` ${errorMessage}` : ''));
        setFetchingReviews(false);
        setReviewsError(message + (errorMessage ? ` ${errorMessage}` : ''));
      }
    };

    fetchData();
  }, [fetchingReviews, reviews, questions]);

  useEffect(() => {
    if (!questions.length || !questions.length) {
      return;
    }

    setFetchingReviews(true);

    const ratingWiseData: any[] = [];

    for (const question of questions) {
      if (question.QUESTIONS_TYPE !== 'RATING') {
        continue;
      }

      const questionId = question.QUESTIONS_ID;
      const questionReviews = reviews.filter((review) => review.QUESTIONS_ID === questionId);
      const validReviews = questionReviews.filter((review) => review.RATING !== null);
      const ratingCount = validReviews.length;
      const averageRating = validReviews.reduce((final, review) => final + (review.RATING || 0), 0) / (ratingCount || 1);
      const starMap = validReviews.reduce((map, review) => {
        const rating = review.RATING;
        if (rating !== null) {
          if (map[rating] === undefined) {
            map[rating] = 0;
          }

          ++map[rating];
        }

        return map;
      }, {} as Record<number, number>);

      ratingWiseData.push({
        questionId,
        qusetionCategory: question.CATEGORY,
        ratingCount,
        averageRating,
        starData: Object.entries(starMap).map(([star, count]) => ({ star, count }))
      });
    }

    setRatingData(ratingWiseData);

    setFetchingReviews(false);
  }, [reviews, questions]);

  const onViewStats = (questionId: string) => {
    setViewStatsId(questionId);
    setViewStatsDisabled(true);
  };

  return (
    <ReviewPageWrapper>
      <div className='h-full overflow-y-auto'>
        {fetchingReviews ? (
          <div className='h-full flex items-center justify-center'>
            <LoaderCircle className='animate-spin' size={64} />
          </div>
        ) : reviewsError ? (
          <div className='h-full flex flex-col items-center justify-center gap-3'>
            <OctagonAlert size={64} color="#cc0000" />
            <p className='max-w-96 text-center'>
              {reviewsError}
            </p>
          </div>
        ) : (
          <div className="h-full w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 auto-rows-min gap-4 pe-3">
            {ratingData.map((ratingObject) => (
              <ReviewCategoryCard
                key={ratingObject.questionId}
                questionId={ratingObject.questionId}
                qusetionCategory={ratingObject.qusetionCategory}
                ratingCount={ratingObject.ratingCount}
                averageRating={ratingObject.averageRating}
                starData={ratingObject.starData}
                viewStatsDisabled={viewStatsDisabled}
                onViewStats={onViewStats}
                viewingStats={ratingObject.questionId === viewStatsId}
              />
            ))}
          </div>
        )}
      </div>
    </ReviewPageWrapper>
  );
}
