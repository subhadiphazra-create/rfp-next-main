'use client';

import { useEffect, useMemo, useState } from "react";
import { EChartDataItem, EChartDataItemExtended, FeedbackQuestion, ReviewObject } from "../../types";
import { LoaderCircle, OctagonAlert, TriangleAlert } from "lucide-react";
import { getAllQuestions, getAllReviews } from "@/ikon/utils/api/applicationReviewService";
import { toast } from "sonner";
import { getCurrentUserId } from "@/ikon/utils/actions/auth";
import { getAccountTree } from "@/ikon/utils/api/accountService";
import { getUserMapForCurrentAccount } from "../../utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shadcn/ui/card";
import AccountWiseRatingsChart from "../charts/AccountWiseRatingsChart";
import AccountRatingTrendChart from "../charts/AccountRatingTrendChart";
import UserRatingTrendChart from "../charts/UserRatingTrendChart";
import UserWiseRatingsChart from "../charts/UserWiseRatingsChart";
import moment from "moment";

interface MonthReviewObject extends ReviewObject {
  month: string;
}

export default function ReviewCategoryClient({ questionId }: { questionId: string }) {
  const [fetchingReviews, setFetchingReviews] = useState<boolean>(true);
  const [reviewsError, setReviewsError] = useState<string>('');

  const [accountName, setAccountName] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [userName, setUserName] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [categoryReviews, setCategoryReviews] = useState<ReviewObject[]>([]);
  const [accountWiseRatings, setAccountWiseRatings] = useState<EChartDataItem[]>([]);

  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedUserName, setSelectedUserName] = useState<string>('');

  useEffect(() => {
    if (!fetchingReviews) {
      return;
    }

    const fetchData = async () => {
      try {
        const accountTree = await getAccountTree();
        const userId = await getCurrentUserId();
        const fetchedQuestions: FeedbackQuestion[] = await getAllQuestions() as any || [];
        const fetchedReviews: ReviewObject[] = await getAllReviews() as any || [];

        const currentAccountName = accountTree.ACCOUNT_NAME;

        const fetchedCategoryMap = fetchedQuestions.reduce((map, question) => ({
          ...map,
          [question.QUESTIONS_ID]: question.CATEGORY
        }), {} as Record<string, string>);

        const fetchedCategory = fetchedCategoryMap[questionId] || '';
        const categoryReviews = fetchedReviews.filter((review) => fetchedCategoryMap[review.QUESTIONS_ID] === fetchedCategory);
        const accountExists = categoryReviews.findIndex((review) => review.ACCOUNT_NAME === currentAccountName) >= 0;
        const userExists = categoryReviews.findIndex((review) => review.USER_ID === userId) >= 0;
        let currentUserName = '';

        if (userExists) {
          const userDetailsMap = await getUserMapForCurrentAccount({});
          const userDetails: Record<string, any> = userDetailsMap[userId] || {};
          currentUserName = userDetails.userName;
        }

        const accountWiseRatingMap = categoryReviews.reduce((map, review) => {
          const accountName = review.ACCOUNT_NAME;
          if (map[accountName] === undefined) {
            map[accountName] = { totalRating: 0, count: 0 };
          }

          map[accountName].totalRating += review.RATING || 0;
          ++map[accountName].count;

          return map;
        }, {} as Record<string, { totalRating: number; count: number; }>);

        const accountWiseRatings: EChartDataItem[] = Object.entries(accountWiseRatingMap).map(([accountName, { totalRating, count }]) => ({
          name: accountName,
          value: count ? (totalRating / count) : totalRating
        }));

        setUserId(userExists ? userId : '');
        setUserName(currentUserName);
        setAccountName(accountExists ? currentAccountName : '');
        setCategory(fetchedCategory);
        setCategoryReviews(categoryReviews);
        setAccountWiseRatings(accountWiseRatings);
        setFetchingReviews(false);
      } catch (error) {
        const errorMessage = error?.toString() || null;
        const message = 'Could not fetch category review stats.';
        console.error(message, error);
        toast.error(message + (errorMessage ? ` ${errorMessage}` : ''));
        setFetchingReviews(false);
        setReviewsError(message + (errorMessage ? ` ${errorMessage}` : ''));
      }
    };

    fetchData();
  }, [fetchingReviews]);

  useEffect(() => {
    if (!categoryReviews.length) {
      return;
    }

    let chosedAccountName = accountName;

    if (!chosedAccountName) {
      chosedAccountName = categoryReviews[0].ACCOUNT_NAME;
      setAccountName(chosedAccountName);
    }

    if (!userId || !userName) {
      const currentAccountReviews = categoryReviews.filter((review) => review.ACCOUNT_NAME === chosedAccountName);
      setUserId(currentAccountReviews[0].USER_ID);
      setUserName(currentAccountReviews[0].USER_NAME);
    }

    if (!selectedAccount) {
      setSelectedAccount(accountName);
    }

    if (!selectedUserId) {
      setSelectedUserId(userId);
    }

    if (!selectedUserName) {
      setSelectedUserName(userName);
    }
  }, [categoryReviews, accountName, userId, userName, selectedAccount, selectedUserId, selectedUserName]);

  const accountRatingTrend = useMemo<EChartDataItemExtended[]>(() => {
    if (!selectedAccount) {
      return [];
    }

    const currentAccountReviews: MonthReviewObject[] = categoryReviews
      .filter((review) => review.ACCOUNT_NAME === selectedAccount)
      .map((review) => ({
        ...review,
        month: moment(review.CREATED_AT, 'YYYY-MM-DDTHH:mm:ss.SSSZ').format('MMM-YYYY')
      }));

    const monthWiseReviewMap = currentAccountReviews.reduce((map, review) => {
      const month = review.month;
      if (map[month] === undefined) {
        map[month] = [];
      }

      map[month].push(review);
      return map;
    }, {} as Record<string, ReviewObject[]>);

    return Object.entries(monthWiseReviewMap)
      .map(([month, reviews]) => {
        const rating = reviews.reduce((rate, review) => rate + (review.RATING || 0), 0) / reviews.length;

        const userIdWiseReviewMap = reviews.reduce((map, review) => {
          const userId = review.USER_ID;
          if (map[userId] === undefined) {
            map[userId] = { userName: review.USER_NAME, rating: 0, count: 0 }
          }

          map[userId].rating += review.RATING || 0;
          ++map[userId].count;

          return map;
        }, {} as Record<string, { userName: string, rating: number, count: number }>);

        const userRatings = Object.values(userIdWiseReviewMap).map(({ userName, rating, count }) => {
          return { userName, rating: count ? rating / count : rating };
        });

        const date = moment(month, 'MMM-YYYY');

        return {
          date,
          name: date.format('YYYY/MM/DD'),
          value: rating,
          userRatings
        };
      })
      .sort((a, b) => a.date.isAfter(b.date) ? 1 : a.date.isBefore(b.date) ? -1 : 0)
      .map(({ name, value, userRatings }) => ({ name, value, userRatings }));
  }, [categoryReviews, selectedAccount]);

  const userWiseRatings = useMemo<EChartDataItemExtended[]>(() => {
    if (!selectedAccount) {
      return [];
    }

    const currentAccountReviews = categoryReviews.filter((review) => review.ACCOUNT_NAME === selectedAccount);

    const userWiseRatingMap = currentAccountReviews.reduce((map, review) => {
      const userId = review.USER_ID;
      if (map[userId] === undefined) {
        map[userId] = { userName: review.USER_NAME, totalRating: 0, count: 0 };
      }

      map[userId].totalRating += review.RATING || 0;
      ++map[userId].count;

      return map;
    }, {} as Record<string, { userName: string; totalRating: number; count: number; }>);

    return Object.entries(userWiseRatingMap).map(([userId, { userName, totalRating, count }]) => ({
      userId,
      name: userName,
      value: count ? (totalRating / count) : totalRating
    }));
  }, [categoryReviews, selectedAccount]);

  const userRatingTrend = useMemo<EChartDataItemExtended[]>(() => {
    if (!selectedAccount || !selectedUserId) {
      return [];
    }

    const currentUserReviews = categoryReviews
      .filter((review) => (review.ACCOUNT_NAME === selectedAccount && review.USER_ID === selectedUserId))
      .map((review) => ({
        ...review,
        month: moment(review.CREATED_AT, 'YYYY-MM-DDTHH:mm:ss.SSSZ').format('MMM-YYYY')
      }));

    const monthWiseReviewMap = currentUserReviews.reduce((map, review) => {
      const month = review.month;
      if (map[month] === undefined) {
        map[month] = [];
      }

      map[month].push(review);
      return map;
    }, {} as Record<string, ReviewObject[]>);

    return Object.entries(monthWiseReviewMap)
      .map(([month, reviews]) => {
        const rating = reviews.reduce((rate, review) => rate + (review.RATING || 0), 0) / reviews.length;
        const date = moment(month, 'MMM-YYYY');

        return {
          date,
          name: date.format('YYYY/MM/DD'),
          value: rating
        };
      })
      .sort((a, b) => a.date.isAfter(b.date) ? 1 : a.date.isBefore(b.date) ? -1 : 0)
      .map(({ name, value }) => ({ name, value }));
  }, [[categoryReviews, selectedAccount, selectedUserId]]);

  return (
    <div className="flex flex-col gap-3 h-full">
      <div>
        <div className="text-xl font-semibold">
          {fetchingReviews ? 'CATEGORY' : category}
        </div>
        <div>
          Analyze the statistics of this category of reviews.
        </div>
      </div>
      <div className='h-full overflow-x-hidden overflow-y-auto xl:overflow-y-hidden pe-3 xl:pe-0'>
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
          <div className='h-full w-full grid grid-cols-1 xl:grid-cols-5 xl:grid-rows-2 gap-4'>
            <div className='col-span-1 xl:col-span-3'>
              <Card className='h-full flex flex-col min-h-80 xl:min-h-auto'>
                <CardHeader>
                  <CardTitle>Account Wise Ratings</CardTitle>
                  <CardDescription></CardDescription>
                </CardHeader>
                <CardContent className='h-full'>
                  {accountWiseRatings.length > 0 ? (
                    <AccountWiseRatingsChart data={accountWiseRatings} onAccountSelection={setSelectedAccount} />
                  ) : (
                    <div className='h-full flex flex-col items-center justify-center gap-2'>
                      <TriangleAlert size={32} />
                      <p className='max-w-96 text-center'>
                        Data not available.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className='col-span-1 xl:col-span-2'>
              <Card className='h-full flex flex-col min-h-80 xl:min-h-auto'>
                <CardHeader>
                  <CardTitle>
                    Account Rating Trend &nbsp;
                    {selectedAccount && <span className='text-neutral-500'>( {selectedAccount} )</span>}
                  </CardTitle>
                  <CardDescription></CardDescription>
                </CardHeader>
                <CardContent className='h-full'>
                  {accountRatingTrend.length > 0 ? (
                    <AccountRatingTrendChart data={accountRatingTrend} />
                  ) : (
                    <div className='h-full flex flex-col items-center justify-center gap-2'>
                      <TriangleAlert size={32} />
                      <p className='max-w-96 text-center'>
                        Data not available.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className='col-span-1 xl:col-span-3'>
              <Card className='h-full flex flex-col min-h-80 xl:min-h-auto'>
                <CardHeader>
                  <CardTitle>User wise Ratings</CardTitle>
                  <CardDescription></CardDescription>
                </CardHeader>
                <CardContent className='h-full'>
                  {userWiseRatings.length > 0 ? (
                    <UserWiseRatingsChart data={userWiseRatings} onUserSelection={(userId) => {
                      setSelectedUserId(userId);
                      const review = categoryReviews.find(({ USER_ID }) => USER_ID === userId);
                      setSelectedUserName(review?.USER_NAME || '');
                    }} />
                  ) : (
                    <div className='h-full flex flex-col items-center justify-center gap-2'>
                      <TriangleAlert size={32} />
                      <p className='max-w-96 text-center'>
                        Data not available.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className='col-span-1 xl:col-span-2'>
              <Card className='h-full flex flex-col min-h-80 xl:min-h-auto'>
                <CardHeader>
                  <CardTitle>
                    User Rating Trend &nbsp;
                    {selectedUserName && <span className='text-neutral-500'>( {selectedUserName} )</span>}
                  </CardTitle>
                  <CardDescription></CardDescription>
                </CardHeader>
                <CardContent className='h-full'>
                  {userRatingTrend.length > 0 ? (
                    <UserRatingTrendChart data={userRatingTrend} />
                  ) : (
                    <div className='h-full flex flex-col items-center justify-center gap-2'>
                      <TriangleAlert size={32} />
                      <p className='max-w-96 text-center'>
                        Data not available.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
