import { RenderAppBreadcrumb } from "@/ikon/components/app-breadcrumb";
import { getAllQuestions } from "@/ikon/utils/api/applicationReviewService";
import { FeedbackQuestion } from "../types";

export default async function ReviewCategoryLayout({ children, params }: Readonly<{
  children: React.ReactNode;
  params: { questionId: string };
}>) {
  const questions: FeedbackQuestion[] = await getAllQuestions() as any || [];
  const { questionId } = params;
  const categoryTemp = questions.find((question) => question.QUESTIONS_ID === questionId)?.CATEGORY || '';
  const category = categoryTemp.length > 100 ? (categoryTemp.slice(0, 97) + '...') : categoryTemp;

  return (
    <>
      <RenderAppBreadcrumb
        breadcrumb={{
          level: 3,
          title: category ?? `Review - ${questionId}`,
          href: `/setting/review/${questionId}`
        }}
      />
      {children}
    </>
  );
}
