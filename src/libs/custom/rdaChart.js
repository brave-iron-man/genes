import * as d3 from 'd3';

const rdaChart = (options = {}) => {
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

  // 获取线性坐标轴宽高
  function getSvgLinearAxisStyle({
    fontSize = 20,
    orient = 'bottom',
    fontFamily = 'Arial',
    fontWeight = 'normal',
    rotate = 0,
    domain = [0, 9],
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

    let scale = d3.scaleLinear().domain(domain).range(range);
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

  const symbolZoomTimes = 10;
  const symbolZoomTimesHover = 15;
  const strokeDasharray = '5 5';
  // 散点类型
  const symbolTypes = {
    circle: d3.symbolCircle,
    cross: d3.symbolCross,
    diamond: d3.symbolDiamond,
    square: d3.symbolSquare,
    star: d3.symbolStar,
    triangle: d3.symbolTriangle,
    wye: d3.symbolWye,
  };

  // 线条样式
  const lineShapes = {
    point: '2 2',
    straigh_line: '0',
    dash_dot: '10 10 2 2',
    long_dash: '20 10 2 2',
    short_straight_line: '10 10',
  };
  // 选择器类名
  const classList = [
    '.svg-groups-polygon-group',
    '.svg-groups-ellipse-group',
    '.svg-groups-line-group',
    '.svg-groups-scatter-group',
    '.svg-groups-label-group',
  ];

  // 图例鼠标移入移出事件
  function legendMouse(type, index, data = []) {
    data.forEach((item, i) => {
      let opacity = type === 'mouseout' ? 1 : index == i ? 1 : 0.3;
      let fontWeight =
        type === 'mouseout' ? 'normal' : index == i ? 'bold' : 'normal';
      d3.select(`.svg-legend-label-item${i}`).attr('font-weight', fontWeight);
      classList.forEach((subItem) => {
        d3.selectAll(subItem + i).attr('opacity', opacity);
      });
    });
  }

  // 图例图表点击事件
  function legendClick(index, color = '', inactive = false) {
    d3.select(`.svg-legend-label-item${index}`)
      .attr('fill', inactive ? '#ccc' : '#000')
      .attr('inactive', inactive);
    d3.select(`.svg-legend-path-item${index}`)
      .attr('fill', inactive ? '#ccc' : color)
      .attr('inactive', inactive);
    classList.forEach((item) => {
      d3.selectAll(item + index).attr(
        'visibility',
        inactive ? 'hidden' : 'visible'
      );
    });
  }

  // 拖拽事件
  function dragChange(data, xFn, yFn, type) {
    let mouseX = 0;
    let mouseY = 0;

    return d3
      .drag()
      .on('start', function (d, i) {
        mouseX = d3.event.x;
        mouseY = d3.event.y;
      })
      .on('drag', function (d, i) {
        let dx = d3.event.x - mouseX;
        let dy = d3.event.y - mouseY;
        let prevX = Number(d3.select(this).attr('x'));
        let prevY = Number(d3.select(this).attr('y'));
        let x = prevX + dx;
        let y = prevY + dy;
        mouseX = d3.event.x;
        mouseY = d3.event.y;

        d3.select(this).attr('x', x).attr('y', y);
        let label = d3.select(this).text();
        if (type === 'scatter') {
          for (let index = 0; index < data.length; index++) {
            let j = data[index].data.scatter.findIndex(
              (item) => item.label === label
            );
            if (j !== -1) {
              data[index].data.scatter[j].dragX = xFn(x);
              data[index].data.scatter[j].dragY = yFn(y);
              return;
            }
          }
        } else {
          let index = data.findIndex((item) => item.label === label);
          data[index].dragX = xFn(x);
          data[index].dragY = yFn(y);
        }
      });

    // d3.js-7.8.4
    // return d3
    //   .drag()
    //   .on("start", function (d, i, e) {
    //     console.log(d, i, e);
    //     mouseX = e.sourceEvent.x;
    //     mouseY = e.sourceEvent.y;
    //   })
    //   .on("drag", function (e, d, i) {
    //     let dx = e.sourceEvent.x - mouseX;
    //     let dy = e.sourceEvent.y - mouseY;
    //     let x = Number(d3.select(this).attr("x"));
    //     let y = Number(d3.select(this).attr("y"));
    //     mouseX = e.sourceEvent.x;
    //     mouseY = e.sourceEvent.y;
    //     d3.select(this)
    //       .attr("x", x + dx)
    //       .attr("y", y + dy);
    //   })
  }

  const {
    container = '#pca-container',

    top = 40,
    left = 40,
    right = 30,
    bottom = 30,
    data = {},

    colors = ['blue', 'green', 'red'],
    plot_type = 'scatter', // 散点：scatter，按组连线：polygon，置信椭圆：ellipse
    dot_size = 10,
    opacity = 0.4,
    line_type = 'straigh_line',
    grid_enabled = false,
    border_enabled = true,
    radial_line_enabled = false,
    auxiliary_line_enabled = true,
    groupcheckedSet = [],
    groupCountSet = {},
    groupSymbolSet = {},

    scatter_label_color = '#000',
    scatter_label_font = 'Arial',
    scatter_label_size = 14,

    species_count = 0,
    species_text_font = 'Arial',
    species_text_size = 12,
    species_text_color = '#f00',
    factor_text_font = 'Arial',
    factor_text_size = 12,
    factor_text_color = '#6969f1',
    factors = [],

    main_title = '',
    main_title_color = '#000',
    main_title_font = 'Arial',
    main_title_size = 14,

    pvalue_title = 'Permutation Test P-value: ',
    pvalue_title_color = '#000',
    pvalue_title_font = 'Arial',
    pvalue_title_size = 14,
    pvalue_title_enabled = true,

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

    legend_title = '',
    legend_title_color = '#000',
    legend_title_size = 14,
    legend_title_font = 'Arial',
    legend_text_color = '#000',
    legend_text_font = 'Arial',
    legend_text_size = 12,
    legend_symbol_size = 7,
  } = options;

  const box = document.querySelector(container);
  if (!box || !data.groups || !data.groups.length) return;

  const width = box.offsetWidth;
  const height = box.offsetHeight;

  // x、y作用域
  const xTmpDomain = data.domain.x.value;
  const yTmpDomain = data.domain.y.value;
  const xTmpMin = xTmpDomain[0];
  const xTmpMax = xTmpDomain[1];
  const xStep = Math.abs(xTmpMax * 0.2);
  const xMin = xTmpMin - xStep >= 0 ? -xStep : xTmpMin - xStep;
  const xMax = xTmpMax + xStep > 0 ? xTmpMax + xStep : xStep;

  const yTmpMin = yTmpDomain[0];
  const yTmpMax = yTmpDomain[1];
  const yStep = Math.abs(yTmpMax * 0.2);
  const yMin = yTmpMin - yStep >= 0 ? -yStep : yTmpMin - yStep;
  const yMax = yTmpMax + yStep > 0 ? yTmpMax + yStep : yStep;

  const xDomain = [xMin, xMax];
  const yDomain = [yMin, yMax];

  // 主标题高度
  const titleSpace = 10;
  const titleH = getSvgTextStyle({
    text: main_title,
    fontSize: main_title_size,
    fontFamily: main_title_font,
  }).height;
  const titleTotalH = main_title ? titleH + titleSpace : 0;

  // pvalue值
  const pvalueTitleSpace = 10;
  const pvalueTitleH = getSvgTextStyle({
    text: pvalue_title,
    fontSize: pvalue_title_size,
    fontFamily: pvalue_title_font,
  }).height;
  const pvalueTitleTotalH = pvalue_title_enabled
    ? pvalueTitleH + pvalueTitleSpace
    : 0;

  // X轴及标题高度
  const xTitleSpace = 10;
  const xTitleH = getSvgTextStyle({
    text: x_title + `[${data.var.x}%]`,
    fontSize: x_title_size,
    fontFamily: x_title_font,
  }).height;

  const xTitleTotalH = xTitleH + xTitleSpace;
  const xAxisH = getSvgLinearAxisStyle({
    fontSize: x_text_size,
    fontFamily: x_text_font,
    rotate: x_text_rotate,
    domain: xDomain,
  }).height;

  // Y轴及标题高度
  const yTitleSpace = 10;
  const yTitleW = getSvgTextStyle({
    text: y_title + `[${data.var.y}%]`,
    fontSize: y_title_size,
    fontFamily: y_title_font,
  }).height;

  const yTitleTotalW = yTitleW + yTitleSpace;
  const yAxisW = getSvgLinearAxisStyle({
    fontSize: y_text_size,
    fontFamily: y_text_font,
    domain: yDomain,
    orient: 'left',
  }).width;

  // 图例标题
  const legendTitleSpace = 10;
  const legendTitleStyle = getSvgTextStyle({
    text: legend_title,
    fontSize: legend_title_size,
    fontFamily: legend_title_font,
  });
  const legendTitleW = legendTitleStyle.width;
  const legendTitleH = legendTitleStyle.height;

  // 图例宽、高、间距等
  const legendList = [];
  data.groups.map((item) => {
    if (groupcheckedSet.indexOf(item.group) !== -1) {
      legendList.push({
        label: item.group,
        ...getSvgTextStyle({
          text: item.group,
          fontSize: legend_text_size,
          fontFamily: legend_text_font,
        }),
      });
    }
  });

  const legendLeftSpace = 15;
  const legendLabelSpace = 5;
  const legendBottomSpace = 2;
  const legendRightSpace = 10;
  const legendLabelH = legendList.length
    ? legendList[0].height > legend_symbol_size * 2
      ? legendList[0].height
      : legend_symbol_size * 2
    : 0;
  const legendLabelW = d3.max(legendList, (d) => d.width) || 0;
  const legendEachH = legendLabelH + legendBottomSpace;
  const legendEachW =
    legendLabelW + legend_symbol_size * 2 + legendLabelSpace + legendRightSpace;

  const chartHeight =
    height -
    top -
    bottom -
    titleTotalH -
    xTitleTotalH -
    xAxisH -
    pvalueTitleTotalH;
  const legendStep = Math.floor((chartHeight - legendTitleH) / legendEachH);
  const legendColumn = Math.ceil(legendList.length / legendStep);

  const legendTotalw = legendList.length
    ? legendTitleW > legendColumn * legendEachW
      ? legendTitleW
      : legendColumn * legendEachW
    : 0;

  const chartWidth =
    width -
    left -
    right -
    yTitleTotalW -
    yAxisW -
    legendLeftSpace -
    legendTotalw;

  const originX = left + yTitleTotalW + yAxisW;
  const originY = top + titleTotalH + pvalueTitleTotalH;

  // 显示所有分组
  const someGroupChecked = !!groupcheckedSet.length;

  // x轴值映射
  const xScale = d3.scaleLinear().domain(xDomain).range([0, chartWidth]);
  // y轴值映射
  const yScale = d3.scaleLinear().domain(yDomain).range([chartHeight, 0]);
  // x轴反向映射
  const xReverseScale = d3.scaleLinear().domain([0, chartWidth]).range(xDomain);
  // x轴反向映射
  const yReverseScale = d3
    .scaleLinear()
    .domain([chartHeight, 0])
    .range(yDomain);

  // X轴
  const xAxis = d3
    .axisBottom(xScale)
    .tickSizeOuter(border_enabled ? -chartHeight : 0);
  // Y轴
  const yAxis = d3
    .axisLeft(yScale)
    .tickSizeOuter(border_enabled ? -chartWidth : 0);

  // 每次渲染前先移除svg
  !d3.select(container).select('svg').empty() &&
    d3.select(container).select('svg').remove();

  // 创建svg
  const svg = d3
    .select(container)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('id', 'rda-svg-container');

  // 创建X轴
  svg
    .append('g')
    .attr('class', 'svg-x-axis')
    .attr(
      'transform',
      `translate(${originX}, ${height - bottom - xTitleTotalH - xAxisH})`
    )
    .call(xAxis)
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

  // 创建Y轴
  svg
    .append('g')
    .attr('class', 'svg-y-axis')
    .attr('transform', `translate(${originX}, ${originY})`)
    .call(yAxis)
    .call((g) => {
      g.selectAll('text')
        .attr('fill', y_text_color)
        .attr('font-size', y_text_size)
        .attr('font-family', y_text_font);
    });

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
      `translate(${originX + chartWidth / 2}, ${main_title ? top + titleH : 0})`
    );

  // pvalue标题
  svg
    .append('g')
    .attr('class', 'svg-pvalue-title')
    .attr('visibility', pvalue_title_enabled ? 'visible' : 'hidden')
    .append('text')
    .text(pvalue_title + data.pvalue)
    .attr('fill', pvalue_title_color)
    .attr('font-family', pvalue_title_font)
    .attr('font-size', pvalue_title_size)
    .attr('dominant-baseline', 'ideographic')
    .attr(
      'transform',
      `translate(${originX}, ${top + titleTotalH + pvalueTitleH})`
    );

  // X轴标题
  svg
    .append('g')
    .attr('class', 'svg-x-title')
    .append('text')
    .text(x_title + ` [${data.var.x}%]`)
    .attr('fill', x_title_color)
    .attr('font-family', x_title_font)
    .attr('font-size', x_title_size)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'hanging')
    .attr(
      'transform',
      `translate(${originX + chartWidth / 2}, ${height - bottom - xTitleH})`
    );

  // Y轴标题
  svg
    .append('g')
    .attr('class', 'svg-y-title')
    .append('text')
    .text(y_title + ` [${data.var.y}%]`)
    .attr('fill', y_title_color)
    .attr('font-family', y_title_font)
    .attr('font-size', y_title_size)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'hanging')
    .attr(
      'transform',
      `translate(${left}, ${top + titleH + chartHeight / 2}) rotate(-90)`
    );

  if (someGroupChecked) {
    // 图例
    const legendEl = svg
      .append('g')
      .attr('cursor', 'pointer')
      .attr('class', 'svg-legend')
      .attr(
        'transform',
        `translate(${width - right - legendTotalw}, ${originY + legendTitleH})`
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
      .attr('class', 'svg-legend-path')
      .selectAll('path')
      .data(legendList)
      .enter()
      .append('path')
      .attr('index', (d, i) => i)
      .attr('visibility', (d, i) =>
        groupcheckedSet.indexOf(d.label) !== -1 ? 'visible' : 'hidden'
      )
      .attr('class', (d, i) => `svg-legend-path-item svg-legend-path-item${i}`)
      .attr('fill', (d, i) => colors[i % colors.length])
      .attr('d', (d, i) => {
        let group = data.groups[i].group;
        let type = groupSymbolSet[group];
        let symbol = d3
          .symbol()
          .type(symbolTypes[type])
          .size(legend_symbol_size * symbolZoomTimes);
        return symbol();
      })
      .attr('transform', (d, i) => {
        let times = Math.floor(i / legendStep);
        return `translate(${legend_symbol_size + legendEachW * times}, ${
          legendTitleSpace +
          (legendLabelH + legendBottomSpace) * (i % legendStep)
        })`;
      })
      .on('mouseover', function (d, i) {
        let index = d3.select(this).attr('index');
        legendMouse('mouseover', index, data.groups);
      })
      .on('mouseout', function (d, i) {
        let index = d3.select(this).attr('index');
        legendMouse('mouseout', index, data.groups);
      })
      .on('click', function (d, i) {
        let index = d3.select(this).attr('index');
        let inactive =
          d3.select(this).attr('inactive') === 'true' ? false : true;
        legendClick(index, colors[index], inactive);
      });

    // 图例标签
    legendEl
      .append('g')
      .attr('class', 'svg-legend-label')
      .selectAll('text')
      .data(legendList)
      .enter()
      .append('text')
      .text((d) => d.label)
      .attr('index', (d, i) => i)
      .attr('fill', legend_text_color)
      .attr('font-size', legend_text_size)
      .attr('font-family', legend_text_font)
      .attr('dominant-baseline', 'central')
      .attr('visibility', (d, i) =>
        groupcheckedSet.indexOf(d.label) !== -1 ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) => `svg-legend-label-item svg-legend-label-item${i}`
      )
      .attr('transform', (d, i) => {
        let times = Math.floor(i / legendStep);
        return `translate(${
          legend_symbol_size * 2 + legendLabelSpace + legendEachW * times
        }, ${
          legendTitleSpace +
          (legendLabelH + legendBottomSpace) * (i % legendStep)
        })`;
      })
      .on('mouseover', function (d, i) {
        let index = d3.select(this).attr('index');
        legendMouse('mouseover', index, data.groups);
      })
      .on('mouseout', function (d, i) {
        let index = d3.select(this).attr('index');
        legendMouse('mouseout', index, data.groups);
      })
      .on('click', function (d, i) {
        let index = d3.select(this).attr('index');
        let inactive =
          d3.select(this).attr('inactive') === 'true' ? false : true;
        legendClick(index, colors[index], inactive);
      });
  }

  if (grid_enabled) {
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

  // 原点辅助线
  if (auxiliary_line_enabled) {
    const offsetValue = 0.5;
    const auxiliaryEl = svg
      .append('g')
      .attr('class', 'svg-zero-line')
      .attr('stroke-dasharray', strokeDasharray)
      .attr('stroke-width', 1.6)
      .attr('transform', `translate(${originX}, ${originY})`);

    auxiliaryEl
      .append('line')
      .attr('class', 'svg-zero-line-x')
      .attr('x1', xScale(0) + offsetValue)
      .attr('y1', chartHeight)
      .attr('x2', xScale(0) + offsetValue)
      .attr('y2', 0)
      .attr('stroke', 'rgba(0, 0, 0, .8)');

    auxiliaryEl
      .append('line')
      .attr('class', 'svg-zero-line-y')
      .attr('x1', 0)
      .attr('y1', yScale(0) + offsetValue)
      .attr('x2', chartWidth)
      .attr('y2', yScale(0) + offsetValue)
      .attr('stroke', 'rgba(0, 0, 0, .8)');
  }

  // 绘图区
  const groups = svg
    .append('g')
    .attr('class', 'svg-groups')
    .attr('transform', `translate(${originX}, ${originY})`);

  // 多边形（按组连线）
  if (plot_type === 'polygon' && someGroupChecked) {
    groups
      .append('g')
      .attr('class', 'svg-groups-polygon')
      .selectAll('.svg-groups-polygon-group')
      .data(data.groups)
      .enter()
      .append('g')
      .attr('fill-opacity', opacity)
      .attr('fill', (d, i) => colors[i % colors.length])
      .attr('visibility', (d, i) =>
        groupcheckedSet.indexOf(d.group) !== -1 ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) => `svg-groups-polygon-group svg-groups-polygon-group${i}`
      )
      .append('polygon')
      .attr('stroke-width', 1)
      .attr('stroke', (d, i) => colors[i % colors.length])
      .attr('stroke-dasharray', lineShapes[line_type])
      .attr('points', (d, i) => {
        let points = '';
        d.polygon.forEach((item) => {
          points += `${xScale(item.x)}, ${yScale(item.y)} `;
        });
        return points;
      });
  }

  // 椭圆
  if (plot_type === 'ellipse' && someGroupChecked) {
    groups
      .append('g')
      .attr('class', 'svg-groups-ellipse')
      .selectAll('.svg-groups-ellipse-group')
      .data(data.groups)
      .enter()
      .append('g')
      .attr('fill-opacity', opacity)
      .attr('fill', (d, i) => colors[i % colors.length])
      .attr('visibility', (d, i) =>
        groupcheckedSet.indexOf(d.group) !== -1 ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) => `svg-groups-ellipse-group svg-groups-ellipse-group${i}`
      )
      .append('polygon')
      .attr('stroke-width', 1)
      .attr('stroke', (d, i) => colors[i % colors.length])
      .attr('stroke-dasharray', lineShapes[line_type])
      .attr('points', (d, i) => {
        let points = '';
        d.ellipse.forEach((item) => {
          points += `${xScale(item.x)}, ${yScale(item.y)} `;
        });
        return points;
      });
  }

  // 中心点连线
  if (radial_line_enabled && someGroupChecked) {
    groups
      .append('g')
      .attr('class', 'svg-groups-line')
      .selectAll('.svg-groups-line-group')
      .data(data.groups)
      .enter()
      .append('g')
      .attr('index', (d, i) => i)
      .attr('stroke-opacity', 0.3)
      .attr('stroke', (d, i) => colors[i % colors.length])
      .attr('visibility', (d, i) =>
        groupcheckedSet.indexOf(d.group) !== -1 ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) => `svg-groups-line-group svg-groups-line-group${i}`
      )
      .selectAll('line')
      .data((d, i) => d.data.scatter)
      .enter()
      .append('line')
      .attr('x1', (d, i, elList) => {
        let index = d3.select(elList[i].parentElement).attr('index');
        let centroids = data.groups[index].centroids;
        return xScale(centroids.x);
      })
      .attr('y1', (d, i, elList) => {
        let index = d3.select(elList[i].parentElement).attr('index');
        let centroids = data.groups[index].centroids;
        return yScale(centroids.y);
      })
      .attr('x2', (d) => xScale(d.x))
      .attr('y2', (d) => yScale(d.y));
  }

  if (someGroupChecked) {
    // 散点
    groups
      .append('g')
      .attr('class', 'svg-groups-scatter')
      .selectAll('.svg-groups-scatter-group')
      .data(data.groups)
      .enter()
      .append('g')
      .attr('index', (d, i) => i)
      .attr('fill', (d, i) => colors[i % colors.length])
      .attr('visibility', (d, i) =>
        groupcheckedSet.indexOf(d.group) !== -1 ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) =>
          `svg-groups-common svg-groups-scatter-group svg-groups-scatter-group${i}`
      )
      .selectAll('path')
      .data((d) => d.data.scatter)
      .enter()
      .append('path')
      .attr('d', (d, i, elList) => {
        let index = d3.select(elList[i].parentElement).attr('index');
        let group = data.groups[index].group;
        let type = groupSymbolSet[group];
        let symbol = d3
          .symbol()
          .type(symbolTypes[type])
          .size(dot_size * symbolZoomTimes);
        return symbol();
      })
      .attr('transform', (d, i) => `translate(${xScale(d.x)}, ${yScale(d.y)})`)
      .on('mouseover', function (d, i) {
        let index = d3.select(this.parentElement).attr('index');
        let group = data.groups[index].group;
        let type = groupSymbolSet[group];
        let symbol = d3
          .symbol()
          .type(symbolTypes[type])
          .size(dot_size * symbolZoomTimesHover);
        d3.select(this).attr('d', symbol());
        d3.select('body')
          .append('div')
          .attr('class', 'scatter-tooltip')
          .html(
            `<div>
              group: ${data.groups[index].group}
              </div>
              <div>
                sample: ${d.label}
              </div>
              <div>
                X轴：${d.x}
              </div>
              <div>
                Y轴：${d.y}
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
          .style(
            'border',
            `1px solid ${d3.select(this.parentElement).attr('fill')}`
          );
      })
      .on('mouseout', function (d, i, elList) {
        let index = d3.select(this.parentElement).attr('index');
        let group = data.groups[index].group;
        let type = groupSymbolSet[group];
        let symbol = d3
          .symbol()
          .type(symbolTypes[type])
          .size(dot_size * symbolZoomTimes);
        d3.select('.scatter-tooltip').remove();
        d3.select(this).attr('d', symbol());
      });

    // 散点标签
    groups
      .append('g')
      .attr('class', 'svg-groups-label')
      .selectAll('.svg-groups-label-group')
      .data(data.groups)
      .enter()
      .append('g')
      .attr('index', (d, i) => i)
      .attr('visibility', (d, i) =>
        groupcheckedSet.indexOf(d.group) !== -1 ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) => `svg-groups-label-group svg-groups-label-group${i}`
      )
      .selectAll('text')
      .data((d) => d.data.scatter)
      .enter()
      .append('text')
      .text((d) => d.label)
      .attr('text-anchor', 'middle')
      .attr('fill', scatter_label_color)
      .attr('font-size', scatter_label_size)
      .attr('font-family', scatter_label_font)
      .attr('x', (d) => {
        let x = d.dragX === undefined ? d.x : d.dragX;
        return xScale(x);
      })
      .attr('y', (d) => {
        let y = d.dragY === undefined ? d.y : d.dragY;
        let offsetY = d.dragY === undefined ? dot_size : 0;
        return yScale(y) - offsetY;
      })
      .attr('visibility', function (d, i) {
        let index = d3.select(this.parentElement).attr('index');
        let group = data.groups[index].group;
        return i + 1 > groupCountSet[group] ? 'hidden' : 'visible';
      })
      .on('mouseover', function (d, i) {
        d3.select(this).attr('cursor', 'move');
      })
      .on('mouseout', function (d, i) {
        d3.select(this).attr('cursor', 'default');
      })
      .call(dragChange(data.groups, xReverseScale, yReverseScale, 'scatter'));
  }

  const speciesData = data.species.slice(0, species_count);
  // 物种
  let species = svg
    .append('g')
    .attr('class', 'svg-species')
    .attr('transform', `translate(${originX}, ${originY})`);

  // 创建箭头
  species
    .append('defs')
    .append('marker')
    .attr('id', 'speciesRow')
    .attr('markerWidth', 4)
    .attr('markerHeight', 4)
    .attr('refX', 3.5)
    .attr('refY', 2)
    .attr('fill', 'none')
    .attr('orient', 'auto')
    .append('polyline')
    .attr('points', '0,0 4,2 0,4')
    // .attr('stroke-wdith', 1.5)
    // .attr('stroke-opacity', 0.8)
    .attr('stroke', species_text_color);

  // 连线
  species
    .append('g')
    .attr('class', 'svg-species-line')
    .selectAll('line')
    .data(speciesData)
    .enter()
    .append('line')
    .attr('x1', xScale(0))
    .attr('y1', yScale(0))
    .attr('x2', (d) => xScale(d.x))
    .attr('y2', (d) => yScale(d.y))
    .attr('stroke-width', 2)
    .attr('stroke', species_text_color)
    .attr('marker-end', 'url(#speciesRow)');

  // 物种标签
  species
    .append('g')
    .attr('class', 'svg-species-label')
    .selectAll('text')
    .data(speciesData)
    .enter()
    .append('text')
    .text((d) => d.label)
    .attr('x', (d) => {
      let x = d.dragX === undefined ? d.x : d.dragX;
      return xScale(x);
    })
    .attr('y', (d) => {
      let y = d.dragY === undefined ? d.y : d.dragY;
      let offsetY = d.dragY === undefined ? (d.y >= 0 ? -2 : 5) : 0;
      return yScale(y) + offsetY;
    })
    .attr('text-anchor', 'middle')
    .attr('fill', species_text_color)
    .attr('font-family', species_text_font)
    .attr('font-size', species_text_size + 'px')
    .attr('dominant-baseline', (d) =>
      d.y >= 0 ? 'ideographic' : 'text-before-edge'
    )
    .on('mouseover', function (d, i) {
      d3.select(this).attr('cursor', 'move');
    })
    .on('mouseout', function (d, i) {
      d3.select(this).attr('cursor', 'default');
    })
    .call(dragChange(data.species, xReverseScale, yReverseScale, 'species'));

  const factorData = data.factors.filter(
    (item) => factors.indexOf(item.label) !== -1
  );

  // 因子
  let factor = svg
    .append('g')
    .attr('class', 'svg-factor')
    .attr('transform', `translate(${originX}, ${originY})`);

  // 创建箭头
  factor
    .append('defs')
    .append('marker')
    .attr('id', 'factorRow')
    .attr('markerWidth', 4)
    .attr('markerHeight', 4)
    .attr('refX', 3.5)
    .attr('refY', 2)
    .attr('fill', 'none')
    .attr('orient', 'auto')
    .append('polyline')
    .attr('points', '0,0 4,2 0,4')
    // .attr('stroke-width', 2)
    // .attr('stroke-opacity', 0.8)
    .attr('stroke', factor_text_color);

  // 连线
  factor
    .append('g')
    .attr('class', 'svg-factor-line')
    .selectAll('line')
    .data(factorData)
    .enter()
    .append('line')
    .attr('x1', xScale(0))
    .attr('y1', yScale(0))
    .attr('x2', (d) => xScale(d.x))
    .attr('y2', (d) => yScale(d.y))
    .attr('stroke', factor_text_color)
    .attr('stroke-width', 2)
    .attr('marker-end', 'url(#factorRow)');

  // 因子标签
  factor
    .append('g')
    .attr('class', 'svg-factor-label')
    .selectAll('text')
    .data(factorData)
    .enter()
    .append('text')
    .text((d) => d.label)
    .attr('x', (d) => {
      let x = d.dragX === undefined ? d.x : d.dragX;
      return xScale(x);
    })
    .attr('y', (d) => {
      let y = d.dragY === undefined ? d.y : d.dragY;
      let offsetY = d.dragY === undefined ? (d.y >= 0 ? -2 : 5) : 0;
      return yScale(y) + offsetY;
    })
    .attr('text-anchor', 'middle')
    .attr('fill', factor_text_color)
    .attr('font-family', factor_text_font)
    .attr('font-size', factor_text_size + 'px')
    .attr('dominant-baseline', (d) =>
      d.y >= 0 ? 'ideographic' : 'text-before-edge'
    )
    .on('mouseover', function (d, i) {
      d3.select(this).attr('cursor', 'move');
    })
    .on('mouseout', function (d, i) {
      d3.select(this).attr('cursor', 'default');
    })
    .call(dragChange(data.factors, xReverseScale, yReverseScale, 'factors'));
};
export default rdaChart;
