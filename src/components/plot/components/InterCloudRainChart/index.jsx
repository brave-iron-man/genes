import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import * as d3 from "d3";
import style from "./index.module.less";

const Index = (props) => {
  const { plot_param, chartSize } = props;
  const {
    chartData,
    color_list,
    cloud_opacity,
    cloud_offset,
    rain_opacity,
    rain_spread,
    rain_shape,
    rain_size,
    boxplot_offset,
    boxplot_opacity,
    plotWidth,
    gridLine,
    multiple,
    abnormal,
    direction,
    width_rate,
    height_rate,
    main_title,
    main_title_font,
    main_title_color,
    main_title_size,
    x_title,
    x_title_size,
    x_title_font,
    x_title_color,
    x_text_font,
    x_text_size,
    x_text_color,
    x_text_rotate,
    y_title,
    y_title_size,
    y_title_font,
    y_title_color,
    y_text_font,
    y_text_size,
    y_text_color,
    y_text_rotate,
    legendSpace,
  } = plot_param;

  const { width, height } = chartSize;
  const svgRef = useRef();
  const boxRef = useRef();
  const groupRef = useRef();
  const xScale = useRef();
  const yScale = useRef();
  const colorScale = useRef();

  const [currentPlot, setCurrentPlot] = useState([]);
  const [currentDotColor, setCurrentDotColor] = useState();

  const WIDTH = 850 * (1 + width_rate * 0.1);
  const HEIGHT = 500 * (1 + height_rate * 0.1);

  const [margin, setMargin] = useState({
    top: 40,
    bottom: 80,
    left: 80,
    right: 160,
  });

  const xRotateMap = {
    90: {
      rank: "start",
      x: 10,
      y: -5,
    },
    "-90": {
      rank: "end",
      x: -10,
      y: -5,
    },
    0: {
      rank: "center",
      x: 0,
      y: 10,
    },
  };

  const yRotateMap = {
    90: {
      rank: "end",
      x: 5,
      y: 15,
    },
    "-90": {
      rank: "end",
      x: 5,
      y: -15,
    },
    0: {
      rank: "end",
      x: -10,
      y: 0,
    },
  };

  const innerWidth = WIDTH - margin.left - margin.right;
  const innerHeight = HEIGHT - margin.top - margin.bottom;

  const drawVertical = () => {
    // 重绘
    d3.select(boxRef.current).select("svg") &&
      d3.select(boxRef.current).select("svg").remove();

    svgRef.current = d3
      .select(boxRef.current)
      .append("svg")
      .attr("id", "InterCloudRain-svg")
      .attr("width", WIDTH)
      .attr("height", HEIGHT);

    // x轴比例尺
    xScale.current = d3
      .scaleBand()
      .domain(chartData.map((item) => item.type))
      .range([0, innerWidth])
      .padding(0.2);

    // 最小值
    const minValue = d3.min(chartData, (item) => {
      return d3.min(item.areas, (d) => d.value);
    });

    // 最大值
    const maxValue = d3.max(chartData, (item) => {
      return d3.max(item.areas, (d) => d.value);
    });

    // y轴比例尺
    yScale.current = d3
      .scaleLinear()
      .domain([minValue, maxValue])
      .range([innerHeight, 0])
      .nice();

    // 颜色比例尺
    colorScale.current = d3
      .scaleOrdinal()
      .domain(chartData.map((item) => item.type))
      .range(color_list);

    // total group
    groupRef.current = svgRef.current
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // 分组
    const groupPlots = groupRef.current
      .selectAll("g")
      .data(chartData)
      .join("g")
      .attr("transform", (item) => {
        return `translate(${xScale.current(item.type)},0)`;
      });

    const dScale = (areas) => {
      return d3
        .scaleLinear()
        .domain([
          d3.min(areas, (d) => d.offset),
          d3.max(areas, (d) => d.offset),
        ])
        .range([xScale.current.bandwidth() / 2, xScale.current.bandwidth()]);
    };

    const area = (areas) => {
      return d3
        .area()
        .x0((d) => {
          return dScale(areas)(d.offset);
        })
        .y((d) => {
          return yScale.current(d.value);
        })
        .x1(xScale.current.bandwidth() / 2);
    };

    // 绘制小提琴
    groupPlots
      .append("path")
      .attr("fill", (item) => colorScale.current(item.type))
      .attr("fill-opacity", cloud_opacity)
      .attr("d", (item) => {
        return area(item.areas)(item.areas);
      })
      .attr("transform", `translate(${cloud_offset},0)`);

    // 绘制散点
    const drawScatter = (type) => {
      const maxScatterOffset = d3.max(chartData, (item) => {
        return d3.max(item[type], (data) => data.offset);
      });

      const minScatterOffset = d3.min(chartData, (item) => {
        return d3.min(item[type], (data) => data.offset);
      });

      const scatterScale = d3
        .scaleLinear()
        .domain([minScatterOffset, maxScatterOffset])
        .range([0, rain_spread || 0]);

      const scatterPlotsGroup = groupPlots
        .append("g")
        .attr(
          "transform",
          `translate(${(xScale.current.bandwidth() - rain_spread || 0) / 2},0)`
        );
      // 圆形雨点
      const circleArr = ["circle", "empty-circle"];
      if (circleArr.includes(rain_shape)) {
        scatterPlotsGroup
          .selectAll("circle")
          .data((item) => {
            let scatter = item[type];
            if (type === "scatter") {
              scatter = item[type].map((d) => {
                d.color = colorScale.current(item.type);
                return d;
              });
            }
            return scatter;
          })
          .join("circle")
          .attr("r", () => {
            return type === "scatter" ? rain_size : 3;
          })
          .attr("fill", (item) => {
            if (rain_shape === "empty-circle") {
              return "none";
            }
            return type === "scatter" ? item.color : "none";
          })
          .attr("stroke", (item) => {
            if (rain_shape === "circle" && type === "scatter") {
              return "none";
            }
            return type === "scatter" ? item.color : "#333";
          })
          .attr("fill-opacity", () => {
            return type === "scatter" ? rain_opacity : 1;
          })
          .attr("stroke-opacity", () => {
            return rain_shape === "circle" ? 1 : rain_opacity;
          })
          .attr("transform", (item) => {
            const x = scatterScale(item.offset);
            return `translate(${x},${yScale.current(item.value)})`;
          });
      }

      // 正方形雨点
      const squareArr = ["square", "empty-square"];
      if (squareArr.includes(rain_shape)) {
        scatterPlotsGroup
          .selectAll("rect")
          .data((item) => {
            let scatter = item[type];
            if (type === "scatter") {
              scatter = item[type].map((d) => {
                d.color = colorScale.current(item.type);
                return d;
              });
            }
            return scatter;
          })
          .join("rect")
          .attr("width", () => {
            return type === "scatter" ? rain_size * 2 : 6;
          })
          .attr("height", () => {
            return type === "scatter" ? rain_size * 2 : 6;
          })
          .attr("fill", (item) => {
            if (rain_shape === "empty-square") {
              return "none";
            }
            return type === "scatter" ? item.color : "none";
          })
          .attr("stroke", (item) => {
            if (rain_shape === "square" && type === "scatter") {
              return "none";
            }
            return type === "scatter" ? item.color : "#333";
          })
          .attr("fill-opacity", () => {
            if (type === "scatter") {
              return rain_opacity;
            }
            return 1;
          })
          .attr("stroke-opacity", () => {
            return rain_shape === "square" ? 1 : rain_opacity;
          })
          .attr("transform", (item) => {
            const x = scatterScale(item.offset);
            return `translate(${x - rain_size},${yScale.current(item.value)})`;
          });
      }

      // 三角形
      const triangleArr = ["triangle", "empty-triangle"];
      if (triangleArr.includes(rain_shape)) {
        svgRef.current
          .append("defs")
          .append("polygon")
          .attr("id", "san")
          .attr(
            "points",
            `0,${2.5 * rain_size} ${5 * rain_size},${2.5 * rain_size} ${
              2.5 * rain_size
            },0`
          );

        scatterPlotsGroup
          .selectAll("use")
          .data((item) => {
            let scatter = item[type];
            if (type === "scatter") {
              scatter = item[type].map((d) => {
                d.color = colorScale.current(item.type);
                return d;
              });
            }
            return scatter;
          })
          .join("use")
          .attr("xlink:href", "#san")
          .attr("fill", (item) => {
            if (rain_shape === "empty-triangle") {
              return "none";
            }
            return type === "scatter" ? item.color : "none";
          })
          .attr("stroke", (item) => {
            if (rain_shape === "triangle" && type === "scatter") {
              return "none";
            }
            return type === "scatter" ? item.color : "#333";
          })
          .attr("fill-opacity", () => {
            return type === "scatter" ? rain_opacity : 1;
          })
          .attr("stroke-opacity", () => {
            return rain_shape === "triangle" ? 1 : rain_opacity;
          })
          .attr("x", (item) => {
            const x = scatterScale(item.offset);
            return x - 5;
          })
          .attr("y", (item) => yScale.current(item.value));
      }
    };

    // 箱线图
    const drawBoxPlot = () => {
      // 绘制箱图
      groupPlots
        .append("rect")
        .attr("width", plotWidth)
        .attr("height", (item) => {
          const val =
            yScale.current(item.boxplot[1]) - yScale.current(item.boxplot[3]);
          return val;
        })
        .attr("stroke-width", 1)
        .attr("stroke", "#333")
        .attr("fill", (item) => colorScale.current(item.type))
        .attr("fill-opacity", boxplot_opacity)
        .attr("x", -plotWidth / 2)
        .attr("y", (item) => yScale.current(item.boxplot[3]))
        .attr(
          "transform",
          `translate(${xScale.current.bandwidth() / 2 - boxplot_offset},0)`
        )
        .on("mousemove", (item) => {
          const offsetX =
            d3.event.offsetX - boxRef.current.scrollLeft + 70 + "px";
          const offsetY =
            d3.event.clientY - boxRef.current.scrollTop + 60 + "px";

          setCurrentPlot(item.boxplot);
          setCurrentDotColor(colorScale.current(item.type));
          d3.select("#cloudRainTips")
            .style("display", "block")
            .style("left", offsetX)
            .style("top", offsetY);
        })
        .on("mouseout", () => {
          setCurrentPlot([]);
          setCurrentDotColor("");
          d3.select("#cloudRainTips").style("display", "none");
        })
        .style("cursor", "pointer");

      // 上连线
      groupPlots
        .append("line")
        .attr("fill", "none")
        .attr("stroke", "#333")
        .attr("x1", 0)
        .attr("y1", (item) => yScale.current(item.boxplot[4]))
        .attr("x2", 0)
        .attr("y2", (item) => yScale.current(item.boxplot[3]))
        .attr(
          "transform",
          `translate(${xScale.current.bandwidth() / 2 - boxplot_offset},0)`
        );

      // 下连线
      groupPlots
        .append("line")
        .attr("fill", "none")
        .attr("stroke", "#333")
        .attr("x1", () => 0)
        .attr("y1", (item) => yScale.current(item.boxplot[0]))
        .attr("x2", () => 0)
        .attr("y2", (item) => yScale.current(item.boxplot[1]))
        .attr(
          "transform",
          `translate(${xScale.current.bandwidth() / 2 - boxplot_offset},0)`
        );

      // 中心线
      groupPlots
        .append("line")
        .attr("fill", "none")
        .attr("stroke", "#333")
        .attr("x1", -plotWidth / 2)
        .attr("y1", (item) => yScale.current(item.boxplot[2]))
        .attr("x2", plotWidth / 2)
        .attr("y2", (item) => yScale.current(item.boxplot[2]))
        .attr(
          "transform",
          `translate(${xScale.current.bandwidth() / 2 - boxplot_offset},0)`
        );
    };

    // 绘制图例
    const drawLegend = () => {
      const legendGroup = svgRef.current
        .append("g")
        .attr(
          "transform",
          `translate(${innerWidth + margin.left + legendSpace},${margin.top})`
        );

      const legendIconGroup = legendGroup
        .append("g")
        .attr(
          "transform",
          `translate(0,${(innerHeight - 20 * chartData.length) / 2})`
        );

      legendIconGroup
        .selectAll("rect")
        .data(chartData)
        .join("rect")
        .attr("width", 20)
        .attr("height", 20)
        .attr("fill", (item) => colorScale.current(item.type))
        .attr("stroke", (item) => {
          if (cloud_opacity === 0) {
            return colorScale.current(item.type);
          }
          return "none";
        })
        .attr("fill-opacity", cloud_opacity)
        .attr("y", (_, index) => index * 20);

      legendIconGroup
        .selectAll("text")
        .data(chartData)
        .join("text")
        .text((item) => item.type)
        .attr("x", 25)
        .attr("y", (_, index) => 14 + index * 20);
    };
    const showBoxplotArr = ["cloud_rain_boxplot", "cloud_boxplot"];
    const showRainArr = ["cloud_rain_boxplot", "cloud_rain"];
    // 散点显示
    if (showRainArr.includes(multiple)) {
      drawScatter("scatter");
    }
    if (multiple !== "cloud_boxplot" && abnormal) {
      // 异常点显示
      drawScatter("outlier_scatter");
    }
    // 箱线显示
    if (showBoxplotArr.includes(multiple)) {
      drawBoxPlot();
    }
    drawLegend();
    // 主标题
    groupRef.current
      .append("g")
      .append("text")
      .text(main_title)
      .attr("text-anchor", "middle")
      .attr("fill", main_title_color)
      .attr("font-size", main_title_size)
      .style("font-family", main_title_font)
      .attr("transform", `translate(${innerWidth / 2},-10)`);

    // x轴标题
    groupRef.current
      .append("g")
      .append("text")
      .text(x_title)
      .attr("fill", x_title_color)
      .attr("font-size", x_title_size)
      .style("font-family", x_title_font)
      .attr(
        "transform",
        `translate(${innerWidth / 2},${innerHeight + margin.bottom})`
      );

    // y轴标题
    groupRef.current
      .append("g")
      .append("text")
      .text(y_title)
      .attr("text-anchor", "middle")
      .attr("fill", y_title_color)
      .attr("font-size", y_title_size)
      .style("font-family", y_title_font)
      .attr(
        "transform",
        `translate(${-margin.left + 20},${innerHeight / 2}) rotate(-90)`
      );

    // 坐标轴
    const xAxisMethod = d3
      .axisBottom(xScale.current)
      .tickSizeOuter(-innerHeight)
      .tickPadding(60);

    const yAxisMethod = d3.axisLeft(yScale.current).tickSizeOuter(-innerWidth);

    gridLine && xAxisMethod.tickSize(-innerHeight);

    gridLine && yAxisMethod.tickSize(-innerWidth);

    const xAxisGroup = groupRef.current
      .append("g")
      .call(xAxisMethod)
      .attr("class", "xAxisGroup");

    const yAxisGroup = groupRef.current
      .append("g")
      .call(yAxisMethod)
      .attr("class", "yAxisGroup");

    d3.select(".xAxisGroup")
      .selectAll(".tick")
      .selectAll("line")
      .attr("stroke-opacity", gridLine ? 0.15 : 1);

    d3.select(".yAxisGroup")
      .selectAll(".tick")
      .selectAll("line")
      .attr("stroke-opacity", gridLine ? 0.15 : 1);

    // x轴文字
    xAxisGroup
      .selectAll(".tick")
      .select("text")
      .attr("fill", x_text_color)
      .attr("font-family", x_text_font)
      .attr("font-size", x_text_size)
      .attr("transform", `rotate(${x_text_rotate})`)
      .attr("text-anchor", xRotateMap[x_text_rotate].rank)
      .attr("x", xRotateMap[x_text_rotate].x)
      .attr("y", xRotateMap[x_text_rotate].y);

    // y轴文字
    yAxisGroup
      .selectAll(".tick")
      .select("text")
      .attr("fill", y_text_color)
      .attr("font-family", y_text_font)
      .attr("font-size", y_text_size)
      .attr("transform", `rotate(${y_text_rotate})`)
      .attr("text-anchor", yRotateMap[y_text_rotate].rank)
      .attr("x", yRotateMap[y_text_rotate].x)
      .attr("y", yRotateMap[y_text_rotate].y);

    xAxisGroup.attr("transform", `translate(0, ${innerHeight})`);
  };

  const drawLevel = () => {
    // 重绘
    d3.select(boxRef.current).select("svg") &&
      d3.select(boxRef.current).select("svg").remove();

    svgRef.current = d3
      .select(boxRef.current)
      .append("svg")
      .attr("id", "InterCloudRain-svg")
      .attr("width", WIDTH)
      .attr("height", HEIGHT);

    // 最小值
    const minValue = d3.min(chartData, (item) => {
      return d3.min(item.areas, (d) => d.value);
    });

    // 最大值
    const maxValue = d3.max(chartData, (item) => {
      return d3.max(item.areas, (d) => d.value);
    });

    // y轴比例尺
    yScale.current = d3
      .scaleBand()
      .domain(chartData.map((item) => item.type))
      .range([innerHeight, 0])
      .padding(0.3);

    // x轴比例尺
    xScale.current = d3
      .scaleLinear()
      .domain([minValue, maxValue])
      .range([0, innerWidth])
      .nice();

    // 颜色比例尺
    colorScale.current = d3
      .scaleOrdinal()
      .domain(chartData.map((item) => item.type))
      .range(color_list);

    // total group
    groupRef.current = svgRef.current
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // 分组
    const groupPlots = groupRef.current
      .selectAll("g")
      .data(chartData)
      .join("g")
      .attr("transform", (item) => {
        return `translate(0,${yScale.current(item.type)})`;
      });

    const dScale = (areas) => {
      return d3
        .scaleLinear()
        .domain([
          d3.min(areas, (d) => d.offset),
          d3.max(areas, (d) => d.offset),
        ])
        .range([yScale.current.bandwidth() / 2, 0]);
    };

    const area = (areas) => {
      return d3
        .area()
        .x((d) => {
          return xScale.current(d.value);
        })
        .y0((d) => {
          return dScale(areas)(d.offset);
        })
        .y1(yScale.current.bandwidth() / 2);
    };

    // 绘制小提琴
    groupPlots
      .append("path")
      .attr("fill", (item) => colorScale.current(item.type))
      .attr("fill-opacity", cloud_opacity)
      .attr("d", (item) => {
        return area(item.areas)(item.areas);
      })
      .attr("transform", `translate(0,${-cloud_offset})`);

    // 绘制散点
    const drawScatter = (type) => {
      const maxScatterOffset = d3.max(chartData, (item) => {
        return d3.max(item[type], (data) => data.offset);
      });

      const minScatterOffset = d3.min(chartData, (item) => {
        return d3.min(item[type], (data) => data.offset);
      });

      const scatterScale = d3
        .scaleLinear()
        .domain([minScatterOffset, maxScatterOffset])
        .range([0, rain_spread || 0]);

      const scatterPlotsGroup = groupPlots
        .append("g")
        .attr(
          "transform",
          `translate(0,${(yScale.current.bandwidth() - rain_spread || 0) / 2})`
        );
      // 圆形雨点
      const circleArr = ["circle", "empty-circle"];
      if (circleArr.includes(rain_shape)) {
        scatterPlotsGroup
          .selectAll("circle")
          .data((item) => {
            let scatter = item[type];
            if (type === "scatter") {
              scatter = item[type].map((d) => {
                d.color = colorScale.current(item.type);
                return d;
              });
            }
            return scatter;
          })
          .join("circle")
          .attr("r", () => {
            return type === "scatter" ? rain_size : 3;
          })
          .attr("fill", (item) => {
            if (rain_shape === "empty-circle") {
              return "none";
            }
            return type === "scatter" ? item.color : "none";
          })
          .attr("stroke", (item) => {
            if (rain_shape === "circle" && type === "scatter") {
              return "none";
            }
            return type === "scatter" ? item.color : "#333";
          })
          .attr("fill-opacity", () => {
            return type === "scatter" ? rain_opacity : 1;
          })
          .attr("stroke-opacity", () => {
            return rain_shape === "circle" ? 1 : rain_opacity;
          })
          .attr("transform", (item) => {
            const x = scatterScale(item.offset);
            return `translate(${xScale.current(item.value)},${x})`;
          });
      }

      // 正方形雨点
      const squareArr = ["square", "empty-square"];
      if (squareArr.includes(rain_shape)) {
        scatterPlotsGroup
          .selectAll("rect")
          .data((item) => {
            let scatter = item[type];
            if (type === "scatter") {
              scatter = item[type].map((d) => {
                d.color = colorScale.current(item.type);
                return d;
              });
            }
            return scatter;
          })
          .join("rect")
          .attr("width", () => {
            return type === "scatter" ? rain_size * 2 : 6;
          })
          .attr("height", () => {
            return type === "scatter" ? rain_size * 2 : 6;
          })
          .attr("fill", (item) => {
            if (rain_shape === "empty-square") {
              return "none";
            }
            return type === "scatter" ? item.color : "none";
          })
          .attr("stroke", (item) => {
            if (rain_shape === "square" && type === "scatter") {
              return "none";
            }
            return type === "scatter" ? item.color : "#333";
          })
          .attr("fill-opacity", () => {
            if (type === "scatter") {
              return rain_opacity;
            }
            return 1;
          })
          .attr("stroke-opacity", () => {
            return rain_shape === "square" ? 1 : rain_opacity;
          })
          .attr("transform", (item) => {
            const x = scatterScale(item.offset);
            return `translate(${xScale.current(item.value)},${x - rain_size})`;
          });
      }

      // 三角形
      const triangleArr = ["triangle", "empty-triangle"];
      if (triangleArr.includes(rain_shape)) {
        svgRef.current
          .append("defs")
          .append("polygon")
          .attr("id", "san")
          .attr(
            "points",
            `0,${2.5 * rain_size * 0.7} ${5 * rain_size * 0.7},${
              2.5 * rain_size * 0.7
            } ${2.5 * rain_size * 0.7},0`
          );

        scatterPlotsGroup
          .selectAll("use")
          .data((item) => {
            let scatter = item[type];
            if (type === "scatter") {
              scatter = item[type].map((d) => {
                d.color = colorScale.current(item.type);
                return d;
              });
            }
            return scatter;
          })
          .join("use")
          .attr("xlink:href", "#san")
          .attr("fill", (item) => {
            if (rain_shape === "empty-triangle") {
              return "none";
            }
            return type === "scatter" ? item.color : "none";
          })
          .attr("stroke", (item) => {
            if (rain_shape === "triangle" && type === "scatter") {
              return "none";
            }
            return type === "scatter" ? item.color : "#333";
          })
          .attr("fill-opacity", () => {
            return type === "scatter" ? rain_opacity : 1;
          })
          .attr("stroke-opacity", () => {
            return rain_shape === "triangle" ? 1 : rain_opacity;
          })
          .attr("y", (item) => {
            const x = scatterScale(item.offset);
            return x - 5;
          })
          .attr("x", (item) => xScale.current(item.value));
      }
    };

    // 箱线图
    const drawBoxPlot = () => {
      // 绘制箱图
      groupPlots
        .append("rect")
        .attr("height", plotWidth)
        .attr("width", (item) => {
          const val =
            xScale.current(item.boxplot[3]) - xScale.current(item.boxplot[1]);
          return val;
        })
        .attr("stroke-width", 1)
        .attr("stroke", "#333")
        .attr("fill", (item) => colorScale.current(item.type))
        .attr("fill-opacity", boxplot_opacity)
        .attr("x", (item) => xScale.current(item.boxplot[1]))
        .attr("y", (yScale.current.bandwidth() - plotWidth) / 2)
        .attr("transform", `translate(0,${boxplot_offset})`)
        .on("mousemove", (item) => {
          const offsetX =
            d3.event.offsetX - boxRef.current.scrollLeft + 70 + "px";
          const offsetY =
            d3.event.clientY - boxRef.current.scrollTop + 60 + "px";

          setCurrentPlot(item.boxplot);
          setCurrentDotColor(colorScale.current(item.type));
          d3.select("#cloudRainTips")
            .style("display", "block")
            .style("left", offsetX)
            .style("top", offsetY);
        })
        .on("mouseout", () => {
          setCurrentPlot([]);
          setCurrentDotColor("");
          d3.select("#cloudRainTips").style("display", "none");
        })
        .style("cursor", "pointer");

      // 上连线
      groupPlots
        .append("line")
        .attr("fill", "none")
        .attr("stroke", "#333")
        .attr("x1", (item) => xScale.current(item.boxplot[4]))
        .attr("y1", yScale.current.bandwidth() / 2)
        .attr("x2", (item) => xScale.current(item.boxplot[3]))
        .attr("y2", yScale.current.bandwidth() / 2)
        .attr("transform", `translate(0,${boxplot_offset})`);

      // 下连线
      groupPlots
        .append("line")
        .attr("fill", "none")
        .attr("stroke", "#333")
        .attr("y1", yScale.current.bandwidth() / 2)
        .attr("x1", (item) => xScale.current(item.boxplot[0]))
        .attr("y2", yScale.current.bandwidth() / 2)
        .attr("x2", (item) => xScale.current(item.boxplot[1]))
        .attr("transform", `translate(0,${boxplot_offset})`);

      // 中心线
      groupPlots
        .append("line")
        .attr("fill", "none")
        .attr("stroke", "#333")
        .attr("y1", (yScale.current.bandwidth() - plotWidth) / 2)
        .attr("x1", (item) => xScale.current(item.boxplot[2]))
        .attr("y2", (yScale.current.bandwidth() + plotWidth) / 2)
        .attr("x2", (item) => xScale.current(item.boxplot[2]))
        .attr("transform", `translate(0,${boxplot_offset})`);
    };

    // 绘制图例
    const drawLegend = () => {
      const legendGroup = svgRef.current
        .append("g")
        .attr(
          "transform",
          `translate(${innerWidth + margin.left + legendSpace},${margin.top})`
        );

      const legendIconGroup = legendGroup
        .append("g")
        .attr(
          "transform",
          `translate(0,${(innerHeight - 20 * chartData.length) / 2})`
        );

      legendIconGroup
        .selectAll("rect")
        .data(chartData)
        .join("rect")
        .attr("width", 20)
        .attr("height", 20)
        .attr("fill", (item) => colorScale.current(item.type))
        .attr("fill-opacity", cloud_opacity)
        .attr("stroke", (item) => {
          if (cloud_opacity === 0) {
            return colorScale.current(item.type);
          }
          return "none";
        })
        .attr("y", (_, index) => index * 20);

      legendIconGroup
        .selectAll("text")
        .data(chartData)
        .join("text")
        .text((item) => item.type)
        .attr("x", 25)
        .attr("y", (_, index) => 14 + index * 20);
    };
    const showBoxplotArr = ["cloud_rain_boxplot", "cloud_boxplot"];
    const showRainArr = ["cloud_rain_boxplot", "cloud_rain"];
    // 散点显示
    if (showRainArr.includes(multiple)) {
      drawScatter("scatter");
    }
    if (multiple !== "cloud_boxplot" && abnormal) {
      // 异常点显示
      drawScatter("outlier_scatter");
    }
    // 箱线显示
    if (showBoxplotArr.includes(multiple)) {
      drawBoxPlot();
    }
    drawLegend();
    // 主标题
    groupRef.current
      .append("g")
      .append("text")
      .text(main_title)
      .attr("text-anchor", "middle")
      .attr("fill", main_title_color)
      .attr("font-size", main_title_size)
      .style("font-family", main_title_font)
      .attr("transform", `translate(${innerWidth / 2},-10)`);

    // x轴标题
    groupRef.current
      .append("g")
      .append("text")
      .text(x_title)
      .attr("text-anchor", "middle")
      .attr("fill", x_title_color)
      .attr("font-size", x_title_size)
      .style("font-family", x_title_font)
      .attr(
        "transform",
        `translate(${innerWidth / 2},${innerHeight + margin.bottom - 10})`
      );

    // y轴标题
    groupRef.current
      .append("g")
      .append("text")
      .text(y_title)
      .attr("text-anchor", "middle")
      .attr("fill", y_title_color)
      .attr("font-size", y_title_size)
      .style("font-family", y_title_font)
      .attr(
        "transform",
        `translate(${-margin.left + 20},${innerHeight / 2}) rotate(-90)`
      );

    // 坐标轴
    const xAxisMethod = d3
      .axisBottom(xScale.current)
      .tickSizeOuter(-innerHeight)
      .tickPadding(60);

    const yAxisMethod = d3.axisLeft(yScale.current).tickSizeOuter(-innerWidth);

    gridLine && xAxisMethod.tickSize(-innerHeight);

    gridLine && yAxisMethod.tickSize(-innerWidth);

    const xAxisGroup = groupRef.current
      .append("g")
      .call(xAxisMethod)
      .attr("class", "xAxisGroup");

    const yAxisGroup = groupRef.current
      .append("g")
      .call(yAxisMethod)
      .attr("class", "yAxisGroup");

    d3.select(".xAxisGroup")
      .selectAll(".tick")
      .selectAll("line")
      .attr("stroke-opacity", gridLine ? 0.15 : 1);

    d3.select(".yAxisGroup")
      .selectAll(".tick")
      .selectAll("line")
      .attr("stroke-opacity", gridLine ? 0.15 : 1);

    // x轴文字
    xAxisGroup
      .selectAll(".tick")
      .select("text")
      .attr("fill", x_text_color)
      .attr("font-family", x_text_font)
      .attr("font-size", x_text_size)
      .attr("transform", `rotate(${x_text_rotate})`)
      .attr("text-anchor", xRotateMap[x_text_rotate].rank)
      .attr("x", xRotateMap[x_text_rotate].x)
      .attr("y", xRotateMap[x_text_rotate].y);

    // y轴文字
    yAxisGroup
      .selectAll(".tick")
      .select("text")
      .attr("fill", y_text_color)
      .attr("font-family", y_text_font)
      .attr("font-size", y_text_size)
      .attr("transform", `rotate(${y_text_rotate})`)
      .attr("text-anchor", yRotateMap[y_text_rotate].rank)
      .attr("x", yRotateMap[y_text_rotate].x)
      .attr("y", yRotateMap[y_text_rotate].y);

    xAxisGroup.attr("transform", `translate(0, ${innerHeight})`);
  };

  useLayoutEffect(() => {
    if (chartData.length > 0) {
      direction === "level" ? drawLevel() : drawVertical();
      const y1 = d3.select(".yAxisGroup").node().getBoundingClientRect().width;
      const y2 = d3.select(".xAxisGroup").node().getBoundingClientRect().width;
      const ylen = y1 - y2;
      margin.left = 60 + ylen;
      setMargin({ ...margin });
    }
  }, [chartData, y_title_size, y_text_size]);

  useEffect(() => {
    if (chartData.length > 0) {
      direction === "level" ? drawLevel() : drawVertical();
    }
  }, [margin, plot_param, chartSize]);

  return (
    <React.Fragment>
      <div
        id="cloudRainTips"
        className={style.cloudRainTips}
      >
        {currentPlot.map((item, index) => {
          return (
            <div
              key={index}
              className={style.tipsContent}
            >
              <span
                className={style.dot}
                style={{ background: currentDotColor }}
              />
              <span className={style.tipsName}>Q{index + 1}: </span>
              <span className={style.tipsValue}>{item}</span>
            </div>
          );
        })}
      </div>
      <div
        ref={boxRef}
        style={{ width: width, height: height, overflow: "auto" }}
      />
    </React.Fragment>
  );
};

export default Index;
