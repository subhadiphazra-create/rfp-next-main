export type RatingOption = '' | '1' | '2' | '3' | '4' | '5';

export type FeedbackQuestionType = 'RATING' | 'MULTIPLE_CHOICE' | 'OPEN_ENDED';

export interface FeedbackQuestion {
  CATEGORY: string;
  OPTIONS: string;
  QUESTIONS_ID: string;
  QUESTIONS_TEXT: string;
  QUESTIONS_TYPE: FeedbackQuestionType;
}

export interface ReviewObject {
  ACCOUNT_NAME: string;
  CREATED_AT: string;
  FEEDBACK_TEXT: string | null;
  QUESTIONS_ID: string;
  RATING: number | null;
  USER_ID: string;
  USER_NAME: string;
}

export interface EChartDataItem {
  name: string | number | Date,
  value: number
}

export interface EChartDataItemExtended extends EChartDataItem {
  [key: string]: any;
};

export type ShortMonth =
  | "Jan"
  | "Feb"
  | "Mar"
  | "Apr"
  | "May"
  | "Jun"
  | "Jul"
  | "Aug"
  | "Sep"
  | "Oct"
  | "Nov"
  | "Dec";
