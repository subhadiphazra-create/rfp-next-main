'use client';

import { getActiveAccountId } from "@/ikon/utils/actions/account";
import { getCurrentUserId, signOut } from "@/ikon/utils/actions/auth";
import { createApplicationReview, getAllQuestions } from "@/ikon/utils/api/applicationReviewService";
import { Button } from "@/shadcn/ui/button";
import { Checkbox } from "@/shadcn/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/shadcn/ui/dialog";
import { Input } from "@/shadcn/ui/input";
import { Label } from "@/shadcn/ui/label";
import { RadioGroup, RadioGroupItem } from "@/shadcn/ui/radio-group";
import { Textarea } from "@/shadcn/ui/textarea";
import { Angry, ChevronDown, Frown, Laugh, LoaderCircle, LogOut, Meh, Send, Smile, TriangleAlert } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";

interface Props {
  open?: boolean;
  children?: ReactNode;
}

type RatingOption = '' | '1' | '2' | '3' | '4' | '5';

type FeedbackQuestionType = 'RATING' | 'MULTIPLE_CHOICE' | 'OPEN_ENDED';

interface FeedbackQuestion {
  CATEGORY: string;
  OPTIONS: string;
  QUESTIONS_ID: string;
  QUESTIONS_TEXT: string;
  QUESTIONS_TYPE: FeedbackQuestionType;
}

const RATING_POTIONS = [
  {
    value: '1',
    icon: <Angry size={64} color="#ff0000" strokeWidth={1.5} />,
    label: 'Very Poor',
  },
  {
    value: '2',
    icon: <Frown size={64} color="#b81f14" strokeWidth={1.5} />,
    label: 'Poor',
  },
  {
    value: '3',
    icon: <Meh size={64} color="#d17915" strokeWidth={1.5} />,
    label: 'Neutral',
  },
  {
    value: '4',
    icon: <Smile size={64} color="#aacc00" strokeWidth={1.5} />,
    label: 'Good',
  },
  {
    value: '5',
    icon: <Laugh size={64} color="#59ff00" strokeWidth={1.5} />,
    label: 'Excellent',
  }
];

export default function ReviewDialog({ open = false, children }: Props) {
  const [dialogOpen, setDialogOpen] = useState<boolean>(open);
  const [skipping, setSkipping] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [loggingOut, setLoggingOut] = useState<boolean>(false);
  const [rating, setRating] = useState<RatingOption>('');
  const [showWarning, setShowWarning] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');
  const [moreOpend, setMoreOpened] = useState<boolean>(false);
  const [fetchingQuestions, setFetchingQuestions] = useState<boolean>(true);
  const [questionsError, setQuestionsError] = useState<string>('');
  const [questions, setQuestions] = useState<FeedbackQuestion[]>([]);
  const [questionTypeMap, setQuestionTypeMap] = useState<Record<string, FeedbackQuestionType>>({});
  const [answers, setAnswers] = useState<Record<string, string | Set<string>>>({});

  useEffect(() => {
    if (!fetchingQuestions) {
      return;
    }

    const fetchData = async () => {
      try {
        const fetchedQuestions: FeedbackQuestion[] = await getAllQuestions() as any || [];

        setQuestions(fetchedQuestions);
        setQuestionTypeMap(fetchedQuestions.reduce((map, question) => ({
          ...map,
          [question.QUESTIONS_ID]: question.QUESTIONS_TYPE
        }), {}));
        setFetchingQuestions(false);
      } catch (error) {
        const errorMessage = error?.toString() || null;
        const message = 'Could not fetch feedback questions.';
        console.error(message, error);
        toast.error(message + (errorMessage ? ` ${errorMessage}` : ''));
        setFetchingQuestions(false);
        setQuestionsError(message + (errorMessage ? ` ${errorMessage}` : ''));
      }
    };

    fetchData();
  }, [rating, fetchingQuestions, questions]);

  useEffect(() => {
    if (rating) {
      setShowWarning(false);
    }
  }, [rating]);

  const handleSkipAndLogout = async () => {
    setSkipping(true);
    await signOut();
    setDialogOpen(false);
    setSkipping(false);
  };

  const handleSubmitAndLogout = async () => {
    setSubmitting(true);

    try {
      const userId = await getCurrentUserId();
      const accountId = await getActiveAccountId();
      const question: FeedbackQuestion | undefined = questions.find((question) => question.CATEGORY === 'Overall Experience');
      const parsedRate = parseInt(rating);

      if (isNaN(parsedRate)) {
        setSubmitting(false);
        setShowWarning(true);
        return;
      }

      if (question) {
        await createApplicationReview({
          userId,
          accountId,
          questionsId: question.QUESTIONS_ID,
          reviewText: feedback,
          rating: parsedRate,
        });
      }

      for (const questionsId in answers) {
        const answer = answers[questionsId];
        const questionType = questionTypeMap[questionsId];
        let rating = null;
        let reviewText = '';

        if (questionType === 'RATING') {
          const parsedRate = parseInt(answer as string);
          rating = isNaN(parsedRate) ? null : parsedRate;
        } else if (questionType === 'MULTIPLE_CHOICE') {
          reviewText = Array.from(answer).join(',');
        } else if (questionType === 'OPEN_ENDED') {
          reviewText = answer as string;
        } else {
          continue;
        }

        await createApplicationReview({
          userId,
          accountId,
          questionsId,
          rating,
          reviewText,
        });
      }
    } catch (error) {
      const errorMessage = error?.toString() || null;
      const message = 'Could not submit feedback.';
      console.error(message, error);
      toast.error(message + (errorMessage ? ` ${errorMessage}` : ''));
    }

    setSubmitting(false);
    setLoggingOut(true);
    await signOut();
    setDialogOpen(false);
    setLoggingOut(false);
  };

  const disable = skipping || submitting || loggingOut;

  return (
    <Dialog
      modal={true}
      open={dialogOpen}
      onOpenChange={(open) => {
        setDialogOpen(open);

        if (!open) {
          setSkipping(false);
          setSubmitting(false);
          setLoggingOut(false);
          setRating('');
          setShowWarning(false);
          setFeedback('');
          setMoreOpened(false);
          setFetchingQuestions(true);
          setQuestionsError('');
          setQuestions([]);
          setQuestionTypeMap({});
          setAnswers({});
        }
      }}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent
        className="max-w-full lg:max-w-3xl max-h-full overflow-auto"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Feedback</DialogTitle>
          <DialogDescription>
            Please provide feedback about our application.
          </DialogDescription>
        </DialogHeader>

        <div className='flex flex-col gap-4 w-full h-full'>
          <div className='flex justify-center'>
            <RadioGroup
              className="flex items-center gap-6"
              value={rating || undefined}
              onValueChange={(value: RatingOption) => setRating(value)}
              disabled={disable}
            >
              {RATING_POTIONS.map(({ value, icon, label }) => (
                <div
                  key={`review-rating-option-${value}`}
                  className="flex items-center space-x-1"
                >
                  <RadioGroupItem value={value} id={`review-rating-option-${value}`} hidden />
                  <Label
                    htmlFor={`review-rating-option-${value}`}
                    className={`flex flex-col items-center gap-3 p-2 border-4 rounded-2xl border-transparent duration-150${rating === value
                      ?
                      ` border-4 border-sky-500 ${disable ? '' : ' hover:border-sky-600/50'}`
                      : disable
                        ? ''
                        : ' hover:border-gray-600/50'
                      }${disable ? ' cursor-not-allowed' : ' cursor-pointer'}`}
                  >
                    {icon}
                    {label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {showWarning && (
            <h5 className="text-center text-red-500">
              You have to choose the overall rating.
            </h5>
          )}

          <div>
            <Textarea
              placeholder="Your feedback..."
              rows={3}
              className="max-h-[200px]"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              disabled={disable}
            ></Textarea>
          </div>

          {rating && (
            <div>
              <Button
                variant='outline'
                className='border-none px-1 py-0 h-auto underline text-sky-500 duration-150 gap-1 items-end hover:text-blue-700 hover:bg-transparent'
                onClick={() => setMoreOpened((prev) => !prev)}
                disabled={disable}
              >
                {moreOpend ? 'Hide' : 'Tell use more'}
                <ChevronDown
                  size={16}
                  strokeWidth={1.5}
                  className={`duration-200${moreOpend ? ' rotate-180' : ''}`}
                />
              </Button>

              <div className={`px-2 flex flex-col items-start gap-4 duration-200${moreOpend ?
                ' mt-4 overflow-y-auto max-h-[35vh] h-fit' :
                ' h-0 overflow-hidden'
                }`}>

                {fetchingQuestions ? (
                  <div className='h-48 w-full flex items-center justify-center'>
                    <LoaderCircle className='animate-spin' size={40} />
                  </div>
                ) : questionsError ? (
                  <div className='h-48 w-full flex flex-col items-center justify-center'>
                    <TriangleAlert size={40} color="#cc0000" />
                    <p className='max-w-96 text-center'>
                      {questionsError}
                    </p>
                  </div>
                ) : (
                  <>
                    {questions
                      .filter((question) => question.CATEGORY !== 'Overall Experience')
                      .map((question) => {
                        const questionId = question.QUESTIONS_ID;
                        // const questionType = 'OPEN_ENDED';
                        const questionType = question.QUESTIONS_TYPE;
                        let options: any[] = [];
                        let value: any = answers[questionId];

                        if (questionType === 'RATING') {
                          try {
                            const optionObject: Record<string, number> = JSON.parse(question.OPTIONS);
                            options = Object.entries(optionObject)
                              .sort(([, a], [, b]) => b - a)
                              .map(([label, value]) => ({ label, value }));
                          } catch (error) {
                            console.warn(`Could not load options for question -> ${question.QUESTIONS_TEXT}`, error);
                          }
                        } else if (questionType === 'MULTIPLE_CHOICE') {
                          try {
                            options = JSON.parse(question.OPTIONS);
                          } catch (error) {
                            console.warn(`Could not load options for question -> ${question.QUESTIONS_TEXT}`, error);
                          }
                        }

                        return (
                          <div key={questionId} className="w-full">
                            {questionType === 'OPEN_ENDED' ? (
                              <Label htmlFor={questionId}>{question.QUESTIONS_TEXT}</Label>
                            ) : (
                              <p title={question.CATEGORY} id={questionId} className="mb-2">
                                {question.QUESTIONS_TEXT}
                              </p>
                            )}

                            {questionType === 'RATING' ? (
                              <RadioGroup
                                disabled={disable}
                                value={value as string || ''}
                                onValueChange={(radio) => setAnswers((prev) => ({
                                  ...prev,
                                  [questionId]: radio
                                }))}
                              >
                                {options.map(({ label, value }) => (
                                  <div
                                    key={`${questionId}-${value}`}
                                    className="flex items-center space-x-2"
                                  >
                                    <RadioGroupItem value={value} id={`${questionId}-${value}`} />
                                    <Label htmlFor={`${questionId}-${value}`}>{label}</Label>
                                  </div>
                                ))}
                              </RadioGroup>
                            ) : questionType === 'MULTIPLE_CHOICE' ? (
                              <div className='flex flex-col gap-2'>
                                {options.map((option: string, index) => {
                                  const optionId = option.replaceAll(' ', '-');
                                  return (
                                    <div
                                      key={`${questionId}-${index}-${optionId}`}
                                      className="flex items-center space-x-2"
                                    >
                                      <Checkbox
                                        id={`${questionId}-${index}-${optionId}`}
                                        checked={value?.has(option)}
                                        onCheckedChange={(checked) => {
                                          const newSet: Set<string> = value || new Set();

                                          if (checked) {
                                            newSet.add(option);
                                          } else {
                                            newSet.delete(option);
                                          }

                                          setAnswers((prev) => ({
                                            ...prev,
                                            [questionId]: newSet
                                          }));
                                        }}
                                        disabled={disable}
                                      />
                                      <Label htmlFor={`${questionId}-${index}-${optionId}`}>{option}</Label>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : questionType === 'OPEN_ENDED' ? (
                              <Input
                                type='text'
                                id={questionId}
                                placeholder='Your answer...'
                                className="mt-2"
                                value={value}
                                onChange={(e) => setAnswers((prev) => ({
                                  ...prev,
                                  [questionId]: e.target.value
                                }))}
                                disabled={disable}
                              />
                            ) : (
                              <div>Unknown Question Type</div>
                            )}
                          </div>
                        );
                      })}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant='outline'
            onClick={handleSkipAndLogout}
            disabled={disable}
          >
            {skipping ? (
              <>
                <LoaderCircle className='animate-spin' /> Logging out...
              </>
            ) : (
              <>
                <LogOut /> Skip And Logout
              </>
            )}
          </Button>

          <Button
            variant='primary'
            onClick={handleSubmitAndLogout}
            disabled={disable}
          >
            {submitting ? (
              <>
                <LoaderCircle className='animate-spin' /> Submitting...
              </>
            ) : loggingOut ? (
              <>
                <LoaderCircle className='animate-spin' /> Logging out...
              </>
            ) : (
              <>
                <Send /> Submit And Logout
              </>
            )}
          </Button>
        </DialogFooter>

      </DialogContent>

    </Dialog>
  );
}
