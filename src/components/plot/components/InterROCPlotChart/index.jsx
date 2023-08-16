import React, { useState, useEffect, useRef, useMemo, memo } from "react";
import * as d3 from "d3";

const RocChart = (props) => {
  const svgRef = useRef();
  const initRef = useRef(0);
  const { chartParam, width, height, project_id } = props;

  const {
    guideLine,
    strokeWidth,
    gridLine,
    color_list,
    width_rate,
    line_style,
    chartData = [],
    main_title,
    main_title_color,
    main_title_size,
    main_title_font,
    x_title,
    x_title_size,
    x_title_font,
    x_title_color,
    x_text_font,
    x_text_size,
    x_text_color,
    y_title,
    y_title_size,
    y_title_font,
    y_title_color,
    y_text_font,
    y_text_size,
    y_text_color,
  } = chartParam;

  const [margin, setMargin] = useState({
    top: 50,
    bottom: 50,
    left: 82,
    right: 200,
  });

  // 参考线
  const dashWidth = 10;
  const WIDTH = 800;

  const dashLine = {
    solid: "0",
    dashed: "20 5",
    dotted: "5",
    dashdot: "2 2 20 2",
  };

  const innerWidth = useMemo(() => {
    const val = WIDTH * (width_rate * 0.1 + 1) - margin.left - margin.right;
    if (val > 0) {
      return val;
    }
  }, [width_rate, margin]);

  const drawChart = () => {
    // 数据分组
    const groupData = d3
      .nest()
      .key((item) => item.type)
      .entries(chartData);
    // x轴最小值
    const xMinData = d3.min(chartData, (item) => item.xAxis);
    // x轴最大值
    const xMaxData = d3.max(chartData, (item) => item.xAxis);
    // y轴最小值
    const yMinData = d3.min(chartData, (item) => item.yAxis);
    // y轴最大值
    const yMaxData = d3.max(chartData, (item) => item.yAxis);
    // x轴比例尺
    const xScale = d3
      .scaleLinear()
      .domain([xMinData - 0.1, xMaxData + 0.1])
      .range([0, innerWidth]);
    // y轴比例尺
    const yScale = d3
      .scaleLinear()
      .domain([yMinData - 0.1, yMaxData + 0.1])
      .range([innerWidth, 0])
      .nice();
    // 颜色比例尺
    const colorScale = d3
      .scaleOrdinal()
      .domain(groupData.map((item) => item.key))
      .range(color_list);
    // 重绘
    d3.select(svgRef.current).select("svg") &&
      d3.select(svgRef.current).select("svg").remove();
    // svg
    const svg = d3
      .select(svgRef.current)
      .append("svg")
      .attr("id", "interROCPlot-svg")
      .attr("width", WIDTH * (width_rate * 0.1 + 1))
      .attr("height", WIDTH * (width_rate * 0.1 + 1));

    // total group
    const group = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // 曲线函数
    const line = d3
      .line()
      // 曲线样式
      // .curve(d3.curveStep)
      .x((d) => xScale(d.xAxis))
      .y((d) => yScale(d.yAxis));

    // x坐标轴
    const xAxisMethod = d3.axisBottom(xScale).tickSizeOuter(-innerWidth);

    // 网格线
    gridLine &&
      xAxisMethod.tickSize(gridLine ? -innerWidth : 0).tickPadding(10);

    // y坐标轴
    const yAxisMethod = d3.axisLeft(yScale).tickSizeOuter(-innerWidth);

    // 网格线
    gridLine &&
      yAxisMethod.tickSize(gridLine ? -innerWidth : 0).tickPadding(10);

    const xAxisGroup = group
      .append("g")
      .call(xAxisMethod)
      .attr("class", "xAxisGroup");
    const yAxisGroup = group
      .append("g")
      .call(yAxisMethod)
      .attr("class", "yAxisGroup");
    xAxisGroup.attr("transform", `translate(0, ${innerWidth})`);

    d3.select(".xAxisGroup")
      .selectAll(".tick")
      .selectAll("line")
      .attr("stroke-opacity", gridLine ? 0.15 : 1);

    d3.select(".yAxisGroup")
      .selectAll(".tick")
      .selectAll("line")
      .attr("stroke-opacity", gridLine ? 0.15 : 1);

    const drawChartLine = (data) => {
      initRef.current += 1;
      // 重新画线
      d3.select(".chartLine") && d3.select(".chartLine").remove();
      const linePath = group
        .append("g")
        .attr("class", "chartLine")
        .selectAll("path")
        .data(data)
        .join("path")
        .attr("d", (item) => line(item.values))
        .attr("fill", "none")
        .attr("stroke", (item) => colorScale(item.key))
        .attr("stroke-width", strokeWidth)
        .attr("stroke-dasharray", dashLine[line_style]);

      if (initRef.current <= 2 && data.length > 0) {
        // 计算曲线路径长度
        const totalLength = linePath.node().getTotalLength();
        // 设置曲线路径起始点
        linePath
          .attr("stroke-dasharray", totalLength + " " + totalLength)
          .attr("stroke-dashoffset", totalLength)
          .transition()
          .duration(1000)
          .ease(d3.easeLinear)
          .attr("stroke-dashoffset", 0);
      }
    };
    drawChartLine(groupData);
    // 图例数据
    const legendData = groupData.map((item) => {
      return {
        type: item.key,
        color: colorScale(item.key),
        active: false,
      };
    });
    const showSet = new Set(groupData.map((item) => item.key));
    // 图例icon
    const legendGroup = group.append("g").attr("class", "legendGroup");
    legendGroup
      .append("g")
      .attr("class", "legend_icon")
      .selectAll("rect")
      .data(legendData)
      .join("rect")
      .attr("width", 30)
      .attr("height", 8)
      .attr("rx", 4)
      .attr("ry", 4)
      .style("cursor", "pointer")
      .attr("fill", (item) => colorScale(item.type))
      .attr("x", innerWidth + 20)
      .attr("y", (_, idx) => 20 * (idx + 1))
      .on("click", function (item) {
        item.active = !item.active;
        if (item.active) {
          d3.select(this).attr("fill", "#ddd");
          showSet.delete(item.type);
          const selectData = groupData.filter((d) => showSet.has(d.key));
          drawChartLine(selectData);
        } else {
          showSet.add(item.type);
          const selectData = groupData.filter((d) => showSet.has(d.key));
          drawChartLine(selectData);
          d3.select(this).attr("fill", colorScale(item.type));
        }
      });

    // 图例文字
    legendGroup
      .append("g")
      .selectAll("text")
      .data(legendData)
      .join("text")
      .text((item) => item.type)
      .attr("fill", "#666")
      .attr("x", innerWidth + 60)
      .attr("y", (item, idx) => 20 * (idx + 1) + 9);

    // 参考线
    guideLine &&
      group
        .append("line")
        .attr("x1", xScale(xMinData - 0.1))
        .attr("y1", yScale(yMinData - 0.1))
        .attr("x2", xScale(xMaxData + 0.1))
        .attr("y2", yScale(yMaxData + 0.1))
        .attr("fill", "none")
        .attr("stroke", "#000")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", dashWidth);

    // 主标题
    group
      .append("g")
      .append("text")
      .text(main_title)
      .attr("text-anchor", "middle")
      .attr("fill", main_title_color)
      .attr("font-size", main_title_size)
      .style("font-family", main_title_font)
      .attr("transform", `translate(${innerWidth / 2},-10)`);

    // x轴标题
    group
      .append("g")
      .append("text")
      .text(x_title)
      .attr("text-anchor", "middle")
      .attr("fill", x_title_color)
      .attr("font-size", x_title_size)
      .style("font-family", x_title_font)
      .attr("transform", `translate(${innerWidth / 2},${innerWidth + 40})`);

    // y轴标题
    group
      .append("g")
      .append("text")
      .text(y_title)
      .attr("text-anchor", "middle")
      .attr("fill", y_title_color)
      .attr("font-size", y_title_size)
      .style("font-family", y_title_font)
      .attr("transform", `translate(-40,${innerWidth / 2}) rotate(-90)`);

    // x轴文字
    xAxisGroup
      .selectAll(".tick")
      .select("text")
      .attr("fill", x_text_color)
      .attr("font-family", x_text_font)
      .attr("font-size", x_text_size);

    // y轴文字
    yAxisGroup
      .selectAll(".tick")
      .select("text")
      .attr("fill", y_text_color)
      .attr("font-family", y_text_font)
      .attr("font-size", y_text_size);
  };

  useEffect(() => {
    if (Array.isArray(chartData) && chartData.length > 0) {
      drawChart();
    }
  }, [chartParam, margin]);

  useEffect(() => {
    setTimeout(() => {
      const ynode = d3.select(".yAxisGroup").node();
      const lengedNode = d3.select(".legendGroup").node();
      if (ynode) {
        const left = ynode.getBoundingClientRect().width - innerWidth;
        if (left > 0) {
          margin.left = left + 50;
          setMargin({ ...margin });
        }
      }

      if (lengedNode) {
        const lengWidth = lengedNode.getBoundingClientRect().width;
        if (lengWidth > 0) {
          setMargin({ ...margin, right: lengWidth + 80 });
        }
      }
    }, 100);
  }, [width_rate, project_id]);

  return (
    <div
      ref={svgRef}
      style={{
        width: width,
        height: height,
        overflow: "auto",
        position: "relative",
      }}
    ></div>
  );
};

export default RocChart;
