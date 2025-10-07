'use client';

import { OctagonAlert } from "lucide-react";
import { useEffect } from "react";
import ReviewPageWrapper from "./components/page-wrapper";
import { RenderAppBreadcrumb } from "@/ikon/components/app-breadcrumb";

export default function ReviewCategoryError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <RenderAppBreadcrumb breadcrumb={{ level: 2, title: 'ERROR', href: `/setting/review` }} />
      <ReviewPageWrapper>
        <div className='h-full flex flex-col items-center justify-center gap-3'>
          <OctagonAlert size={64} color="#cc0000" />
          <p className='max-w-96 text-center'>
            {error?.toString?.() || ''}
          </p>
          <div className='h-12'></div>
        </div>
      </ReviewPageWrapper>
    </>
  );
}
