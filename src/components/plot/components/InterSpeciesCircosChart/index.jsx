import React, { useRef, useEffect } from "react";
import * as d3 from "d3";

const Index = (props) => {
  const { chart_param, width, height } = props;
  const {
    tax_color_list,
    sample_color_list,
    link_opacity,
    show_tax_label,
    label_fontcolor,
    label_fontsize,
    show_percent_axis,
    axis_fontsize,
    chart_data,
    width_rate,
  } = chart_param;

  const wrapRef = useRef();
  const taxColorScale = useRef();
  const sampleColorScale = useRef();

  const drawChart = () => {
    const WIDTH = width * (1 + 0.1 * (width_rate - 1));
    const HEIGHT = height * (1 + 0.1 * (width_rate - 1));

    const { data, classification } = chart_data;
    // 外圈半径
    const outerRadius = Math.min(WIDTH, HEIGHT) * 0.2;
    // 内圈半径
    const innerRadius = outerRadius - 20;

    // 第一圈圆环
    const arcOne = d3
      .arc()
      .innerRadius(innerRadius + 30)
      .outerRadius(outerRadius + 30);

    // 数据转化
    const chord = d3.chord().padAngle(0.09).sortSubgroups(d3.descending);

    const chord_data = chord(data);

    chord_data.groups = chord_data.groups.map((item, index) => {
      return {
        ...classification[index],
        ...item,
      };
    });

    // 面积半径
    const ribbon = d3.ribbon().radius(outerRadius + 5);

    const taxData = classification.filter((item) => item.type === "species");
    const sampleData = classification.filter((item) => item.type === "sample");

    taxColorScale.current = d3
      .scaleOrdinal()
      .domain(taxData.map((d) => d.name))
      .range(tax_color_list);

    sampleColorScale.current = d3
      .scaleOrdinal()
      .domain(sampleData.map((d) => d.name))
      .range(sample_color_list);

    // 刻度线数据
    const groupTicks = (d, step) => {
      let result = [];
      if (d.endAngle - d.startAngle > 0.25) {
        const k = (d.endAngle - d.startAngle) / d.rate;
        result = d3.range(0, d.rate, step).map((item) => {
          return { ...d, angle: item * k + d.startAngle, rate: item };
        });
        if (result.length > 0) {
          result.push({
            ...d,
            angle: result[result.length - 1].endAngle,
            endAngle: d.endAngle,
          });
        }
      } else {
        result.push({
          ...d,
          rate: 0,
          angle: d.startAngle,
          endAngle: d.startAngle,
        });
        result.push({
          ...d,
          angle: d.endAngle,
          endAngle: d.endAngle,
        });
      }
      return result;
    };

    // 标签数字
    const formatValue = d3.format(".0%");

    // 重绘
    d3.select(wrapRef.current).select("svg") &&
      d3.select(wrapRef.current).select("svg").remove();

    const svg = d3
      .select(wrapRef.current)
      .append("svg")
      .attr("id", "ipc-svg")
      .attr("width", WIDTH)
      .attr("height", HEIGHT)
      .attr("viewBox", [-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT]);

    const groupOne = svg
      .append("g")
      .selectAll("g")
      .data(chord_data.groups)
      .join("g");

    // 第一圈
    groupOne
      .append("path")
      .attr("d", arcOne)
      .attr("fill-opacity", 0.8)
      .attr("fill", (d) => {
        if (d.type === "species") {
          return taxColorScale.current(d.name);
        }
        return sampleColorScale.current(d.name);
      })
      .attr("stroke", (d) => {
        if (d.type === "species") {
          return d3.rgb(taxColorScale.current(d.name)).darker();
        }
        return d3.rgb(sampleColorScale.current(d.name)).darker();
      })
      .on("mouseenter", function () {
        d3.select(this).attr("fill-opacity", 1);
      })
      .on("mouseout", function () {
        d3.select(this).attr("fill-opacity", 0.8);
      })
      .style("cursor", "pointer");

    if (show_percent_axis) {
      // 刻度
      const groupTick = groupOne
        .append("g")
        .selectAll("g")
        .data((d) => {
          return groupTicks(d, 10);
        })
        .join("g")
        .attr(
          "transform",
          (d) =>
            ` rotate(${(d.angle * 180) / Math.PI - 90}) translate(${
              outerRadius + 30
            },0)`
        );

      // 刻度线
      groupTick
        .append("line")
        .attr("stroke", "#000")
        .attr("stroke-opacity", "0.6")
        .attr("x2", 3);

      // 刻度字
      groupTick
        .filter((d) => {
          const value = chord_data.groups[d.index];
          if (value.endAngle - value.startAngle > 0.1) {
            return d.rate % 20 === 0 || d.rate === value.rate;
          }
        })
        .append("text")
        .attr("font-size", axis_fontsize)
        .attr("x", 8)
        .attr("dy", ".35em")
        .attr("transform", (d) =>
          d.angle > Math.PI ? "rotate(180) translate(-16)" : null
        )
        .attr("text-anchor", (d) => (d.angle > Math.PI ? "end" : null))
        .text((d) => formatValue(d.rate / 100));
    }

    // 面积连接
    svg
      .append("g")
      .selectAll("path")
      .data(chord_data)
      .join("path")
      .attr("d", ribbon)
      .attr("opacity", link_opacity)
      .attr("fill", (d) => {
        const data = chord_data.groups[d.source.index];
        if (data.type === "species") {
          return taxColorScale.current(data.name);
        }
        return sampleColorScale.current(data.name);
      })
      .on("mouseenter", function () {
        d3.select(this).attr("opacity", 1);
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", link_opacity);
      })
      .style("cursor", "pointer");

    if (show_tax_label) {
      const radius = outerRadius + 40;
      // 物种名标签
      const tagGroup = svg
        .selectAll(".tags")
        .data(chord_data.groups)
        .join("g")
        .attr(
          "transform",
          (d) =>
            ` rotate(${
              (((d.startAngle + d.endAngle) / 2) * 180) / Math.PI - 90
            }) translate(${radius + 30},0)`
        );

      tagGroup
        .append("text")
        .attr("x", 8)
        .attr("dy", ".35em")
        .attr("transform", (d) =>
          (d.startAngle + d.endAngle) / 2 > Math.PI
            ? "rotate(180) translate(-16)"
            : null
        )
        .text((d) => d.name)
        .attr("fill", label_fontcolor)
        .attr("font-size", label_fontsize)
        .attr("text-anchor", (d) =>
          (d.startAngle + d.endAngle) / 2 > Math.PI ? "end" : null
        );
    }
  };

  useEffect(() => {
    if (chart_data?.data && chart_data?.data.length > 0) {
      drawChart();
    }
  }, [props]);

  return (
    <div
      ref={wrapRef}
      style={{
        width: `${width * 1.01}px`,
        height: `${height * 1.01}px`,
        overflow: "auto",
      }}
    ></div>
  );
};

export default Index;
