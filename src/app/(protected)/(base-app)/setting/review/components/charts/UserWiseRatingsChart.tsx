import EChart from "@/ikon/components/e-chart";
import { EChartDataItemExtended } from "../../types";
import { getBarChartOptions } from "../../data/chart-options";

interface Props {
  data: EChartDataItemExtended[];
  onUserSelection: (userId: string) => void;
}

export default function UserWiseRatingsChart({ data, onUserSelection }: Props) {
  const option = getBarChartOptions({
    categoryName: 'User',
    valueName: 'Rating',
    data,
  });

  const handleBarClick = (event: any) => {
    onUserSelection(event?.data.userId);
  };

  return <EChart option={option} onClick={handleBarClick} />;
}
