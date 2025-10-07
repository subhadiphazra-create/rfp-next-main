import { Button } from "@/shadcn/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shadcn/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/ui/tooltip";
import { ExternalLink, Eye, Loader } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import ReviewCountChart from "../charts/ReviewCountChart";

interface Props {
  questionId: string;
  qusetionCategory: string;
  ratingCount: number;
  averageRating: number;
  starData: { star: string, count: number }[];
  viewStatsDisabled: boolean;
  viewingStats: boolean;
  onViewStats: (questionId: string) => void;
}

export default function ReviewCategoryCard({ questionId, qusetionCategory, ratingCount, averageRating, starData, viewStatsDisabled, viewingStats, onViewStats }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  let roundedAverageRating = averageRating.toFixed(1);
  const parts = roundedAverageRating.split('.');
  if (parts[1] === '0') {
    roundedAverageRating = parts[0];
  }

  const handleOpenApp = async () => {
    onViewStats(questionId);
    router.push(`${pathname}/${questionId}`);
  };

  return (
    <Card>
      <CardHeader className='pt-4 pb-0'>
        <CardTitle className='flex items-center justify-between'>

          <h5>{qusetionCategory}</h5>

          <div className='font-normal'>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant='outline'
                  className='p-0 h-7 w-7'
                  onClick={handleOpenApp}
                  disabled={viewStatsDisabled}
                >
                  {viewingStats ? (
                    <Loader className='animate-spin' size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className='flex gap-2'>View stats <ExternalLink size={16} /></p>
              </TooltipContent>
            </Tooltip>
          </div>

        </CardTitle>
        <CardDescription></CardDescription>
      </CardHeader>
      <CardContent className='flex items-center justify-between gap-4'>
        <div className='flex-grow flex flex-col gap-3'>
          <h3 className='text-lg'>
            Average Rating
          </h3>
          <h1 className='text-3xl text-amber-500'>
            {roundedAverageRating}
          </h1>
          <small>
            Based on {ratingCount} rating{ratingCount !== 1 ? 's' : ''}
          </small>
        </div>

        <div className='flex-grow h-40 flex items-center justify-center'>
          <ReviewCountChart
            data={starData.map(({ star, count }) => ({ name: star, value: count }))}
            viewStatsDisabled={viewStatsDisabled}
          />
        </div>
      </CardContent>
    </Card>
  );
}
