import EChart from "@/ikon/components/e-chart";
import { EChartDataItemExtended } from "../../types";
import { getLineChartOptions } from "../../data/chart-options";
import moment from "moment";

interface Props {
  data: EChartDataItemExtended[];
}

export default function UserRatingTrendChart({ data }: Props) {
  const currentYear = moment().format('YYYY');
  const startIndex = data.findIndex(({ name }) => typeof name === 'string' ? name.includes(currentYear) : false);

  const option = getLineChartOptions({
    categoryName: 'Month',
    valueName: 'Rating',
    data,
    seriesType: 'time',
    startIndex: startIndex < 0 ? 0 : startIndex
  });

  return <EChart option={option} />;
}
