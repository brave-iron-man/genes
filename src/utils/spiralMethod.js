import * as d3 from "d3";

function spiralHeatmap(chartRadius, margin) {
  const radians = 0.0174532925;
  var radius = 250;
  var holeRadiusProportion = 0.3;
  var arcsPerCoil = 12;
  var coilPadding = 0;
  var arcLabel = "";
  var coilLabel = "";

  function chart(selection) {
    selection.each(function (data) {
      const arcAngle = 360 / arcsPerCoil;
      const labelRadius = radius + 10;

      var arcLabelsArray = [];

      for (var i = 0; i < arcsPerCoil; i++) {
        arcLabelsArray.push(i);
      }

      updatePathData(data);

      let thisSelection = d3
        .select(this)
        .append("g")
        .attr("class", "spiral-heatmap");

      var arcLabelsG = thisSelection
        .selectAll(".arc-label")
        .data(arcLabelsArray)
        .enter()
        .append("g")
        .attr("class", "arc-label");

      arcLabelsG
        .append("text")
        .attr("class", "arc-label-details")
        .text(function (d) {
          return data[d][arcLabel];
        })
        .attr("x", function (d, i) {
          let labelAngle = i * arcAngle + arcAngle / 2;
          return x(labelAngle, labelRadius);
        })
        .attr("y", function (d, i) {
          let labelAngle = i * arcAngle + arcAngle / 2;
          return y(labelAngle, labelRadius);
        })
        .style("text-anchor", function (d, i) {
          return i < arcLabelsArray.length / 2 ? "start" : "end";
        });

      arcLabelsG
        .append("line")
        .attr("x2", function (d, i) {
          let lineAngle = i * arcAngle;
          let lineRadius = chartRadius + 10;
          return x(lineAngle, lineRadius);
        })
        .attr("y2", function (d, i) {
          let lineAngle = i * arcAngle;
          let lineRadius = chartRadius + 10;
          return y(lineAngle, lineRadius);
        });

      var arcs = thisSelection
        .selectAll(".arc")
        .data(data)
        .enter()
        .append("g")
        .attr("class", "arc")
        .on("mousemove", function (e) {
          let x_offset = d3.mouse(this)[0];
          let y_offset = d3.mouse(this)[1];

          d3.select(".tips-content")
            .style("display", "block")
            .style("left", x_offset + chartRadius + 20 + margin.left + "px")
            .style("top", y_offset + chartRadius + margin.top - 10 + "px");
          d3.select(".value-tips").text(e.value);
          d3.select(".data-tips").text(e.xLabel);
          d3.select(".hour-tips").text(e.yLabel);
        })
        .on("mouseout", () => {
          d3.select(".tips-content").style("display", "none");
        });

      arcs.append("path").attr("d", function (d) {
        let start = `M ${d.x1} ${d.y1}`;
        let side1 = ` Q ${d.controlPoint1x} ${d.controlPoint1y} ${d.x2} ${d.y2}`;
        let side2 = `L ${d.x3} ${d.y3}`;
        let side3 = ` Q ${d.controlPoint2x} ${d.controlPoint2y} ${d.x4} ${d.y4}`;
        return `${start} ${side1} ${side2} ${side3} Z`;
      });

      let coilLabels = arcs
        .filter(function (d) {
          return d.arcNumber == 0;
        })
        .raise();

      coilLabels
        .append("path")
        .attr("id", function (d) {
          return "path-" + d[coilLabel];
        })
        .attr("d", function (d) {
          let start = `M ${d.x1} ${d.y1}`;
          let side1 = ` Q ${d.controlPoint1x} ${d.controlPoint1y} ${d.x2} ${d.y2}`;
          return start + side1;
        })
        .style("opacity", 0);

      coilLabels
        .append("text")
        .attr("class", "coil-label")
        .attr("x", 3)
        .attr("dy", -4)
        .append("textPath")
        .attr("xlink:href", function (d) {
          return "#path-" + d[coilLabel];
        })
        .text(function (d) {
          return d[coilLabel];
        });
    });

    function updatePathData(data) {
      let holeRadius = radius * holeRadiusProportion;
      let arcAngle = 360 / arcsPerCoil;
      let dataLength = data.length;
      let coils = Math.ceil(dataLength / arcsPerCoil);
      let coilWidth = (chartRadius * (1 - holeRadiusProportion)) / (coils + 1);

      data.forEach(function (d, i) {
        let coil = Math.floor(i / arcsPerCoil);
        let position = i - coil * arcsPerCoil;
        let startAngle = position * arcAngle;
        let endAngle = (position + 1) * arcAngle;
        let startInnerRadius = holeRadius + (i / arcsPerCoil) * coilWidth;
        let startOuterRadius =
          holeRadius +
          (i / arcsPerCoil) * coilWidth +
          coilWidth * (1 - coilPadding);
        let endInnerRadius = holeRadius + ((i + 1) / arcsPerCoil) * coilWidth;
        let endOuterRadius =
          holeRadius +
          ((i + 1) / arcsPerCoil) * coilWidth +
          coilWidth * (1 - coilPadding);

        d.x1 = x(startAngle, startInnerRadius);
        d.y1 = y(startAngle, startInnerRadius);
        d.x2 = x(endAngle, endInnerRadius);
        d.y2 = y(endAngle, endInnerRadius);
        d.x3 = x(endAngle, endOuterRadius);
        d.y3 = y(endAngle, endOuterRadius);
        d.x4 = x(startAngle, startOuterRadius);
        d.y4 = y(startAngle, startOuterRadius);

        let midAngle = startAngle + arcAngle / 2;
        let midInnerRadius = holeRadius + ((i + 0.5) / arcsPerCoil) * coilWidth;
        let midOuterRadius =
          holeRadius +
          ((i + 0.5) / arcsPerCoil) * coilWidth +
          coilWidth * (1 - coilPadding);

        d.mid1x = x(midAngle, midInnerRadius);
        d.mid1y = y(midAngle, midInnerRadius);
        d.mid2x = x(midAngle, midOuterRadius);
        d.mid2y = y(midAngle, midOuterRadius);

        d.controlPoint1x = (d.mid1x - 0.25 * d.x1 - 0.25 * d.x2) / 0.5;
        d.controlPoint1y = (d.mid1y - 0.25 * d.y1 - 0.25 * d.y2) / 0.5;
        d.controlPoint2x = (d.mid2x - 0.25 * d.x3 - 0.25 * d.x4) / 0.5;
        d.controlPoint2y = (d.mid2y - 0.25 * d.y3 - 0.25 * d.y4) / 0.5;

        d.arcNumber = position;
        d.coilNumber = coil;
      });

      return data;
    }

    function x(angle, radius) {
      let a = 360 - angle;
      a = a + 180;
      return radius * Math.sin(a * radians);
    }

    function y(angle, radius) {
      let a = 360 - angle;
      a = a + 180;
      return radius * Math.cos(a * radians);
    }

    function chartWH(r) {
      return r * 2;
    }
  }

  chart.radius = function (value) {
    if (!arguments.length) return radius;
    radius = value;
    return chart;
  };

  chart.holeRadiusProportion = function (value) {
    if (!arguments.length) return holeRadiusProportion;
    holeRadiusProportion = value;
    return chart;
  };

  chart.arcsPerCoil = function (value) {
    if (!arguments.length) return arcsPerCoil;
    arcsPerCoil = value;
    return chart;
  };

  chart.coilPadding = function (value) {
    if (!arguments.length) return coilPadding;
    coilPadding = value;
    return chart;
  };

  chart.arcLabel = function (value) {
    if (!arguments.length) return arcLabel;
    arcLabel = value;
    return chart;
  };

  chart.coilLabel = function (value) {
    if (!arguments.length) return coilLabel;
    coilLabel = value;
    return chart;
  };

  return chart;
}

export { spiralHeatmap };
