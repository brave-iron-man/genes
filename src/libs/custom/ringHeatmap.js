import * as d3 from 'd3';

const ringHeatmap = (options = {}) => {
  if (!options.data.matrix || !options.data.matrix.length) return;
  const {
    selector = '#heatmap-container',
    data = {},

    heatmap_color = ['red', 'white', 'blue'],
    heatmap_border = '#fff',
    heatmap_radius = 150,
    heatmap_gap = 45,
    heatmap_direction = true,
    tree_enabled = true,
    tree_color = '#000',

    main_title = '',
    main_title_font = 'Arial',
    main_title_size = 14,
    main_title_color = '#000000',

    row_text_enabled = true,
    row_text_font = 'Arial',
    row_text_size = 12,
    row_text_color = '#000000',

    column_text_enabled = true,
    column_text_font = 'Arial',
    column_text_size = 12,
    column_text_color = '#000000',

    legend_enabled = true,
    legend_title = '',
    legend_title_font = 'Arial',
    legend_title_size = 14,
    legend_title_color = '#000000',
    legend_text_size = 12,
    legend_text_font = 'Arial',
    legend_text_color = '#000000',
  } = options;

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

    const textStyle = d3
      .select('.get-svg-text-style')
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

  function maxLength(d) {
    return d.data.length + (d.children ? d3.max(d.children, maxLength) : 0);
  }

  function setRadius(d, y0, k) {
    d.radius = (y0 += d.data.length) * k;
    if (d.children) d.children.forEach((d) => setRadius(d, y0, k));
  }

  function linkConstant(d) {
    return linkStep(d.source.x, d.source.y, d.target.x, d.target.y);
  }

  function linkStep(startAngle, startRadius, endAngle, endRadius) {
    startAngle = ((startAngle - 90) / 180) * Math.PI;
    endAngle = ((endAngle - 90) / 180) * Math.PI;
    const c0 = Math.cos(startAngle);
    const s0 = Math.sin(startAngle);
    const c1 = Math.cos(endAngle);
    const s1 = Math.sin(endAngle);
    return (
      'M' +
      startRadius * c0 +
      ',' +
      startRadius * s0 +
      'A' +
      startRadius +
      ',' +
      startRadius +
      ' 0 0 ' +
      (endAngle > startAngle ? 1 : 0) +
      ' ' +
      startRadius * c1 +
      ',' +
      startRadius * s1 +
      'L' +
      endRadius * c1 +
      ',' +
      endRadius * s1
    );
  }

  const container = document.querySelector(selector);
  if (!container) return;

  const width = container.offsetWidth;
  const height = container.offsetHeight;

  const topSpace = 20;
  const bottomSpace = 20;
  const leftSpace = 20;
  const rightSpace = 20;
  const heatmapDirection = heatmap_direction ? 1 : -1;

  // 标题
  const titleH = getSvgTextStyle({
    text: main_title,
    fontFamily: main_title_font,
    fontSize: main_title_size,
  }).height;
  const titleSpace = 15;
  const titleTotalH = titleH ? titleH + titleSpace : 0;

  // 列标签
  const columnLabelSpace = 10;
  const columnLabelStyleList = [];

  // 行标签
  const rowLabelSpace = 5;
  const rowLabelStyleList = [];

  // 图例
  const legendTitle = getSvgTextStyle({
    text: legend_title,
    fontSize: legend_title_size,
    fontFamily: legend_title_font,
  });
  const legendTitleSpace = 10;
  const legendTitleW = legendTitle.width;
  const legendTitleH = legendTitle.height;

  const legendTitleTotalW = legendTitleW;
  const legendTitleTotalH = legendTitleH ? legendTitleH + legendTitleSpace : 0;

  const legendRectW = 20;
  const legendRectH = 100;
  const legendRectTick = 4;
  const legendLabelSpace = 4;
  const legendLeftSpace = 15;

  const legendNoniusW = 10;
  const legendNoniusH = 10;

  const rowData = [];
  const columnData = [];
  const ringData = [];
  const treeData = data.rowJSON;

  data.matrix.forEach((item, i) => {
    if (i) {
      const colName = item[0];
      columnData.push(colName);
      let styles = getSvgTextStyle({
        text: colName,
        fontSize: column_text_size,
        fontFamily: column_text_font,
      });
      columnLabelStyleList.push(styles.width);

      const arr = item.slice(1);
      arr.forEach((subItem, j) => {
        ringData.push({
          colName,
          rowName: rowData[j],
          value: subItem,
        });
      });
    } else {
      rowData.push(...item.slice(1));
      rowData.forEach((subItem) => {
        let styles = getSvgTextStyle({
          text: subItem,
          fontSize: row_text_size,
          fontFamily: row_text_font,
        });
        rowLabelStyleList.push(styles.height);
      });
    }
  });

  const columnLabelMaxW = Math.max(...columnLabelStyleList);
  const columnTotalW = column_text_enabled
    ? columnLabelMaxW + columnLabelSpace
    : 0;

  const ringValueData = ringData.map((item) => item.value);
  const legendMin = Math.min(...ringValueData);
  const legendMax = Math.max(...ringValueData);
  const legendIntMin = Math.floor(legendMin);
  const legendIntMax = Math.ceil(legendMax);
  const legendMinError = legendIntMin ? (legendIntMin > 0 ? -0.5 : 0.5) : 0;
  const legendMaxError = legendIntMax ? (legendIntMax > 0 ? -0.5 : 0.5) : 0;
  const legendFinalMin =
    Math.abs(legendIntMin + legendMinError) > Math.abs(legendMin)
      ? legendIntMin + legendMaxError
      : legendIntMin;
  const legendFinalMax =
    Math.abs(legendIntMax + legendMaxError) > Math.abs(legendMax)
      ? legendIntMax + legendMaxError
      : legendIntMax;

  const legendLabelStyleList = [];
  const legendLabelList = [
    legendFinalMax,
    (legendFinalMin + legendFinalMax) / 2,
    legendFinalMin,
  ];

  legendLabelList.forEach((item) => {
    legendLabelStyleList.push(
      getSvgTextStyle({
        text: item,
        fontSize: legend_text_size,
        fontFamily: legend_text_font,
      })
    );
  });

  const legendLabelW = Math.max(
    ...legendLabelStyleList.map((item) => item.width)
  );

  const legendW = legend_enabled
    ? Math.max(
        legendTitleTotalW,
        legendRectW +
          legendRectTick +
          legendLabelSpace +
          legendLabelW +
          legendLeftSpace
      )
    : 0;
  const legendH = legend_enabled ? legendTitleTotalH + legendRectH : 0;

  const radiusW = width - leftSpace - rightSpace - legendW - columnTotalW * 2;
  const radiusH =
    height - topSpace - bottomSpace - titleTotalH - columnTotalW * 2;
  const outerRadius = Math.min(radiusW, radiusH) / 2;
  const innerRadius = heatmap_radius;

  // 角度
  const angle = 360;
  // 缺口角度
  const gapAngle = heatmap_gap;
  // 每列角度
  const columnAngle = (angle - gapAngle) / columnData.length;
  // 每个样品长度
  const cellRadius = (outerRadius - innerRadius) / rowData.length;

  // 每角度所对应弧度
  const angleRadian = Math.PI / 180;
  // 缺口弧度
  const gapRadian = gapAngle * angleRadian;
  // 每列弧度
  const columnRadian = columnAngle * angleRadian;
  // 每列长度
  const columnLen = rowData.length;

  // 标题位移差
  let mainTitleDX = 0;
  let mainTitleDy = 0;

  // 图例位移差
  let legendDX = 0;
  let legendDY = 0;

  // 中心点
  const centerX = radiusW / 2 + leftSpace + columnTotalW;
  const centerY = radiusH / 2 + topSpace + titleTotalH + columnTotalW;

  // 获取arc方法
  const getArc = (inner, outer, start, end) => {
    const arc = d3
      .arc()
      .innerRadius(inner)
      .outerRadius(outer)
      .startAngle(start * heatmapDirection)
      .endAngle(end * heatmapDirection);
    return arc;
  };

  // 获取arc参数
  const getArcArgs = (i) => {
    const inner = outerRadius;
    const outer = outerRadius + columnLabelSpace * 2;
    const start = gapRadian + columnRadian * i;
    const end = start + columnRadian;

    return {
      inner,
      outer,
      start,
      end,
    };
  };

  // 获取颜色值
  const linearColor = d3
    .scaleLinear()
    .domain(legendLabelList)
    .range(heatmap_color);

  // 图例坐标轴
  const legendNoniusAxis = d3
    .scaleLinear()
    .domain([legendLabelList[0], legendLabelList[legendLabelList.length - 1]])
    .range([0, legendRectH]);

  const clusterSize = (360 - gapAngle) * heatmapDirection;
  const cluster = d3
    .cluster()
    .size([clusterSize, innerRadius])
    .separation((a, b) => 1);

  const root = d3
    .hierarchy(treeData, (d) => d.children)
    .sum((d) => (d.children ? 0 : 1))
    .sort(
      (a, b) => a.value - b.value || d3.ascending(a.data.length, b.data.length)
    );

  cluster(root);
  setRadius(root, (root.data.length = 0), innerRadius / maxLength(root));

  const isSvg = d3.select('.ring-heatmap-svg').empty();

  !isSvg && d3.select('.ring-heatmap-svg').remove();

  // 创建svg
  const svg = d3
    .select(selector)
    .append('svg')
    .attr('width', width + 'px')
    .attr('height', height + 'px')
    .attr('class', 'ring-heatmap-svg');

  // 主标题
  svg
    .append('g')
    .attr('class', 'heatmap-svg-title')
    .append('text')
    .text(main_title)
    .attr('x', centerX)
    .attr('y', topSpace)
    .style('cursor', 'move')
    .attr('fill', main_title_color)
    .attr('font-family', main_title_font)
    .attr('font-size', main_title_size + 'px')
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'hanging')
    .call(
      d3
        .drag()
        .on('start', function () {
          const preX = Number(d3.select(this).attr('x'));
          const preY = Number(d3.select(this).attr('y'));
          const x = d3.event.x;
          const y = d3.event.y;
          mainTitleDX = x - preX;
          mainTitleDy = y - preY;
        })
        .on('drag', function () {
          d3.select(this)
            .attr('x', d3.event.x - mainTitleDX)
            .attr('y', d3.event.y - mainTitleDy);
        })
    );

  // 创建tooltip
  const isTooltip = d3.select('.ring-heatmap-tooltip').empty();
  if (isTooltip) {
    const tooltip = d3
      .select('body')
      .append('div')
      .attr('class', 'ring-heatmap-tooltip')
      .style('display', 'none')
      .style('position', 'fixed')
      .style('left', '0px')
      .style('top', '0px')
      .style('padding', '6px 10px')
      .style('z-index', '9')
      .style('font-size', '14px')
      .style('color', '#fff')
      .style('border-radius', '6px')
      .style('background', 'rgba(0, 0, 0, .7)');

    tooltip.append('div').attr('class', 'heatmap-tooltip-column');
    tooltip.append('div').attr('class', 'heatmap-tooltip-row');
    tooltip.append('div').attr('class', 'heatmap-tooltip-value');
  }

  // 环形热图容器
  const arc = svg
    .append('g')
    .attr('class', 'heatmap-svg-arc')
    .attr(
      'transform',
      `translate(
           ${centerX},
           ${centerY})`
    );

  // 环形热图
  arc
    .append('g')
    .attr('class', 'svg-arc-cell')
    .selectAll('path')
    .data(ringData)
    .join('path')
    .attr('stroke', heatmap_border)
    .attr('fill', (d) => linearColor(d.value))
    .attr('d', (d, i) => {
      const inner = outerRadius - cellRadius * (i % columnLen);
      const outer = inner - cellRadius;
      const start = gapRadian + columnRadian * Math.floor(i / columnLen);
      const end = start + columnRadian;
      return getArc(inner, outer, start, end)();
    })
    .on('mousemove', function (d) {
      d3.select('.ring-heatmap-tooltip')
        .style('display', 'block')
        .style('left', `${d3.event.x + 15}px`)
        .style('top', `${d3.event.y}px`);
      d3.select('.heatmap-tooltip-column').text(`colName: ${d.colName}`);
      d3.select('.heatmap-tooltip-row').text(`rowName: ${d.rowName}`);
      d3.select('.heatmap-tooltip-value').text(`colName: ${d.value}`);
      d3.select('.svg-legend-nonius')
        .attr('visibility', 'visible')
        .attr(
          'transform',
          `translate(${-legendNoniusW}, ${
            legendNoniusH / 2 + legendNoniusAxis(d.value)
          })`
        );
    })
    .on('mouseout', function (d) {
      d3.select('.ring-heatmap-tooltip').style('display', 'none');
      d3.select('.svg-legend-nonius').attr('visibility', 'hidden');
    });

  // 列标签
  if (column_text_enabled) {
    svg
      .append('g')
      .attr('class', 'svg-arc-column')
      .attr(
        'transform',
        `translate(
         ${centerX},
         ${centerY})`
      )
      .selectAll('text')
      .data(columnData)
      .enter()
      .append('text')
      .text((d) => d)
      .attr('dominant-baseline', 'central')
      .attr('fill', column_text_color)
      .attr('font-family', column_text_font)
      .attr('font-size', column_text_size + 'px')
      .attr('text-anchor', (d, i) => {
        const { inner, outer, start, end } = getArcArgs(i);
        const center = start + (end - start) / 2;
        return center > Math.PI
          ? heatmap_direction
            ? 'end'
            : 'start'
          : heatmap_direction
          ? 'start'
          : 'end';
      })
      .attr('x', (d, i) => {
        const { inner, outer, start, end } = getArcArgs(i);
        const centroid = getArc(inner, outer, start, end).centroid();

        return centroid[0];
      })
      .attr('y', (d, i) => {
        const { inner, outer, start, end } = getArcArgs(i);
        const centroid = getArc(inner, outer, start, end).centroid();

        return centroid[1];
      })
      .attr('transform', (d, i) => {
        const { inner, outer, start, end } = getArcArgs(i);
        const center = start + (end - start) / 2;
        const centroid = getArc(inner, outer, start, end).centroid();
        const tmpRotate = gapAngle + columnAngle * i + columnAngle / 2 - 90;
        const rotate = center > Math.PI ? tmpRotate - 180 : tmpRotate;

        return `rotate(${rotate * heatmapDirection},${centroid[0]},${
          centroid[1]
        })`;
      });
  }

  // 行标签
  if (row_text_enabled) {
    svg
      .append('g')
      .attr('class', 'svg-arc-sample')
      .attr(
        'transform',
        `translate(
       ${centerX + rowLabelSpace * heatmapDirection},
       ${centerY})`
      )
      .attr('text-anchor', heatmap_direction ? 'start' : 'end')
      .selectAll('text')
      .data(rowData)
      .enter()
      .append('text')
      .text((d) => d)
      .attr('fill', row_text_color)
      .attr('font-family', row_text_font)
      .attr('font-size', row_text_size + 'px')
      .attr('dominant-baseline', 'central')
      .attr('y', (d, i) => {
        const y = -(outerRadius - i * cellRadius - cellRadius / 2);
        return y;
      });
  }

  // 图例
  if (legend_enabled) {
    // 自定义defs
    const defs = svg.append('defs');

    // 图例线性渐变色
    const legendLinearGradient = defs
      .append('linearGradient')
      .attr('id', 'svg-legend-linear')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    legendLinearGradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', heatmap_color[0]);

    legendLinearGradient
      .append('stop')
      .attr('offset', '50%')
      .attr('stop-color', heatmap_color[1]);

    legendLinearGradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', heatmap_color[2]);

    // 图例容器
    const legend = svg
      .append('g')
      .style('cursor', 'move')
      .attr('class', 'heatmap-svg-legend')
      .attr('x', width - rightSpace - legendW + legendLeftSpace)
      .attr('y', centerY - legendH / 2)
      .attr(
        'transform',
        `translate(${width - rightSpace - legendW + legendLeftSpace}, 
          ${centerY - legendH / 2})`
      )
      .call(
        d3
          .drag()
          .on('start', function () {
            const preX = Number(d3.select(this).attr('x'));
            const preY = Number(d3.select(this).attr('y'));
            const x = d3.event.x;
            const y = d3.event.y;
            legendDX = x - preX;
            legendDY = y - preY;
          })
          .on('drag', function () {
            const x = d3.event.x - legendDX;
            const y = d3.event.y - legendDY;
            d3.select(this)
              .attr('x', x)
              .attr('y', y)
              .attr('transform', `translate(${x}, ${y})`);
          })
      );

    // 图例标题
    legend
      .append('text')
      .text(legend_title)
      .attr('class', 'svg-legend-title')
      .attr('fill', legend_title_color)
      .attr('font-family', legend_text_font)
      .attr('font-size', legend_title_size + 'px');

    // 图例条
    legend
      .append('rect')
      .attr('width', legendRectW)
      .attr('height', legendRectH)
      .attr('y', legendTitleSpace)
      .attr('fill', `url(#svg-legend-linear)`);

    // 图例刻度
    legend
      .append('g')
      .attr('transform', `translate(${legendRectW}, ${legendTitleSpace})`)
      .selectAll('line')
      .data(legendLabelList)
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('y1', (d, i) => {
        const y = i
          ? (legendRectH / 2) * i +
            (i === legendLabelList.length - 1 ? -0.5 : 1)
          : 0.5;
        return y;
        // return  (legendRectH / 2) * i;
      })
      .attr('x2', legendRectTick)
      .attr('y2', (d, i) => {
        const y = i
          ? (legendRectH / 2) * i +
            (i === legendLabelList.length - 1 ? -0.5 : 1)
          : 0.5;
        return y;
        // return  (legendRectH / 2) * i;
      })
      .attr('stroke', '#000');

    // 图例标签
    legend
      .append('g')
      .attr(
        'transform',
        `translate(${
          legendRectW + legendRectTick + legendLabelSpace
        }, ${legendTitleSpace})`
      )
      .selectAll('text')
      .data(legendLabelList)
      .enter()
      .append('text')
      .text((d) => d)
      .attr('dominant-baseline', 'central')
      .attr('y', (d, i) => (legendRectH / 2) * i)
      .attr('fill', legend_text_color)
      .attr('font-family', legend_text_font)
      .attr('font-size', legend_text_size + 'px');

    // 图例游标
    legend
      .append('path')
      .attr('fill', '#00a6fb')
      .attr('visibility', 'hidden')
      .attr('class', 'svg-legend-nonius')
      .attr('d', 'M0  0 L5 0 L10 5 L5 10 L 0 10 Z')
      .attr('transform', `translate(${-legendNoniusW}, ${legendNoniusH / 2})`);
  }

  // 聚类树
  if (tree_enabled) {
    svg
      .append('g')
      .attr('class', 'heatmap-svg-tree')
      .attr(
        'transform',
        `rotate(${
          gapAngle * heatmapDirection
        }, ${centerX}, ${centerY}) translate(
        ${centerX},
        ${centerY})`
      )
      .attr('fill', 'none')
      .attr('stroke', tree_color)
      .selectAll('path')
      .data(root.links())
      .join('path')
      .each(function (d) {
        d.target.linkNode = this;
      })
      .attr('d', linkConstant)
      .attr('stroke', (d) => d.target.color);
  }
};

export default ringHeatmap;
