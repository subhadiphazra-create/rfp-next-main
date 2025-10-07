import EChart from "@/ikon/components/e-chart";
import { EChartDataItem } from "../../types";
import { STAR_SVG } from "../../data/svgs";

interface Props {
  data: EChartDataItem[];
  viewStatsDisabled: boolean;
}

export default function ReviewCountChart({ data, viewStatsDisabled }: Props) {
  const option = {
    tooltip: {
      show: !viewStatsDisabled,
      trigger: 'item',
      formatter: (params: any) => {
        return `
                <div class='flex flex-col gap-1'>
                  <div>${params.seriesName}</div>
                  <div class='flex items-center gap-2'>
                    <div class='flex items-center px-1 bg-yellow-300 rounded' style='color: #ff0000;'>
                      <span class='pe-1'>${params.name}</span>
                      ${STAR_SVG}:
                    </div>
                    <span class='font-bold'>${params.value}</span>
                  </div>
                </div>
            `;
      }
    },
    legend: {
      show: false
    },
    series: [
      {
        name: 'Review',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
        },
        labelLine: {
          show: false
        },
        emphasis: {
          disabled: viewStatsDisabled
        },
        data
      }
    ]
  };

  return (
    <EChart
      option={option}
      parentDivProps={{
        className: 'flex items-center justify-end'
      }}
    />
  );
}
