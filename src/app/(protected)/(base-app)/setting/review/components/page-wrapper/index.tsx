export default function ReviewPageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 h-full">
      <div>
        <div className="text-xl font-semibold">Review</div>
        <div>
          Analyze all reviews by users.
        </div>
      </div>
      {children}
    </div>
  );
}
