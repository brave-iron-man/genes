import * as d3 from 'd3';

const BubbleScatter = (options = {}) => {
  // 获取标签样式
  function getSvgTextStyle({
    text = '',
    fontSize = 14,
    fontFamily = 'Arial',
    fontWeight = 'normal',
  } = {}) {
    const svg = d3
      .select('body')
      .append('svg')
      .attr('class', 'get-svg-text-style');

    const textStyle = svg
      .append('text')
      .text(text)
      .attr('font-size', fontSize)
      .attr('font-family', fontFamily)
      .attr('font-weight', fontWeight)
      .node()
      .getBBox();

    svg.remove();

    return {
      width: textStyle.width,
      height: textStyle.height,
    };
  }

  // 获取离散坐标轴宽高
  function getSvgBandAxisStyle({
    fontSize = 20,
    orient = 'bottom',
    fontFamily = 'Arial',
    fontWeight = 'normal',
    rotate = 0,
    domain = ['A', 'B', 'C'],
    range = [0, 200],
  } = {}) {
    let axis;
    let svg = d3
      .select('body')
      .append('svg')
      .attr('width', 200)
      .attr('height', 100)
      .attr('transform', 'translate(300, 200)')
      .attr('class', 'get-svg-axis-style');

    let scale = d3.scaleBand().domain(domain).range(range);

    if (orient === 'bottom' || orient === 'top') {
      axis = d3.axisBottom(scale);
    } else {
      axis = d3.axisLeft(scale);
    }

    let axisStyle = svg
      .append('g')
      .call(axis)
      .call((g) => {
        g.selectAll('text')
          .attr('fill', '#555')
          .attr('font-size', fontSize)
          .attr('font-family', fontFamily)
          .attr('font-weight', fontWeight)
          .attr(
            'tmpY',
            g.select('text').attr('tmpY') || g.select('text').attr('dy')
          )
          .attr(
            'dy',
            rotate > 70 && rotate <= 90
              ? '0.35em'
              : rotate >= -90 && rotate < -70
              ? '0.4em'
              : g.select('text').attr('tmpY')
          )
          .attr(
            'text-anchor',
            orient === 'left'
              ? 'end'
              : rotate
              ? rotate > 0
                ? 'start'
                : 'end'
              : 'middle'
          )
          .attr(
            'transform',
            `translate(0, 0) ${
              rotate ? `rotate(${rotate} 0 ${g.select('text').attr('y')})` : ''
            }`
          );
      })
      .node()
      .getBBox();

    svg.remove();
    return {
      width: axisStyle.width,
      height: axisStyle.height,
    };
  }

  // 获取散点半径
  function getScatterR(d, minValue, maxValue, minRadius, maxRadius) {
    const r =
      maxValue || minValue
        ? ((d.label - minRadius) / (maxValue + minValue)) *
            (maxRadius - minRadius) +
          minRadius
        : 5;
    return r;
  }

  const strokeDasharray = '5 5';

  let {
    container = '#bubble-scatter',

    top = 40,
    left = 40,
    right = 30,
    bottom = 30,
    data = {},

    colors = ['blue', 'green', 'red', 'yellow'],
    checkedArr = [],
    border_enabled = false,
    grid_enabled = true,
    isDisperse = false,
    isPrefix = false,
    maxRadius = 10,
    minRadius = 1,
    topPadding = 0.2,
    leftPadding = 0.2,

    taxonomy = '',
    taxonomy_clade = '',

    main_title = '',
    main_title_color = '#000',
    main_title_font = 'Arial',
    main_title_size = 14,

    x_title = '',
    x_title_color = '#000',
    x_title_font = 'Arial',
    x_title_size = 14,

    x_text_color = '#000',
    x_text_font = 'Arial',
    x_text_size = 12,
    x_text_rotate = 0,

    y_title = '',
    y_title_color = '#000',
    y_title_font = 'Arial',
    y_title_size = 14,

    y_text_color = '#000',
    y_text_font = 'Arial',
    y_text_size = 12,
    y_text_rotate = 0,
    y_text_style = 'normal',

    legend_title = '',
    legend_title_color = '#000',
    legend_title_size = 14,
    legend_title_font = 'Arial',
    legend_text_color = '#000',
    legend_text_font = 'Arial',
    legend_text_size = 12,
    legend_text_style = 'normal',
    legend_size = 7,
    legend_title2 = '',
    legend_title_color2 = '#000',
    legend_title_size2 = 14,
    legend_title_font2 = 'Arial',
    legend_text_color2 = '#000',
    legend_text_font2 = 'Arial',
    legend_text_size2 = 12,
    legend_size2 = 7,
  } = options;

  const box = document.querySelector(container);
  if (!box || !data || !data.length) return;
  const width = box.offsetWidth;
  const height = box.offsetHeight;
  data = JSON.parse(JSON.stringify(data));

  // 数据num值-自定义最大值/数据最大值-自定义最大值*（自定义最大值-自定义最小值）+自定义最小值
  // 求数据最大值
  let sizeData = [];
  data.forEach((item) => {
    item.data.forEach((subItem) => {
      sizeData.push(subItem);
    });
  });

  let maxValue = d3.max(sizeData, function (d) {
    return d.size;
  });
  let minValue = d3.min(sizeData, function (d) {
    return d.size;
  });

  // 半径数组
  let rData = [];
  sizeData.forEach((item) => {
    rData.push(
      ((item.size - maxRadius) / (maxValue - minValue)) *
        (maxRadius - minRadius) +
        minRadius
    );
  });

  // 数据处理;
  let yPrefix = taxonomy.charAt(0);
  let legendPrefix = taxonomy_clade.charAt(0);

  let prefixGroup = [];
  let prefixY = [];
  data.map((item) => {
    let group = item.group;
    item.group = isDisperse
      ? group === 'others'
        ? group
        : `${legendPrefix}__` + group
      : group;
    prefixGroup.push(item.group);

    item.data.map((subItem) => {
      let value = isDisperse
        ? subItem.y === 'others'
          ? subItem.y
          : `${yPrefix}__` + subItem.y
        : subItem.y;

      subItem.y = value;
      prefixY.push(value);
    });
  });

  // 颜色数组
  let colorData = [];
  data.forEach((item) => {
    item.data.forEach((subItem) => {
      colorData.push(subItem.color);
    });
  });

  // 离散型
  d3.select(container).select('svg').remove();

  let xAxisData = [];
  let yAxisData = [];

  data.forEach((item) => {
    item.data.forEach((subItem) => {
      xAxisData.push(subItem.x);
      yAxisData.push(subItem.y);
    });
  });

  xAxisData = [...new Set(xAxisData)];
  yAxisData = [...new Set(yAxisData)];

  yAxisData = yAxisData.reverse();

  // 主标题高度
  const titleSpace = 10;
  const titleH = getSvgTextStyle({
    text: main_title,
    fontSize: main_title_size,
    fontFamily: main_title_font,
  }).height;
  const titleTotalH = main_title ? titleH + titleSpace : 0;

  // X轴及标题高度
  const xTitleSpace = 10;
  const xTitleH = getSvgTextStyle({
    text: x_title,
    fontSize: x_title_size,
    fontFamily: x_title_font,
  }).height;

  const xTitleTotalH = xTitleH ? +xTitleH + xTitleSpace : 0;
  const xAxisH = getSvgBandAxisStyle({
    fontSize: x_text_size,
    fontFamily: x_text_font,
    rotate: x_text_rotate,
    domain: xAxisData,
  }).height;

  const xAxisAllWidth = xTitleTotalH + xAxisH;

  // Y轴及标题高度
  const yTitleSpace = 10;
  const yTitleW = getSvgTextStyle({
    text: y_title,
    fontSize: y_title_size,
    fontFamily: y_title_font,
  }).height;

  const yTitleTotalW = yTitleW ? yTitleW + yTitleSpace : 0;
  const yAxisW = getSvgBandAxisStyle({
    fontSize: y_text_size,
    fontFamily: y_text_font,
    domain: yAxisData,
    orient: 'left',
  }).width;

  const yAxisAllWidth = yTitleTotalW + yAxisW;

  // 分组图例标题
  const legendTitleSpace = 10;
  const legendTitleStyle = getSvgTextStyle({
    text: legend_title,
    fontSize: legend_title_size,
    fontFamily: legend_title_font,
  });
  const legendTitleW = legendTitleStyle.width;
  const legendTitleH = legendTitleStyle.height;
  const legendTitleTotalH = legendTitleH ? legendTitleH + legendTitleSpace : 0;

  // 大小图例标题
  const legendTitleStyle2 = getSvgTextStyle({
    text: legend_title2,
    fontSize: legend_title_size2,
    fontFamily: legend_title_font2,
  });
  const legendTitleW2 = legendTitleStyle2.width;
  const legendTitleH2 = legendTitleStyle2.height;

  const legend2TitleTotalH = legendTitleH2
    ? legendTitleH2 + legendTitleSpace
    : 0;

  // 分组图例宽、高、间距等
  const legendList = [];
  data.map((item) => {
    legendList.push({
      label: item.group,
      ...getSvgTextStyle({
        text: item.group,
        fontSize: legend_text_size,
        fontFamily: legend_text_font,
      }),
    });
  });

  let legendtextArr = [];
  let legendtextWArr = [];

  legendList.map((item) => {
    legendtextArr.push(item.height);
    legendtextWArr.push(item.width);
  });

  // 大小图例宽、高、间距等
  const legendList2 = [];
  data.map((item) => {
    item.data.map((item2) => {
      legendList2.push({
        label: item2.size,
        ...getSvgTextStyle({
          text: item2.size,
          fontSize: legend_text_size2,
          fontFamily: legend_text_font2,
        }),
      });
    });
  });

  // 按label排序
  legendList2.sort((a, b) => a.label - b.label);
  let sizeLegendArr = legendList2.filter((item) => {
    return item.label !== 0;
  });

  // 大小图例数组存放最小值、中间值、最大值
  let sizeLegend = [];
  sizeLegend.push(sizeLegendArr[0]);

  // 计算中间值索引
  let maxSize = Math.max(...sizeLegendArr.map((item) => item.label));
  let minSize = Math.min(...sizeLegendArr.map((item) => item.label));
  let middle = Math.floor((maxSize + minSize) / 2);

  sizeLegend.push({
    label: middle,
    width: 40,
    height: 14,
  });

  sizeLegend.push(sizeLegendArr[sizeLegendArr.length - 1]);

  const legendLabelSpace = 5;
  const legendBottomSpace = 8;
  const legendRightSpace = 10;
  const legendLeftSpace = 20;

  const legendLabelH = legendList.length
    ? Math.max(legendList[0].height, legend_size * 2)
    : 0;
  const legendLabelW = d3.max(legendList, (d) => d.width) + 70 || 0;

  const legendEachH = legendLabelH + legendBottomSpace;
  const legendEachW =
    legendLabelW + legend_size * 2 + legendLabelSpace + legendRightSpace;

  const chartHeight = height - top - bottom - titleTotalH - xAxisAllWidth;
  const legendStep = Math.floor(chartHeight / legendEachH);
  const legendColumn = Math.ceil(legendList.length / legendStep);

  const legendTotalNum =
    height - top - bottom - titleTotalH - xAxisAllWidth - 150; //能画图例总高度
  const iconR = 4;
  const lableH = 14;
  const lableSpace = 10;
  const labelR = 4;
  const cSpace = 15; //列间距
  const labelMaxW = Math.max(...legendtextWArr); //标签最大宽度

  const lMaxH = 2 * iconR > lableH ? 2 * iconR : lableH;
  const c = Math.floor(legendTotalNum / (lMaxH + lableSpace)); //每列可画几个

  const legendTotal =
    legendList.length > c
      ? Math.ceil(legendList.length / c) *
        (labelMaxW + lableSpace + iconR * 2 + cSpace - 30)
      : labelMaxW + lableSpace + iconR * 2 + cSpace - 30;

  const legendTotalw =
    legendTotal - (legend2TitleTotalH - (lableH + lableSpace) * 4);

  const chartWidth =
    width - left - right - yAxisAllWidth - legendLeftSpace - legendTotalw + 30;

  // 创建svg
  const svg = d3
    .select(container)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('id', 'pca-svg-container');

  // 离散 X Y轴映射
  const tmpX = d3
    .scaleBand()
    .domain(xAxisData)
    .range([0, chartWidth])
    .padding(leftPadding);

  let xClassWidth = tmpX.bandwidth();

  const tmpY = d3
    .scaleBand()
    .domain(yAxisData)
    .range([chartHeight, 0])
    .padding(topPadding);

  let yClassWidth = tmpY.bandwidth();

  //离散  X Y轴
  const xAxis2 = d3
    .axisBottom(tmpX)
    .tickSizeOuter(checkedArr[1].checked ? -chartHeight : 0);
  const yAxis2 = d3
    .axisLeft(tmpY)
    .tickSizeOuter(checkedArr[1].checked ? -chartWidth : 0);
  //  离散 创建X轴
  svg
    .append('g')
    .attr('class', 'svg-x-axis')
    .attr(
      'transform',
      `translate(${left + yAxisAllWidth}, ${height - bottom - xAxisAllWidth})`
    )
    .call(xAxis2)
    .call((g) => {
      g.selectAll('text')
        .attr('fill', x_text_color)
        .attr('font-size', x_text_size)
        .attr('font-family', x_text_font)
        .attr(
          'tmpY',
          g.select('text').attr('tmpY') || g.select('text').attr('dy')
        )
        .attr(
          'dy',
          x_text_rotate > 70 && x_text_rotate <= 90
            ? '0.35em'
            : x_text_rotate >= -90 && x_text_rotate < -70
            ? '0.4em'
            : g.select('text').attr('tmpY')
        )
        .attr(
          'text-anchor',
          x_text_rotate ? (x_text_rotate > 0 ? 'start' : 'end') : 'middle'
        )
        .attr(
          'transform',
          `translate(0, 0) ${
            x_text_rotate
              ? `rotate(${x_text_rotate} 0 ${g.select('text').attr('y')})`
              : ''
          }`
        );
    });

  // 离散 创建Y轴
  svg
    .append('g')
    .attr('class', 'svg-y-axis')
    .attr(
      'transform',
      `translate(${left + yAxisAllWidth}, ${top + titleTotalH})`
    )
    .call(yAxis2)
    .call((g) => {
      g.selectAll('text')
        .attr('fill', y_text_color)
        .attr('font-size', y_text_size)
        .attr('font-family', y_text_font)
        .style('font-style', y_text_style)
        .attr('transform', `rotate(${y_text_rotate})`);
    });

  if (checkedArr[0].checked) {
    // 网格线Y轴
    d3.selectAll('.svg-x-axis .tick')
      .append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', 0)
      .attr('y2', -chartHeight)
      .attr('stroke-width', 1)
      .attr('stroke', 'rgba(0, 0, 0, 0.2)')
      .style('stroke-dasharray', strokeDasharray);

    d3.selectAll('.svg-y-axis .tick')
      .append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', chartWidth)
      .attr('y2', 0)
      .attr('stroke-width', 1)
      .attr('stroke', 'rgba(0, 0, 0, 0.2)')
      .style('stroke-dasharray', strokeDasharray);
  }

  // 主标题
  svg
    .append('g')
    .attr('class', 'svg-main-title')
    .append('text')
    .text(main_title)
    .attr('fill', main_title_color)
    .attr('font-family', main_title_font)
    .attr('font-size', main_title_size)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'ideographic')
    .attr(
      'transform',
      `translate(${left + yAxisAllWidth + chartWidth / 2}, ${
        main_title ? top + titleH : 0
      })`
    );

  // X轴标题
  svg
    .append('g')
    .attr('class', 'svg-x-title')
    .append('text')
    .text(x_title)
    .attr('fill', x_title_color)
    .attr('font-family', x_title_font)
    .attr('font-size', x_title_size)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'hanging')
    .attr(
      'transform',
      `translate(${left + yAxisAllWidth + chartWidth / 2}, ${
        height - bottom - xTitleH
      })`
    );

  // Y轴标题
  svg
    .append('g')
    .attr('class', 'svg-y-title')
    .append('text')
    .text(y_title)
    .attr('fill', y_title_color)
    .attr('font-family', y_title_font)
    .attr('font-size', y_title_size)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'hanging')
    .attr(
      'transform',
      `translate(${left}, ${top + titleH + chartHeight / 2}) rotate(-90)`
    );

  // 分组图例
  const legendEl = svg
    .append('g')
    .attr('class', 'svg-legend')
    .attr(
      'transform',
      `translate(${width - right - legendTotalw + 25}, ${top + titleTotalH})`
    );

  // 图例标题
  legendEl
    .append('g')
    .attr('class', 'svg-legend-title')
    .append('text')
    .text(legend_title)
    .attr('fill', legend_title_color)
    .attr('font-family', legend_title_font)
    .attr('font-size', legend_title_size + 'px')
    .attr('dominant-baseline', 'text-after-edge');

  // 图例icon
  legendEl
    .append('g')
    .selectAll('.legend-circle-detail')
    .data(legendList)
    .enter()
    .append('circle')
    // .attr("cx", 10)
    .attr('cx', (d, i) => {
      let tmpI = Math.floor(i / c);
      return (
        10 + (iconR + labelR + cSpace + labelMaxW + lableSpace + iconR) * tmpI
      );
    })
    .attr('cy', (d, i) => {
      let tmpI = i % c;

      return legendTitleSpace + lMaxH / 2 + (lMaxH + lableSpace) * tmpI;
    })
    .attr('r', 4)
    .attr('fill', (d, i) => colors[i % colors.length]);

  // 分组图例标签
  legendEl
    .append('g')
    .selectAll('.legend-text')
    .data(legendList)
    .enter()
    .append('text')
    .attr('class', 'legend-text')
    .text((d) => d.label)
    .attr('dominant-baseline', 'central')
    .attr('fill', legend_text_color)
    .attr('font-size', legend_text_size)
    .attr('font-family', legend_text_font)
    .style('font-style', legend_text_style)
    .attr('x', (d, i) => {
      let tmpI = Math.floor(i / c);
      return (
        10 +
        (iconR + labelR + cSpace + labelMaxW + lableSpace + iconR) * tmpI +
        iconR +
        lableSpace
      );
    })
    .attr('y', (d, i) => {
      let tmpI = i % c;
      return legendTitleSpace + lMaxH / 2 + (lMaxH + lableSpace) * tmpI;
    });

  // 大小图例
  const legendEl2 = svg
    .append('g')
    .attr('class', 'svg-legend2')
    .attr(
      'transform',
      `translate(${width - right - legendTotalw}, ${top + titleTotalH})`
    );

  // 大小图例标题
  legendEl
    .append('g')
    .attr('class', 'svg-legend-title2')
    .append('text')
    .text(legend_title2)
    .attr('fill', legend_title_color2)
    .attr('font-family', legend_title_font2)
    .attr('font-size', legend_title_size2 + 'px')
    .attr('dominant-baseline', 'text-after-edge')
    .attr('transform', `translate(0,${legendTotalNum + 20})`);

  // 大小图例icon
  legendEl2
    .append('g')
    .selectAll('.legend-circle-detail')
    .data(sizeLegend)
    .enter()
    .append('circle')
    .attr('cx', 35)
    .attr('cy', (d, i) => {
      let r = getScatterR(d, minValue, maxValue, minRadius, maxRadius);
      // let r =
      //   ((d.label - maxRadius) / (maxValue - minValue)) *
      //     (maxRadius - minRadius) +
      //   minRadius;
      return (
        legendTitleSpace +
        (legendLabelH + r / 2 + legendBottomSpace) * (i % legendStep) +
        legendTotalNum +
        25
      );
    })
    .attr('r', (d, i) => {
      let r = getScatterR(d, minValue, maxValue, minRadius, maxRadius);
      return r;
      // return (
      //   ((d.label - maxRadius) / (maxValue - minValue)) *
      //     (maxRadius - minRadius) +
      //   minRadius
      // );
    })
    .attr('fill', (d, i) => colors[i % colors.length])
    .attr('fill-opacity', 0)
    .attr('stroke', 'black');

  // 大小图例标签
  legendEl
    .append('g')
    .selectAll('.legend-text')
    .data(sizeLegend)
    .enter()
    .append('text')
    .attr('class', 'legend-text')
    .text((d) => Math.floor(d.label))
    .attr('dominant-baseline', 'central')
    .attr('fill', legend_text_color2)
    .attr('font-size', legend_text_size2)
    .attr('font-family', legend_text_font2)
    .attr('x', 32)
    .attr('y', (d, i) => {
      // let r =
      //   ((d.label - maxRadius) / (maxValue - minValue)) *
      //     (maxRadius - minRadius) +
      //   minRadius;
      let r = getScatterR(d, minValue, maxValue, minRadius, maxRadius);
      return (
        legendTitleSpace +
        (legendLabelH + r / 2 + legendBottomSpace) * (i % legendStep) +
        legendTotalNum +
        25
      );
    });

  // 获取两例整体宽高
  let legendSumheight = d3.select('.svg-legend').node().getBoundingClientRect();

  // 画点
  let group = svg
    .append('g')
    .attr('class', 'circle-container')
    .selectAll('.circle-group')
    .data(data)
    .enter()
    .append('g')
    .attr('class', (d, i) => `circle-group circle-group${i}`)
    .attr('fill', (d, i) => colors[i % colors.length])
    .attr('fill-opacity', 1);

  let circleY = main_title ? titleTotalH : 0;

  // 分组;
  group
    .selectAll('circle')
    .data((d) => d.data)
    .enter()
    .append('circle')
    .attr('r', (d, i) => {
      let dif = d.size - minRadius;
      let numerator = dif > 0 ? dif : 0;
      return (
        (numerator / (maxValue + minValue)) * (maxRadius - minRadius) +
        minRadius
      );
      // return (
      //   ((d.size - maxRadius) / (maxValue - minValue)) *
      //     (maxRadius - minRadius) +
      //   minRadius
      // );
    })
    .attr('cursor', 'pointer')
    .attr('cx', (d) => {
      const x = tmpX(d.x) + xClassWidth / 2;
      return x + left + yAxisAllWidth;
    })
    .attr('cy', (d) => {
      const y = tmpY(d.y) + yClassWidth / 2;
      return y + top + circleY;
    })
    .attr('stroke', 'black')
    .attr('visibility', (d) => {
      return d.size === 0 ? 'hidden' : 'visible';
    })
    .on('mouseover', (e) => {
      d3.select('body')
        .append('div')
        .attr('class', 'scatter-tooltip')
        .html(
          `
              <div>
                size: ${e.size}
              </div>
              <div>
                X轴：${e.x}
              </div>
              <div>
                Y轴：${e.y}
              </div>
              `
        )
        .style('position', 'fixed')
        .style('left', `${d3.event.x + 15}px`)
        .style('top', `${d3.event.y - 27}px`)
        .style('padding', '8px 5px')
        .style('border-radius', '4px')
        .style('font-size', '12px')
        .style('color', '#555')
        .style('background', 'rgba(255, 255,  255, .8)')
        .style('border', `1px solid rgba(0, 0,  0, .5)`);
    })
    .on('mouseout', () => {
      d3.select('.scatter-tooltip').remove();
    });
};

export default BubbleScatter;
