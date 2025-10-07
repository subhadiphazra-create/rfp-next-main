import moment from "moment";
import { EChartDataItemExtended } from "../types";
import { STAR_SVG } from "./svgs";

interface XYChartProps {
  categoryName?: string;
  valueName?: string;
  data: EChartDataItemExtended[];
  seriesType?: "value" | "category" | "time" | "log";
  startIndex?: number;
}

export function getBarChartOptions({
  categoryName,
  valueName,
  data,
  seriesType,
}: XYChartProps): Record<string | number, any> {
  const option = {
    grid: {
      top: `5%`,
      right: `5%`,
      bottom: data.length > 10 ? `25%` : `15%`,
      left: `5%`,
      containLabel: true,
    },
    tooltip: {
      trigger: "axis",
      formatter: (params: any[]) => {
        const averageRating = params[0].value || 0;
        let roundedAverageRating = averageRating.toFixed(1);
        const parts = roundedAverageRating.split(".");
        if (parts[1] === "0") {
          roundedAverageRating = parts[0];
        }

        return `
                <div class='flex flex-col gap-1'>
                  <div class='font-bold'>${params[0].name}</div>
                  <div class='flex items-center gap-1'>
                    <span class='pe-1'>Rating:</span>
                    <div class='flex items-center gap-1 px-1 bg-yellow-300 rounded' style='color: #ff0000;'>
                      <span>${roundedAverageRating}</span>
                      ${STAR_SVG}
                    </div>
                  </div>
                </div>
            `;
      },
    },
    xAxis: {
      type: seriesType || "category",
      name: categoryName || "Category",
      nameLocation: "middle",
      nameGap: 40,
      axisLabel: {
        interval: 0,
        width: 50 + (120 - (data.length % 12) * 12),
        overflow: "truncate",
        hideOverlap: true,
      },
      data: data.map(({ name }) => name),
    },
    yAxis: {
      type: "value",
      name: valueName || "Value",
      nameLocation: "middle",
      nameGap: 40,
      min: 0,
      max: 5,
      minInterval: 1,
      maxInterval: 1,
    },
    dataZoom:
      data.length > 10
        ? [
            {
              type: "slider",
              show: true,
              xAxisIndex: [0],
              start: 0,
              end: Math.floor(10 * (100 / data.length)),
              zoomLock: true,
              showDataShadow: false,
              showDetail: false,
              brushSelect: false,
              rangeMode: "value",
              height: 15,
              bottom: 10,
            },
          ]
        : [],
    series: [
      {
        type: "bar",
        data,
        barMinWidth: 30,
        barMaxWidth: 30,
      },
    ],
  };

  return option;
}

export function getLineChartOptions({
  categoryName,
  valueName,
  data,
  seriesType,
  startIndex = 0,
}: XYChartProps): Record<string | number, any> {
  const option = {
    grid: {
      top: `5%`,
      right: `5%`,
      bottom: data.length > 10 ? `25%` : `15%`,
      left: `7%`,
      containLabel: true,
    },
    tooltip: {
      trigger: "axis",
      formatter:
        seriesType === "time"
          ? (params: any) => {
              const timestamp = params[0].value[0];
              const formattedDate = moment(new Date(timestamp)).format(
                "MMMM YYYY"
              );
              const averageRating = params[0].value[1] || 0;
              let roundedAverageRating = averageRating.toFixed(1);
              const parts = roundedAverageRating.split(".");
              if (parts[1] === "0") {
                roundedAverageRating = parts[0];
              }

              const userRatings = params[0].value[2] || [];
              let extraHtml = "";

              if (userRatings.length) {
                const maxUsers = 5;
                let usersHtml = "";

                for (const userRating of userRatings.slice(0, maxUsers)) {
                  let roundedAverageRating = userRating.rating.toFixed(1);
                  const parts = roundedAverageRating.split(".");
                  if (parts[1] === "0") {
                    roundedAverageRating = parts[0];
                  }

                  usersHtml += `
                  <div class='flex items-center justify-between gap-1 pb-1 w-full'>
                    <span class='pe-1'>${userRating.userName}:</span>
                    <div class='flex items-center gap-1 px-1 bg-yellow-300 rounded' style='color: #ff0000;'>
                      <span>${roundedAverageRating}</span>
                      ${STAR_SVG}
                    </div>
                  </div>
                `;
                }

                if (userRatings.length > maxUsers) {
                  const leftCount = userRatings.length - maxUsers;

                  usersHtml += `
                  <div class='italic text-sm underline'>
                    +${leftCount} user${leftCount > 1 ? "s" : ""}
                  </div>
                `;
                }

                extraHtml = `
                <hr/>
                <div class='italic text-sm underline'>
                  User Ratings:
                </div>
                <div>
                  ${usersHtml}
                </div>
                `;
              }

              return `
                <div class='flex flex-col gap-1'>
                  <div class='font-bold'>${formattedDate}</div>
                  <div class='flex items-center ${
                    userRatings.length ? "justify-between" : ""
                  } gap-1 pb-1 w-full'>
                    <span class='pe-1'>${
                      userRatings.length ? "Average" : ""
                    } Rating:</span>
                    <div class='flex items-center gap-1 px-1 bg-yellow-300 rounded' style='color: #ff0000;'>
                      <span>${roundedAverageRating}</span>
                      ${STAR_SVG}
                    </div>
                  </div>
                  ${extraHtml}
                </div>
            `;
            }
          : undefined,
    },
    xAxis: {
      type: seriesType || "category",
      name: categoryName || "Category",
      nameLocation: "middle",
      nameGap: 40,
      minInterval:
        seriesType === "time"
          ? data.length === 1
            ? undefined
            : 30 * 24 * 60 * 60 * 1000
          : 0,
      axisLabel: {
        interval: 0,
        width: 50 + (120 - (data.length % 12) * 12),
        overflow: "truncate",
        hideOverlap: true,

        ...(seriesType === "time"
          ? {
              formatter: "{MMM}-{yyyy}",
            }
          : {}),
      },
      axisTick: {
        alignWithLabel: true,
        show: true,
      },
      data: seriesType === "time" ? undefined : data.map(({ name }) => name),
    },
    yAxis: {
      type: "value",
      name: valueName || "Value",
      nameLocation: "middle",
      nameGap: 40,
      min: 0,
      max: 5,
      minInterval: 1,
      maxInterval: 1,
    },
    dataZoom:
      data.length > 10
        ? [
            {
              type: "slider",
              show: true,
              xAxisIndex: [0],
              start: startIndex,
              end:
                seriesType === "time"
                  ? Math.floor(12 * (120 / data.length))
                  : Math.floor(10 * (100 / data.length)),
              zoomLock: true,
              showDataShadow: false,
              showDetail: false,
              brushSelect: false,
              rangeMode: "value",
              height: 15,
              bottom: 10,
            },
          ]
        : [],
    series: [
      {
        type: "line",
        name: "Ratings",
        data:
          seriesType === "time"
            ? data.map(({ name, value, userRatings }) => [
                name,
                value,
                userRatings,
              ])
            : data,
      },
    ],
  };

  return option;
}
