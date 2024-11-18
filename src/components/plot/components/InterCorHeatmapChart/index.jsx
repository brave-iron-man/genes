import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useLayoutEffect,
} from "react";
import * as d3 from "d3";
import style from "./index.module.less";

const EmptyComponent = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      setShow(true);
    }, 500);
  }, []);

  return (
    <div className={style.warning}>
      {show && (
        <h1>
          At least two species are needed.
          <br />
          Please change the filter condition.
        </h1>
      )}
    </div>
  );
};

const ChartImg = (props) => {
  const { chartParam, chartSize } = props;
  const {
    chart_data,
    width_rate,
    height_rate,
    color_list,
    chart_shape,
    show_star,
    sig_level,
    star_size,
    star_color,
    main_title,
    main_title_size,
    main_title_font,
    main_title_color,
    x_title,
    x_title_size,
    x_title_font,
    x_title_color,
    x_text_size,
    x_text_color,
    x_text_italic,
    x_text_rotate,
    y_title,
    y_title_size,
    y_title_font,
    y_title_color,
    y_text_size,
    y_text_color,
    y_text_italic,
    legend_font,
    legend_size,
  } = chartParam;

  const { chartWidth, chartHeight } = chartSize;
  const width = useMemo(() => {
    return 800 * (1 + width_rate * 0.1);
  }, [width_rate]);

  const height = useMemo(() => {
    return 600 * (1 + height_rate * 0.1);
  }, [height_rate]);

  const wrapRef = useRef();
  const svgRef = useRef();
  const groupRef = useRef();
  const xScale = useRef();
  const yScale = useRef();
  const colorScale = useRef();
  const zScale = useRef();

  const [margin, setMargin] = useState({
    top: 50,
    bottom: x_text_rotate == 0 ? 100 : 230,
    left: 120,
    right: 100,
  });

  // 当前格子数据
  const [currentData, setCurrentData] = useState({});

  const innerWidth = useMemo(() => {
    return width - margin.left - margin.right;
  }, [width, margin]);

  const innerHeight = useMemo(() => {
    return height - margin.top - margin.bottom;
  }, [height, margin]);

  // x轴数据去重
  const xAxisData = [...new Set(chart_data.map((item) => item.x))];
  // y轴数据去重
  const yAxisData = [...new Set(chart_data.map((item) => item.y))];
  // 最小值
  const minValue = d3.min(chart_data, (item) => +item.rvalue);
  // 最大值
  const maxValue = d3.max(chart_data, (item) => +item.rvalue);
  // 最小绝对值
  const minABS = d3.min(chart_data, (item) => Math.abs(+item.rvalue));
  // 最大绝对值
  const maxABS = d3.max(chart_data, (item) => Math.abs(+item.rvalue));
  // x轴比例尺
  xScale.current = d3.scaleBand().domain(xAxisData).range([0, innerWidth]);
  // y轴比例尺
  yScale.current = d3.scaleBand().domain(yAxisData).range([0, innerHeight]);
  // 刻度比例尺
  zScale.current = d3
    .scaleLinear()
    .domain([maxValue, minValue])
    .range([0, innerHeight])
    .nice();

  // 颜色比例尺
  colorScale.current = d3
    .scaleLinear()
    .domain([minValue, (maxValue + minValue) / 2, maxValue])
    .range(color_list);
  // x轴格子宽度
  const xWidth = xScale.current.bandwidth();
  // y轴格子宽度
  const yHeight = yScale.current.bandwidth();

  const drawChart = () => {
    // svg标签
    svgRef.current = d3
      .select(wrapRef.current)
      .append("svg")
      .attr("id", "interCorHeatmap-svg")
      .attr("width", width)
      .attr("height", height);

    // cell group
    groupRef.current = svgRef.current
      .append("g")
      .attr("class", "cellGroup")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // 绘制格子
    const groupsPlots = groupRef.current
      .selectAll("g")
      .data(chart_data)
      .join("g")
      .attr(
        "transform",
        (item) =>
          `translate(${xScale.current(item.x)},${yScale.current(item.y)})`
      );

    groupsPlots
      .append("rect")
      .attr("width", xWidth)
      .attr("height", yHeight)
      .attr("stroke", () => {
        const shapeArr = ["color", "shade"];
        return !shapeArr.includes(chart_shape) ? "#333" : "";
      })
      .attr("stroke-width", 0.5)
      .attr("fill", (item) => {
        const shapeArr = ["color", "shade"];
        return shapeArr.includes(chart_shape)
          ? colorScale.current(+item.rvalue)
          : "#fff";
      })
      .on("mousemove", (item) => {
        setCurrentData(item);
        const offsetX =
          d3.event.x - (svgRef.current.scrollLeft || 0) - 200 + "px";
        const offsetY =
          d3.event.y - (svgRef.current.scrollTop || 0) - 80 + "px";
        // tips出现
        d3.select("#interCorHeatmapTips")
          .style("display", "block")
          .style("left", offsetX)
          .style("top", offsetY);
        // 当前行列
        d3.select(".cellGroup")
          .selectAll("rect")
          .attr("fill-opacity", (d) => {
            if (d.x === item.x || d.y === item.y) {
              return "0.5";
            }
            return 1;
          });
        // x坐标文字
        d3.select(".xAxisGroup")
          .selectAll("text")
          .attr("fill", (d) => {
            return d === item.x ? "red" : "#000";
          });
        // y坐标文字
        d3.select(".yAxisGroup")
          .selectAll("text")
          .attr("fill", (d) => {
            return d === item.y ? "red" : "#000";
          });
      })
      .on("mouseout", () => {
        setCurrentData({});
        d3.select("#interCorHeatmapTips").style("display", "none");
        d3.select(".cellGroup").selectAll("rect").attr("fill-opacity", 1);
        d3.select(".xAxisGroup").selectAll("text").attr("fill", "#000");
        d3.select(".yAxisGroup").selectAll("text").attr("fill", "#000");
      })
      .style("cursor", "pointer");

    // number
    if (chart_shape === "number") {
      groupsPlots
        .append("text")
        .attr("fill", "#000")
        .text((item) => {
          return (+item.rvalue).toFixed(2);
        })
        .attr("x", xScale.current.bandwidth() / 2)
        .attr("y", yScale.current.bandwidth() / 2 + 2)
        .attr("fill", (item) => colorScale.current(item.rvalue))
        .attr("text-anchor", "middle")
        .attr("alignment-baseline", "middle");
    }

    // ellipse
    if (chart_shape === "ellipse") {
      if (xWidth / 2 > 1) {
        const ryScale = d3
          .scaleLinear()
          .domain([minABS, maxABS])
          .range([1, yHeight / 4]);

        groupsPlots
          .append("ellipse")
          .attr("rx", xWidth / 2)
          .attr("ry", (item) => ryScale(Math.abs(+item.rvalue)))
          .attr("cx", xWidth / 2)
          .attr("cy", yHeight / 2)
          .attr("fill", (item) => colorScale.current(item.rvalue))
          .on("mousemove", (item) => {
            setCurrentData(item);
            const offsetX =
              d3.event.x - (svgRef.current.scrollLeft || 0) - 200 + "px";
            const offsetY =
              d3.event.y - (svgRef.current.scrollTop || 0) - 80 + "px";
            // tips出现
            d3.select("#interCorHeatmapTips")
              .style("display", "block")
              .style("left", offsetX)
              .style("top", offsetY);
            // 当前行列
            d3.select(".cellGroup")
              .selectAll("rect")
              .attr("fill-opacity", (d) => {
                if (d.x === item.x || d.y === item.y) {
                  return "0.5";
                }
                return 1;
              });
            // x坐标文字
            d3.select(".xAxisGroup")
              .selectAll("text")
              .attr("fill", (d) => {
                return d === item.x ? "red" : "#000";
              });
            // y坐标文字
            d3.select(".yAxisGroup")
              .selectAll("text")
              .attr("fill", (d) => {
                return d === item.y ? "red" : "#000";
              });
          })
          .on("mouseout", () => {
            setCurrentData({});
            d3.select("#interCorHeatmapTips").style("display", "none");
            d3.select(".cellGroup").selectAll("rect").attr("fill-opacity", 1);
            d3.select(".xAxisGroup").selectAll("text").attr("fill", "#000");
            d3.select(".yAxisGroup").selectAll("text").attr("fill", "#000");
          })
          .style("cursor", "pointer")
          .attr("transform", (item) => {
            const angle = (Math.atan(yHeight / xWidth) * 180) / Math.PI;
            return `rotate(${item.rvalue > 0 ? -angle : angle},${xWidth / 2},${
              yHeight / 2
            })`;
          });
      }
    }

    // circle
    if (chart_shape === "circle") {
      const circle_size = Math.min(xWidth, yHeight) / 2;
      if (circle_size > 4) {
        const rScale = d3
          .scaleLinear()
          .domain([minABS, maxABS])
          .range([4, circle_size]);

        groupsPlots
          .append("circle")
          .attr("r", (item) => rScale(Math.abs(+item.rvalue)))
          .attr("fill", (item) => colorScale.current(item.rvalue))
          .attr("cx", xWidth / 2)
          .attr("cy", yHeight / 2)
          .on("mousemove", (item) => {
            setCurrentData(item);
            const offsetX =
              d3.event.x - (svgRef.current.scrollLeft || 0) - 200 + "px";
            const offsetY =
              d3.event.y - (svgRef.current.scrollTop || 0) - 80 + "px";
            // tips出现
            d3.select("#interCorHeatmapTips")
              .style("display", "block")
              .style("left", offsetX)
              .style("top", offsetY);
            // 当前行列
            d3.select(".cellGroup")
              .selectAll("rect")
              .attr("fill-opacity", (d) => {
                if (d.x === item.x || d.y === item.y) {
                  return "0.5";
                }
                return 1;
              });
            // x坐标文字
            d3.select(".xAxisGroup")
              .selectAll("text")
              .attr("fill", (d) => {
                return d === item.x ? "red" : "#000";
              });
            // y坐标文字
            d3.select(".yAxisGroup")
              .selectAll("text")
              .attr("fill", (d) => {
                return d === item.y ? "red" : "#000";
              });
          })
          .on("mouseout", () => {
            setCurrentData({});
            d3.select("#interCorHeatmapTips").style("display", "none");
            d3.select(".cellGroup").selectAll("rect").attr("fill-opacity", 1);
            d3.select(".xAxisGroup").selectAll("text").attr("fill", "#000");
            d3.select(".yAxisGroup").selectAll("text").attr("fill", "#000");
          })
          .style("cursor", "pointer");
      }
    }

    // square
    if (chart_shape === "square") {
      const square_size = Math.min(xWidth, yHeight) * 0.8;
      if (square_size > 16) {
        const dScale = d3
          .scaleLinear()
          .domain([minABS, maxABS])
          .range([16, square_size]);

        groupsPlots
          .append("rect")
          .attr("width", (item) => dScale(Math.abs(+item.rvalue)))
          .attr("height", (item) => dScale(Math.abs(+item.rvalue)))
          .attr("fill", (item) => colorScale.current(item.rvalue))
          .attr("x", (item) => (xWidth - dScale(Math.abs(+item.rvalue))) / 2)
          .attr("y", (item) => (yHeight - dScale(Math.abs(+item.rvalue))) / 2)
          .on("mousemove", (item) => {
            setCurrentData(item);
            const offsetX =
              d3.event.x - (svgRef.current.scrollLeft || 0) - 200 + "px";
            const offsetY =
              d3.event.y - (svgRef.current.scrollTop || 0) - 80 + "px";
            // tips出现
            d3.select("#interCorHeatmapTips")
              .style("display", "block")
              .style("left", offsetX)
              .style("top", offsetY);
            // 当前行列
            d3.select(".cellGroup")
              .selectAll("rect")
              .attr("fill-opacity", (d) => {
                if (d.x === item.x || d.y === item.y) {
                  return "0.5";
                }
                return 1;
              });
            // x坐标文字
            d3.select(".xAxisGroup")
              .selectAll("text")
              .attr("fill", (d) => {
                return d === item.x ? "red" : "#000";
              });
            // y坐标文字
            d3.select(".yAxisGroup")
              .selectAll("text")
              .attr("fill", (d) => {
                return d === item.y ? "red" : "#000";
              });
          })
          .on("mouseout", () => {
            setCurrentData({});
            d3.select("#interCorHeatmapTips").style("display", "none");
            d3.select(".cellGroup").selectAll("rect").attr("fill-opacity", 1);
            d3.select(".xAxisGroup").selectAll("text").attr("fill", "#000");
            d3.select(".yAxisGroup").selectAll("text").attr("fill", "#000");
          })
          .style("cursor", "pointer");
      }
    }

    // shade
    if (chart_shape === "shade") {
      groupRef.current
        .append("defs")
        .append("pattern")
        .attr("id", "shadeLine")
        .attr("patternUnits", "userSpaceOnUse")
        .attr("width", xWidth / 2)
        .attr("height", yHeight / 2)
        .append("path")
        .attr("d", `M 0 0 L ${xWidth} ${yHeight}`)
        .attr("stroke", "#fff");

      groupsPlots
        .append("rect")
        .attr("width", xWidth)
        .attr("height", yHeight)
        .attr("fill", (item) => {
          return item.rvalue < (maxValue + minValue) / 2
            ? "url(#shadeLine)"
            : "none";
        })
        .on("mousemove", (item) => {
          setCurrentData(item);
          const offsetX =
            d3.event.x - (svgRef.current.scrollLeft || 0) - 200 + "px";
          const offsetY =
            d3.event.y - (svgRef.current.scrollTop || 0) - 80 + "px";
          // tips出现
          d3.select("#interCorHeatmapTips")
            .style("display", "block")
            .style("left", offsetX)
            .style("top", offsetY);
          // 当前行列
          d3.select(".cellGroup")
            .selectAll("rect")
            .attr("fill-opacity", (d) => {
              if (d.x === item.x || d.y === item.y) {
                return "0.5";
              }
              return 1;
            });
          // x坐标文字
          d3.select(".xAxisGroup")
            .selectAll("text")
            .attr("fill", (d) => {
              return d === item.x ? "red" : "#000";
            });
          // y坐标文字
          d3.select(".yAxisGroup")
            .selectAll("text")
            .attr("fill", (d) => {
              return d === item.y ? "red" : "#000";
            });
        })
        .on("mouseout", () => {
          setCurrentData({});
          d3.select("#interCorHeatmapTips").style("display", "none");
          d3.select(".cellGroup").selectAll("rect").attr("fill-opacity", 1);
          d3.select(".xAxisGroup").selectAll("text").attr("fill", "#000");
          d3.select(".yAxisGroup").selectAll("text").attr("fill", "#000");
        })
        .style("cursor", "pointer");
    }

    // 显示星标
    if (show_star) {
      groupsPlots
        .append("text")
        .attr("fill", star_color)
        .text((item) => {
          if (sig_level === 0.001) {
            if (item.pvalue < 0.001) {
              return "***";
            }
            if (item.pvalue >= 0.001 && item.pvalue < 0.01) {
              return "**";
            }
            if (item.pvalue >= 0.01 && item.pvalue < 0.05) {
              return "*";
            }
          }

          if (sig_level === 0.01) {
            if (item.pvalue < 0.01) {
              return "**";
            }
            if (item.pvalue >= 0.01 && item.pvalue < 0.05) {
              return "*";
            }
          }

          if (sig_level === 0.05) {
            if (item.pvalue < 0.05) {
              return "*";
            }
          }
        })
        .attr("x", xScale.current.bandwidth() / 2)
        .attr("y", yScale.current.bandwidth() / 2 + 5)
        .attr("text-anchor", "middle")
        .attr("alignment-baseline", "middle")
        .style("font-size", 16 + star_size);
    }
  };

  //   绘制x轴y轴文字
  const drawAxisText = () => {
    // x轴文字
    // svgRef.current
    //   .append("g")
    //   .attr("class", "xAxisGroup")
    //   .attr(
    //     "transform",
    //     `translate(${margin.left + xWidth / 2},${
    //       margin.top + innerHeight + 20
    //     })`
    //   )
    //   .selectAll("text")
    //   .data(xAxisData)
    //   .join("text")
    //   .text((d) => d)
    //   .attr("x", (d) => xScale.current(d))
    //   .attr("font-size", x_text_size)
    //   .attr("font-style", x_text_italic ? "italic" : "normal")
    //   .attr("fill", x_text_color)
    //   .attr("text-anchor", "middle");

    svgRef.current
      .append("g")
      .attr("class", "xAxisGroup")
      .attr(
        "transform",
        `translate(${margin.left + xWidth / 2},${
          margin.top + innerHeight + 20
        })`
      )
      .selectAll("text")
      .data(xAxisData)
      .join("text")
      .text((d) => d)
      .attr("x", (d) => xScale.current(d))
      .attr("y", 0)
      .attr("dy", ".35em")
      .attr("font-size", x_text_size)
      .attr("font-style", x_text_italic ? "italic" : "normal")
      .attr("fill", x_text_color)
      .attr("text-anchor", x_text_rotate == 0 ? "middle" : "start")
      .attr(
        "transform",
        (d) => `rotate(${x_text_rotate} ${xScale.current(d)}, 0)`
      );

    // y轴文字
    svgRef.current
      .append("g")
      .attr("class", "yAxisGroup")
      .attr(
        "transform",
        `translate(${margin.left - 10},${margin.top + yHeight / 2})`
      )
      .selectAll("text")
      .data(yAxisData)
      .join("text")
      .text((d) => d)
      .attr("y", (d) => yScale.current(d))
      .attr("font-size", y_text_size)
      .attr("font-style", y_text_italic ? "italic" : "normal")
      .attr("fill", y_text_color)
      .attr("text-anchor", "end");
  };

  // 绘制渐变色条
  const drawLinearGradient = () => {
    const linearGroup = svgRef.current.append("g").attr("class", "linearGroup");
    const linearGradient = linearGroup
      .append("defs")
      .append("linearGradient")
      .attr("id", "linear")
      .attr("x1", "0%")
      .attr("x2", "0%")
      .attr("y1", "0%")
      .attr("y2", "100%");

    linearGradient
      .append("stop")
      .attr("offset", "0%")
      .attr("stop-color", color_list[2]);

    linearGradient
      .append("stop")
      .attr("offset", "50%")
      .attr("stop-color", color_list[1]);

    linearGradient
      .append("stop")
      .attr("offset", "100%")
      .attr("stop-color", color_list[0]);

    linearGroup
      .append("rect")
      .attr("width", xWidth / 2)
      .attr("height", innerHeight)
      .attr("fill", "url(#linear)")
      .attr("x", width - margin.right + 10)
      .attr("y", margin.top);

    // 渐变刻度尺
    const zAxisData = d3.axisRight(zScale.current);
    const zAxisGroup = linearGroup
      .append("g")
      .attr("class", "zAxisGroup")
      .call(zAxisData);

    zAxisGroup.attr(
      "transform",
      `translate(${width - margin.right + 10 + xWidth / 2},${margin.top})`
    );

    d3.select(".zAxisGroup")
      .selectAll(".tick")
      .select("text")
      .attr("font-family", legend_font)
      .attr("font-size", legend_size);
  };

  const drawTitle = () => {
    // 主标题
    groupRef.current
      .append("g")
      .attr("transform", `translate(${innerWidth / 2},${-10})`)
      .append("text")
      .attr("text-anchor", "middle")
      .text(main_title)
      .attr("fill", main_title_color)
      .attr("font-size", main_title_size)
      .attr("font-family", main_title_font);

    // xAxisGroup高
    var elementHeightPx = d3
      .select(".xAxisGroup")
      .node()
      .getBoundingClientRect().height;

    // x轴
    groupRef.current
      .append("g")
      .attr(
        "transform",
        `translate(${innerWidth / 2},${
          innerHeight + margin.top + elementHeightPx
        })`
      )
      .append("text")
      .attr("text-anchor", "middle")
      .text(x_title)
      .attr("fill", x_title_color)
      .attr("font-size", x_title_size)
      .attr("font-family", x_title_font);

    // y轴
    groupRef.current
      .append("g")
      .attr(
        "transform",
        `translate(${-margin.left + 20},${innerHeight / 2}) rotate(-90)`
      )
      .append("text")
      .attr("text-anchor", "middle")
      .text(y_title)
      .attr("fill", y_title_color)
      .attr("font-size", y_title_size)
      .attr("font-family", y_title_font);
  };

  useLayoutEffect(() => {
    const ynode = d3.select(".yAxisGroup").node();
    const rightNode = d3.select(".linearGroup").node();
    if (ynode) {
      const left = ynode.getBoundingClientRect().width;

      if (left > 0) {
        margin.left = left + 30;
        setMargin({ ...margin });
      }
    }
    if (rightNode) {
      const right = rightNode.getBoundingClientRect().width;
      if (right > 0) {
        margin.right = right + 15;
        setMargin({ ...margin });
      }
    }
  }, [chartParam]);

  useEffect(() => {
    if (svgRef.current) {
      d3.select("#interCorHeatmap").select("svg").remove();
    }
    if (Array.isArray(chart_data) && chart_data.length > 0) {
      drawChart();
      drawAxisText();
      drawTitle();
      drawLinearGradient();
    }
  }, [chartParam, width, height, margin]);

  return (
    <>
      {chart_data.length > 0 && (
        <>
          <div
            className={style.tips}
            id="interCorHeatmapTips"
          >
            <p>pvalue：{currentData.pvalue}</p>
            <p>rvalue：{currentData.rvalue}</p>
          </div>
          <div
            id="interCorHeatmap"
            style={{
              width: chartWidth,
              height: chartHeight,
              overflow: "auto",
            }}
            ref={wrapRef}
          />
        </>
      )}
      {chart_data.length === 0 && <EmptyComponent />}
    </>
  );
};

export default ChartImg;
