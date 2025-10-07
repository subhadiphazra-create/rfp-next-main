import EChart from "@/ikon/components/e-chart";
import { EChartDataItemExtended } from "../../types";
import { useEffect, useState } from "react";
import { getBarChartOptions } from "../../data/chart-options";

interface Props {
  data: EChartDataItemExtended[];
  onAccountSelection: (accountName: string) => void;
}

export default function AccountWiseRatingsChart({ data, onAccountSelection }: Props) {
  const option = getBarChartOptions({
    categoryName: 'Account',
    valueName: 'Rating',
    data,
  });

  const handleBarClick = (event: any) => {
    onAccountSelection(event?.data?.name || '');
  };

  return <EChart option={option} onClick={handleBarClick} />;
}
