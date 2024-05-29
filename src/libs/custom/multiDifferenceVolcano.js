import * as d3 from 'd3';
const multiDifferenceVolcano = (options = {}) => {
    if (!options.data || !options.data.length) return;
    const {
        selector = '#multi-difference-scatter',
        data = [],
        no_diff_value = 2,

        scatter_up_color = '#f44336',
        scatter_down_color = '#2196f3',

        scatter_type = 'manual', // 手动选择-manual，根据pvalue(-log10pvalue)
        scatter_minradius = 1,
        scatter_maxradius = 11,

        scatter_symbol = 'circle',
        scatter_size = 5,
        scatter_opacity = 1,

        bar_color = '#ddd',
        bar_opacity = 0.4,
        bar_space = 10,

        compare_colors = ['yellow', 'pink', 'green'],
        compare_opacity = 1,
        compare_label_enabled = true,
        compare_label_size = 12,
        compare_label_color = '#fff',
        compare_label_font = 'Arial',
        compare_label_weight = '500',

        gene_labels = ['ab2', 'ac2', 'ad2'],
        gene_label_size = 12,
        gene_label_font = 'Arial',
        gene_label_color = '#000',
        gene_label_weight = '500',

        scatter_line_width = 1,
        scatter_line_color = '#000',

        main_title = '',
        main_title_size = 14,
        main_title_font = 'Arial',
        main_title_color = '#000000',

        x_title = '',
        x_title_size = 14,
        x_title_font = 'Arial',
        x_title_color = '#000000',
        x_text_size = 12,
        x_text_font = 'Arial',
        x_text_color = '#000000',

        y_title = '',
        y_title_size = 14,
        y_title_font = 'Arial',
        y_title_color = '#000000',
        y_text_size = 12,
        y_text_font = 'Arial',
        y_text_color = '#000000',

        legend_sequence_size = 12,
        legend_sequence_color = '#fff',
        legend_sequence_font = 'Arial',

        legend_scatter_text_size = 12,
        legend_scatter_text_font = 'Arial',
        legend_scatter_text_color = '#000',

        legend_pvalue_color = '#999',
        legend_pvalue_title = '-log10pvalue',
        legend_pvalue_title_size = 14,
        legend_pvalue_title_font = 'Arial',
        legend_pvalue_title_color = '#000',
        legend_pvalue_text_size = 12,
        legend_pvalue_text_font = 'Arial',
        legend_pvalue_text_color = '#000',

        legend_group_enabled = true,
        legend_group_text_size = 12,
        legend_group_text_font = 'Arial',
        legend_group_text_color = '#000000',
    } = options;

    const container = document.querySelector(selector);
    if (!container) return;
    const width = container.offsetWidth;
    const height = container.offsetHeight;

    // 主标题位移差
    let mainTitleDx = 0;
    let mainTitleDy = 0;

    // 标签位移差
    let labelDx = 0;
    let labelDy = 0;

    // x轴标题位移差
    let xTitleDx = 0;
    let xTitleDy = 0;

    // y轴标题位移差
    let yTitleDx = 0;
    let yTitleDy = 0;

    // 散点图例位移差
    let legendScatterDx = 0;
    let legendScatterDy = 0;

    // pvalue图例位移差
    let legendPvalueDx = 0;
    let legendPvalueDy = 0;

    // 分组图例位移差
    let legendGroupDx = 0;
    let legendGroupDy = 0;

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

    // 获取symbol样式
    function getSvgPathSymbolStyle({ type = 'circle', size = 10, times = 10 }) {
        const svg = d3
            .select('body')
            .append('svg')
            .attr('class', 'get-svg-path-symbol');

        const pathStyle = svg
            .append('path')
            .attr('d', () => {
                let symbol = d3
                    .symbol()
                    .type(symbolTypes[type])
                    .size(size * times);
                return symbol();
            })
            .node()
            .getBBox();

        svg.remove();

        return {
            width: pathStyle.width,
            height: pathStyle.height,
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
                        g.select('text').attr('tmpY') ||
                            g.select('text').attr('dy')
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
                            rotate
                                ? `rotate(${rotate} 0 ${g
                                      .select('text')
                                      .attr('y')})`
                                : ''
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
    function getScatterR(pValue, minValue, maxValue, minRadius, maxRadius) {
        const r =
            maxValue || minValue
                ? ((pValue + minRadius) / (maxValue + minValue)) *
                      (maxRadius - minRadius) +
                  minRadius
                : 5;
        return r;
    }

    // 获取symbol
    function getSymbol(type, size) {
        let symbol = d3.symbol().type(type).size(size);
        return symbol();
    }

    // 上下左右间距
    const topSpace = 20;
    const bottomSpace = 20;
    const leftSpace = 20;
    const rightSpace = 20;

    // 散点图形放大倍数
    const symbolZoomTimes = 10;
    const symbolZoomTimesHover = 15;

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

    // 主标题高度
    const titleSpace = 15;
    const titleH = getSvgTextStyle({
        text: main_title,
        fontSize: main_title_size,
        fontFamily: main_title_font,
    }).height;
    const titleTotalH = titleH ? titleH + titleSpace : 0;

    // x轴标题宽度
    const xTitleSpace = 10;
    const xTitleH = getSvgTextStyle({
        text: x_title,
        fontSize: x_title_size,
        fontFamily: x_title_font,
    }).height;
    const xTitleTotalH = xTitleH ? xTitleH + xTitleSpace : 0;

    // y轴标题宽度
    const yTitleSpace = 10;
    const yTitleH = getSvgTextStyle({
        text: y_title,
        fontSize: y_title_size,
        fontFamily: y_title_font,
    }).height;
    const yTitleTotalW = yTitleH ? yTitleH + yTitleSpace : 0;

    const yData = [];
    const groupMaxMin = [];
    // const sequenceLabelStyleList = [];
    const groupLegendStyleList = [];
    data.forEach((item, i) => {
        let min = d3.min(item.data, (d) => d.y);
        let max = d3.max(item.data, (d) => d.y);
        let tmpMin = min >= 0 ? 0 : min + min * 0.1;
        let tmpMax = max <= 0 ? 0 : max + max * 0.1;

        yData.push(...item.data);
        groupMaxMin.push({
            min: tmpMin,
            max: tmpMax,
            // min: min + min * 0.1,
            // max: max + max * 0.1,
        });
        // sequenceLabelStyleList.push(
        //   getSvgTextStyle({
        //     text: i,
        //     fontSize: legend_sequence_size,
        //     fontFamily: legend_sequence_font,
        //   })
        // );
        groupLegendStyleList.push(
            getSvgTextStyle({
                text: item.group,
                fontSize: legend_group_text_size,
                fontFamily: legend_group_text_font,
            })
        );
    });

    // 标签高度
    const labelH = getSvgTextStyle({
        text: data[0].data[0].label || '',
        fontSize: gene_label_size,
        fontFamily: gene_label_font,
        fontWeight: gene_label_weight,
    }).height;

    const noDiffValue = Math.log2(no_diff_value);
    const yMin = d3.min(yData, (d) => d.y);
    const yMax = d3.max(yData, (d) => d.y);
    const noDiffValueTimes = 1.2 * noDiffValue;
    const yMinTimes = 1.2 * yMin;
    const yMaxTimes = 1.2 * yMax;

    const tmpYMin = yMin >= 0 ? -noDiffValueTimes : yMinTimes;
    const tmpYMax = yMax <= 0 ? noDiffValueTimes : yMaxTimes;

    const yDomain = [tmpYMin, tmpYMax];

    // y轴宽度
    const yAxisW = getSvgLinearAxisStyle({
        orient: 'left',
        domain: yDomain,
        fontSize: y_text_size,
        fontFamily: y_text_font,
    }).width;
    const legendLeftSpace = 20;
    const scatterPvalueGroupLegendSpace = 20;

    // 散点图例
    const scatterLegendLabelStyleList = [];
    const scatterLegendList = [
        {
            label: 'Up',
            color: scatter_up_color,
        },
        {
            label: 'Down',
            color: scatter_down_color,
        },
    ];

    scatterLegendList.forEach((item) => {
        scatterLegendLabelStyleList.push(
            getSvgTextStyle({
                text: item.label,
                fontSize: legend_scatter_text_size,
                fontFamily: legend_scatter_text_font,
            })
        );
    });

    const scatterLegendLabelW = Math.max(
        ...scatterLegendLabelStyleList.map((item) => item.width)
    );
    const scatterLegendLabelH = Math.max(
        ...scatterLegendLabelStyleList.map((item) => item.height)
    );

    const scatterLegendR = 8;
    const scatterLegendSymbolR =
        getSvgPathSymbolStyle({ type: scatter_symbol, size: scatterLegendR })
            .width / 2;
    const scatterLegendCicleSpace = 10;
    const scatterLegendCircleLabelSpace = 6;

    const scatterLegendW =
        scatterLegendSymbolR * 2 +
        scatterLegendCircleLabelSpace +
        scatterLegendLabelW;
    const scatterLegendH =
        (scatterLegendSymbolR * 2 > scatterLegendLabelH
            ? scatterLegendSymbolR * 2
            : scatterLegendLabelH) *
            scatterLegendList.length +
        scatterLegendCicleSpace;

    // pValue图例
    const pvalueTitleStyle = getSvgTextStyle({
        text: legend_pvalue_title,
        fontSize: legend_pvalue_title_size,
        fontFamily: legend_pvalue_title_font,
    });
    const pvalueTitleSpace = 10;
    const pvalueTitleW = pvalueTitleStyle.width;
    const pvalueTitleH = pvalueTitleStyle.height;
    const pvalueTitleTotalH = pvalueTitleH
        ? pvalueTitleH + pvalueTitleSpace
        : 0;

    const pvalueLegendCircleSpace = 12;
    const pvalueLegendCircleLabelSpace = 6;
    const pvalueMin = d3.min(yData, (d) => d.size);
    const pvalueMax = d3.max(yData, (d) => d.size);
    const pvalueLegendTextStyleList = [];
    const pvalueLegendCircleSymbolRList = [];
    const pvalueLegendCircleRList = [];
    let pvalueLegendCircleTextH = 0;

    const pvalueLegendList = [
        ...new Set([
            Math.floor(pvalueMin),
            Math.floor((pvalueMin + pvalueMax) / 2),
            Math.ceil(pvalueMax),
        ]),
    ];
    pvalueLegendList.forEach((item) => {
        const pvaluelegendR = getScatterR(
            item,
            pvalueMin,
            pvalueMax,
            scatter_minradius,
            scatter_maxradius
        );
        pvalueLegendCircleRList.push(pvaluelegendR);
        const pvalueLegendSymbol = getSvgPathSymbolStyle({
            type: scatter_symbol,
            size: pvaluelegendR,
        });

        pvalueLegendCircleSymbolRList.push(pvalueLegendSymbol.width / 2);
        pvalueLegendCircleTextH +=
            pvalueLegendSymbol.width + pvalueLegendCircleSpace;

        const pvalueLegendTextStyle = getSvgTextStyle({
            text: item,
            fontSize: legend_pvalue_text_size,
            fontFamily: legend_pvalue_text_font,
        });
        pvalueLegendTextStyleList.push(pvalueLegendTextStyle);
    });

    const pvalueLegendCircleR =
        pvalueLegendCircleSymbolRList[pvalueLegendCircleSymbolRList.length - 1];
    const pvalueLegendTextW = d3.max(pvalueLegendTextStyleList, (d) => d.width);
    const pvalueLegendCircleTextW =
        pvalueLegendCircleR * 2 +
        pvalueLegendCircleLabelSpace +
        pvalueLegendTextW;

    const pvalueLegendW =
        scatter_type === 'manual'
            ? 0
            : Math.max(pvalueTitleW, pvalueLegendCircleTextW);

    const pvalueLegendH =
        scatter_type === 'manual'
            ? 0
            : pvalueTitleTotalH + pvalueLegendCircleTextH;

    // 分组图例
    const groupLegendCircleSpace = 10;
    const groupLegendCircleLabelSpace = 6;
    const groupLegendColumnSpace = 20;

    const groupLegendLabelW = Math.max(
        ...groupLegendStyleList.map((item) => item.width)
    );
    const groupLegendLabelH = Math.max(
        ...groupLegendStyleList.map((item) => item.height)
    );

    // const sequenceLabelW = Math.max(
    //   ...sequenceLabelStyleList.map((item) => item.width)
    // );
    // const sequenceLabelH = Math.max(
    //   ...sequenceLabelStyleList.map((item) => item.height)
    // );
    // const sequenceCircleR =
    //   (sequenceLabelW > sequenceLabelH ? sequenceLabelW : sequenceLabelH) / 2;

    const sequenceCircleR = 5;

    const chartH = height - topSpace - bottomSpace - titleTotalH - xTitleTotalH;
    const groupLegendTotalH =
        chartH - scatterLegendH - scatterPvalueGroupLegendSpace - pvalueLegendH;

    const groupLegendColumnW =
        sequenceCircleR * 2 +
        groupLegendLabelW +
        groupLegendCircleLabelSpace +
        groupLegendColumnSpace;

    const groupLegendRowH =
        (sequenceCircleR * 2 > groupLegendLabelH
            ? sequenceCircleR * 2
            : groupLegendLabelH) + groupLegendCircleSpace;

    const groupLegendRowCount = Math.floor(groupLegendTotalH / groupLegendRowH);
    const groupLegendColumnCount = Math.ceil(data.length / groupLegendRowCount);
    const groupLegendTotalW = legend_group_enabled
        ? groupLegendColumnW * groupLegendColumnCount
        : 0;

    const legendTotalW = Math.max(
        scatterLegendW,
        pvalueLegendW,
        groupLegendTotalW
    );
    // groupLegendTotalW > scatterLegendW ? groupLegendTotalW : scatterLegendW;

    const chartW =
        width -
        leftSpace -
        rightSpace -
        yTitleTotalW -
        yAxisW -
        legendLeftSpace -
        legendTotalW;

    const barSpace = bar_space;
    const barWidth = (chartW - barSpace * data.length) / data.length;
    const yPositiveMin = noDiffValue;
    const yNagetiveMax = -noDiffValue;

    const xScale = d3.scaleLinear().domain([0, 1]).range([0, chartW]);
    const xScaleReverse = d3.scaleLinear().domain([0, chartW]).range([0, 1]);
    const yScale = d3.scaleLinear().domain(yDomain).range([chartH, 0]);
    const yScaleReverse = d3.scaleLinear().domain([chartH, 0]).range(yDomain);

    // Y轴
    const yAxis = d3.axisLeft(yScale).tickSizeOuter(0);
    // .tickSizeOuter(border_enabled ? -chartWidth : 0);

    // 创建svg
    const isSvg = d3.select('.multigroup-scatter-svg').empty();
    !isSvg && d3.select('.multigroup-scatter-svg').remove();
    const svg = d3
        .select(selector)
        .append('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('class', 'multigroup-scatter-svg');

    // 标题
    svg.append('g')
        .attr('class', 'scatter-svg-title')
        .append('text')
        .text(main_title)
        .attr('x', leftSpace + yTitleTotalW + yAxisW + chartW / 2)
        .attr('y', topSpace)
        .style('cursor', 'move')
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'mathematical')
        .attr('fill', main_title_color)
        .attr('font-family', main_title_font)
        .attr('font-size', main_title_size + 'px')
        .call(
            d3
                .drag()
                .on('start', function () {
                    const preX = Number(d3.select(this).attr('x'));
                    const preY = Number(d3.select(this).attr('y'));
                    const x = d3.event.x;
                    const y = d3.event.y;
                    mainTitleDx = x - preX;
                    mainTitleDy = y - preY;
                })
                .on('drag', function () {
                    d3.select(this)
                        .attr('x', d3.event.x - mainTitleDx)
                        .attr('y', d3.event.y - mainTitleDy);
                })
        );

    // y轴标题
    svg.append('g')
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'hanging')
        .attr('class', 'scatter-svg-y-title')
        .attr(
            'transform',
            `translate(${leftSpace}, ${
                topSpace + titleTotalH + chartH / 2
            }) rotate(-90)`
        )
        .append('text')
        .text(y_title)
        .attr('x', 0)
        .attr('y', 0)
        .style('cursor', 'move')
        .attr('fill', y_title_color)
        .attr('font-family', y_title_font)
        .attr('font-size', y_title_size + 'px')
        .call(
            d3
                .drag()
                .on('start', function () {
                    const preX = Number(d3.select(this).attr('x'));
                    const preY = Number(d3.select(this).attr('y'));
                    const x = d3.event.x;
                    const y = d3.event.y;
                    yTitleDx = x - preX;
                    yTitleDy = y - preY;
                })
                .on('drag', function () {
                    d3.select(this)
                        .attr('x', d3.event.x - yTitleDx)
                        .attr('y', d3.event.y - yTitleDy);
                })
        );

    // x轴标题
    svg.append('g')
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'ideographic')
        .attr('class', 'scatter-svg-x-title')
        .append('text')
        .text(x_title)
        .attr('x', leftSpace + yTitleTotalW + yAxisW + chartW / 2)
        .attr('y', height - bottomSpace)
        .style('cursor', 'move')
        .attr('fill', x_title_color)
        .attr('font-family', x_title_font)
        .attr('font-size', x_title_size + 'px')
        .call(
            d3
                .drag()
                .on('start', function () {
                    const preX = Number(d3.select(this).attr('x'));
                    const preY = Number(d3.select(this).attr('y'));
                    const x = d3.event.x;
                    const y = d3.event.y;
                    xTitleDx = x - preX;
                    xTitleDy = y - preY;
                })
                .on('drag', function () {
                    d3.select(this)
                        .attr('x', d3.event.x - xTitleDx)
                        .attr('y', d3.event.y - xTitleDy);
                })
        );

    // 创建Y轴
    svg.append('g')
        .attr('class', 'scatter-svg-y-axis')
        .attr(
            'transform',
            `translate(${leftSpace + yTitleTotalW + yAxisW}, ${
                topSpace + titleTotalH
            })`
        )
        .call(yAxis)
        .call((g) => {
            g.selectAll('text')
                .attr('fill', y_text_color)
                .attr('font-size', y_text_size)
                .attr('font-family', y_text_font);
        });

    // 散点柱状背景
    svg.append('g')
        .attr('class', 'scatter-svg-bar')
        .attr('transform', `translate(${leftSpace + yTitleTotalW + yAxisW}, 0)`)
        .selectAll('rect')
        .data(groupMaxMin)
        .enter()
        .append('rect')
        .attr('x', (d, i) => {
            const x = barSpace + barSpace * i + barWidth * i;
            return x;
        })
        .attr('y', (d, i) => {
            const y =
                topSpace +
                titleTotalH +
                yScale(d.max > 0 ? d.max : noDiffValue);
            return y;
        })
        .attr('width', barWidth)
        .attr('height', (d, i) => {
            const h =
                yScale(d.min < 0 ? d.min : -noDiffValue) -
                yScale(d.max > 0 ? d.max : noDiffValue);
            return h;
        })
        .attr('fill', bar_color)
        .attr('fill-opacity', bar_opacity);

    // 比较组柱状图
    svg.append('g')
        .attr('class', 'scatter-svg-compare-bar')
        .attr('transform', `translate(${leftSpace + yTitleTotalW + yAxisW}, 0)`)
        .selectAll('rect')
        .data(data)
        .enter()
        .append('rect')
        .attr('fill-opacity', compare_opacity)
        .attr('x', (d, i) => {
            const x = barSpace + barSpace * i + barWidth * i;
            return x;
        })
        .attr('y', (d, i) => topSpace + titleTotalH + yScale(yPositiveMin))
        .attr('width', barWidth)
        .attr('height', (d, i) => {
            const h = yScale(yNagetiveMax) - yScale(yPositiveMin);
            return h;
        })
        .attr('fill', (d, i) => compare_colors[i % compare_colors.length]);

    // 比较组
    svg.append('g')
        .attr('class', 'scatter-svg-compare')
        .style('display', compare_label_enabled ? 'inline' : 'none')
        .attr('transform', `translate(${leftSpace + yTitleTotalW + yAxisW}, 0)`)
        .selectAll('text')
        .data(data)
        .enter()
        .append('text')
        .text((d, i) => d.group)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'central')
        .attr('fill', compare_label_color)
        .attr('font-family', compare_label_font)
        .attr('font-weight', compare_label_weight)
        .attr('font-size', compare_label_size + 'px')
        .attr('x', (d, i) => {
            const x = barSpace + barSpace * i + barWidth / 2 + barWidth * i;
            return x;
        })
        .attr('y', (d, i) => topSpace + titleTotalH + yScale(0));

    // 散点和标签
    svg.append('g')
        .attr('class', 'scatter-svg-path')
        .attr('transform', `translate(${leftSpace + yTitleTotalW + yAxisW}, 0)`)
        .selectAll('g')
        .data(data)
        .enter()
        .append('g')
        .attr('index', (d, i) => i)
        .attr('transform', (d, i) => {
            const x = barSpace + barSpace * i + barWidth * i;
            const y = topSpace + titleTotalH;
            return `translate(${x}, ${y})`;
        })
        .call((g) => {
            // 连线
            g.selectAll('line')
                .data((d) =>
                    d.data.filter((item) => {
                        item.group = d.group;
                        return gene_labels.indexOf(item.label) !== -1;
                    })
                )
                .enter()
                .append('line')
                .attr('class', (d) => d.group + d.label)
                .attr('stroke', scatter_line_color)
                .attr('stroke-width', scatter_line_width)
                .attr('x1', (d) => d.x * barWidth)
                .attr('y1', (d) => yScale(d.y))
                .attr('x2', (d) => {
                    let x =
                        d.labelX !== undefined
                            ? xScale(d.labelX)
                            : d.x * barWidth;
                    return x;
                })
                .attr('y2', (d) => {
                    let y =
                        d.labelY !== undefined
                            ? yScale(d.labelY)
                            : yScale(d.y) - scatterLegendSymbolR * 2;
                    return y;
                });

            // 散点
            g.selectAll('path')
                .data((d) => d.data)
                .enter()
                .append('path')
                .attr('fiil-opacity', scatter_opacity)
                .attr('d', (d, i) => {
                    let size = 0;
                    if (scatter_type === 'manual') {
                        size = scatter_size;
                    } else {
                        size = getScatterR(
                            d.size,
                            pvalueMin,
                            pvalueMax,
                            scatter_minradius,
                            scatter_maxradius
                        );
                    }
                    return getSymbol(
                        symbolTypes[scatter_symbol],
                        size * symbolZoomTimes
                    );
                })
                .attr('transform', (d, i) => {
                    const x = d.x * barWidth;
                    const y = yScale(d.y);
                    return `translate(${x}, ${y})`;
                })
                .attr('fill', (d, i) => {
                    return d.regulation === 'Up'
                        ? scatter_up_color
                        : scatter_down_color;
                });

            // 标签
            g.selectAll('text')
                .data((d) =>
                    d.data.filter((item) => {
                        item.group = d.group;
                        return gene_labels.indexOf(item.label) !== -1;
                    })
                )
                .enter()
                .append('text')
                .text((d) => d.label)
                .style('cursor', 'move')
                .attr('index', (d, i) => i)
                .attr('text-anchor', 'middle')
                .attr('x', (d) => {
                    let x =
                        d.labelX !== undefined
                            ? xScale(d.labelX)
                            : d.x * barWidth;
                    return x;
                })
                .attr('y', (d) => {
                    let y =
                        d.labelY !== undefined
                            ? yScale(d.labelY) +
                              (yScale(d.labelY) >
                              yScale(d.y) + scatterLegendSymbolR * 2
                                  ? labelH / 2
                                  : 0)
                            : yScale(d.y) - scatterLegendSymbolR * 2;
                    return y;
                })
                .attr('fill', gene_label_color)
                .attr('font-family', gene_label_font)
                .attr('font-weight', gene_label_weight)
                .attr('font-size', gene_label_size + 'px')
                .call(
                    d3
                        .drag()
                        .on('start', function () {
                            const preX = Number(d3.select(this).attr('x'));
                            const preY = Number(d3.select(this).attr('y'));
                            const x = d3.event.x;
                            const y = d3.event.y;
                            labelDx = x - preX;
                            labelDy = y - preY;
                        })
                        .on('drag', function (d) {
                            let x = d3.event.x - labelDx;
                            let y = d3.event.y - labelDy;
                            let lineY =
                                y > yScale(d.y) + scatterLegendSymbolR * 2
                                    ? y - labelH / 2
                                    : y;
                            d3.select(this).attr('x', x).attr('y', y);
                            d3.select(`.${d.group + d.label}`)
                                .attr('x2', x)
                                .attr('y2', lineY);
                            d.labelX = xScaleReverse(x);
                            d.labelY = yScaleReverse(lineY);
                        })
                );
        });

    // 散点图例
    svg.append('g')
        .style('cursor', 'move')
        .attr('class', 'scatter-svg-scatter-legend')
        .attr('transform', () => {
            const x = width - rightSpace - legendTotalW;
            const y = topSpace + titleTotalH;
            return `translate(${x}, ${y})`;
        })
        .attr('x', width - rightSpace - legendTotalW)
        .attr('y', topSpace + titleTotalH)
        .call(
            d3
                .drag()
                .on('start', function () {
                    const preX = Number(d3.select(this).attr('x'));
                    const preY = Number(d3.select(this).attr('y'));
                    const x = d3.event.x;
                    const y = d3.event.y;
                    legendScatterDx = x - preX;
                    legendScatterDy = y - preY;
                })
                .on('drag', function () {
                    const x = d3.event.x - legendScatterDx;
                    const y = d3.event.y - legendScatterDy;
                    d3.select(this)
                        .attr('x', x)
                        .attr('y', y)
                        .attr('transform', `translate(${x}, ${y})`);
                })
        )
        .call((g) => {
            g.selectAll('path')
                .data(scatterLegendList)
                .enter()
                .append('path')
                .attr('fill', (d) => d.color)
                .attr('fiil-opacity', scatter_opacity)
                .attr('d', () => {
                    let symbol = d3
                        .symbol()
                        .type(symbolTypes[scatter_symbol])
                        .size(scatterLegendR * symbolZoomTimes);
                    return symbol();
                })
                .attr('transform', (d, i) => {
                    const x = scatterLegendSymbolR;
                    const y =
                        scatterLegendSymbolR +
                        scatterLegendCicleSpace * i +
                        scatterLegendSymbolR * i;
                    return `translate(${x}, ${y})`;
                });

            g.selectAll('text')
                .data(scatterLegendList)
                .enter()
                .append('text')
                .text((d) => d.label)
                .attr(
                    'x',
                    scatterLegendSymbolR * 2 + scatterLegendCircleLabelSpace
                )
                .attr('y', (d, i) => {
                    const y =
                        scatterLegendSymbolR +
                        scatterLegendCicleSpace * i +
                        scatterLegendSymbolR * i;
                    return y;
                })
                .attr('dominant-baseline', 'middle')
                .attr('fill', legend_scatter_text_color)
                .attr('font-family', legend_scatter_text_font)
                .attr('font-size', legend_scatter_text_size + 'px');
        });

    // pvalue图例
    svg.append('g')
        .style('cursor', 'move')
        .attr('class', 'scatter-svg-pvalue-legend')
        .style('display', scatter_type === 'manual' ? 'none' : 'inline')
        .attr('transform', () => {
            const x = width - rightSpace - legendTotalW;
            const y =
                topSpace +
                titleTotalH +
                scatterLegendH +
                scatterPvalueGroupLegendSpace;
            return `translate(${x}, ${y})`;
        })
        .attr('x', width - rightSpace - legendTotalW)
        .attr(
            'y',
            topSpace +
                titleTotalH +
                scatterLegendH +
                scatterPvalueGroupLegendSpace
        )
        .call(
            d3
                .drag()
                .on('start', function () {
                    const preX = Number(d3.select(this).attr('x'));
                    const preY = Number(d3.select(this).attr('y'));
                    const x = d3.event.x;
                    const y = d3.event.y;
                    legendPvalueDx = x - preX;
                    legendPvalueDy = y - preY;
                })
                .on('drag', function () {
                    const x = d3.event.x - legendPvalueDx;
                    const y = d3.event.y - legendPvalueDy;
                    d3.select(this)
                        .attr('x', x)
                        .attr('y', y)
                        .attr('transform', `translate(${x}, ${y})`);
                })
        )
        .call((g) => {
            // 标题
            g.append('g')
                .append('text')
                .text(legend_pvalue_title)
                .attr('class', 'svg-pvalue-legend-title')
                .attr('fill', legend_pvalue_title_color)
                .attr('font-family', legend_pvalue_title_font)
                .attr('font_size', legend_pvalue_title_size + 'px');

            // 圆圈
            g.selectAll('path')
                .data(pvalueLegendCircleRList)
                .enter()
                .append('path')
                .attr('fill', legend_pvalue_color)
                .attr('class', 'svg-pvalue-legend-symbol')
                .attr('d', (d) => {
                    return getSymbol(
                        symbolTypes[scatter_symbol],
                        d * symbolZoomTimes
                    );
                })
                .attr('transform', (d, i) => {
                    let x = pvalueLegendCircleR;
                    let rSum = 0;
                    let arr = pvalueLegendCircleSymbolRList.slice(0, i + 1);
                    arr.forEach((item, j) => {
                        rSum += j === arr.length - 1 ? item : item * 2;
                    });
                    let y =
                        pvalueTitleH / 2 +
                        pvalueTitleSpace +
                        pvalueLegendCircleSpace * i +
                        rSum;
                    return `translate(${x}, ${y})`;
                });

            // 标签
            g.selectAll('.svg-pvalue-legend-text')
                .data(pvalueLegendList)
                .enter()
                .append('text')
                .text((d) => d)
                .attr('class', 'svg-pvalue-legend-text')
                .attr('dominant-baseline', 'central')
                .attr('fill', legend_pvalue_text_color)
                .attr('font-family', legend_pvalue_text_font)
                .attr('font-size', legend_pvalue_text_size + 'px')
                .attr(
                    'x',
                    (d) =>
                        pvalueLegendCircleR * 2 + pvalueLegendCircleLabelSpace
                )
                .attr('y', (d, i) => {
                    let rSum = 0;
                    let arr = pvalueLegendCircleSymbolRList.slice(0, i + 1);
                    arr.forEach((item, j) => {
                        rSum += j === arr.length - 1 ? item : item * 2;
                    });
                    let y =
                        pvalueTitleH / 2 +
                        pvalueTitleSpace +
                        pvalueLegendCircleSpace * i +
                        rSum;
                    return y;
                });
        });

    // 分组图例
    svg.append('g')
        .style('cursor', 'move')
        .attr('class', 'scatter-svg-group-legend')
        .style('display', legend_group_enabled ? 'inline' : 'none')
        .attr('transform', () => {
            const x = width - rightSpace - legendTotalW;
            const y =
                topSpace +
                titleTotalH +
                scatterLegendH +
                scatterPvalueGroupLegendSpace +
                pvalueLegendH;
            return `translate(${x}, ${y})`;
        })
        .attr('x', width - rightSpace - legendTotalW)
        .attr(
            'y',
            topSpace +
                titleTotalH +
                scatterLegendH +
                scatterPvalueGroupLegendSpace +
                pvalueLegendH
        )
        .call(
            d3
                .drag()
                .on('start', function () {
                    const preX = Number(d3.select(this).attr('x'));
                    const preY = Number(d3.select(this).attr('y'));
                    const x = d3.event.x;
                    const y = d3.event.y;
                    legendGroupDx = x - preX;
                    legendGroupDy = y - preY;
                })
                .on('drag', function () {
                    const x = d3.event.x - legendGroupDx;
                    const y = d3.event.y - legendGroupDy;
                    d3.select(this)
                        .attr('x', x)
                        .attr('y', y)
                        .attr('transform', `translate(${x}, ${y})`);
                })
        )
        .call((g) => {
            // 圆
            g.selectAll('circle')
                .data(data)
                .enter()
                .append('circle')
                .attr('fill-opacity', compare_opacity)
                .attr('class', 'svg-group-legend-circle')
                .attr('r', sequenceCircleR)
                .attr('cx', (d, i) => {
                    const x =
                        sequenceCircleR +
                        groupLegendColumnW *
                            Math.floor(i / groupLegendRowCount);
                    return x;
                })
                .attr('cy', (d, i) => {
                    const y =
                        sequenceCircleR +
                        groupLegendRowH * (i % groupLegendRowCount);
                    return y;
                })
                .attr(
                    'fill',
                    (d, i) => compare_colors[i % compare_colors.length]
                )
                .attr(
                    'stroke',
                    (d, i) => compare_colors[i % compare_colors.length]
                );

            // // 序号
            // g.selectAll('.svg-group-legend-sequence')
            //   .data(data)
            //   .enter()
            //   .append('text')
            //   .text((d, i) => i)
            //   .attr('text-anchor', 'middle')
            //   .attr('dominant-baseline', 'central')
            //   .attr('fill', legend_sequence_color)
            //   .attr('font-family', legend_sequence_font)
            //   .attr('font-size', legend_sequence_size + 'px')
            //   .attr('class', 'svg-group-legend-sequence')
            //   .attr('x', (d, i) => {
            //     const x =
            //       sequenceCircleR +
            //       groupLegendColumnW * Math.floor(i / groupLegendRowCount);
            //     return x;
            //   })
            //   .attr('y', (d, i) => {
            //     const y =
            //       sequenceCircleR + groupLegendRowH * (i % groupLegendRowCount);
            //     return y;
            //   });

            // 标签
            g.selectAll('.svg-group-legend-label')
                .data(data)
                .enter()
                .append('text')
                .text((d, i) => d.group)
                .attr('dominant-baseline', 'central')
                .attr('fill', legend_group_text_color)
                .attr('font-family', legend_group_text_font)
                .attr('font-size', legend_group_text_size + 'px')
                .attr('class', 'svg-group-legend-label')
                .attr('x', (d, i) => {
                    const x =
                        sequenceCircleR * 2 +
                        groupLegendCircleLabelSpace +
                        groupLegendColumnW *
                            Math.floor(i / groupLegendRowCount);
                    return x;
                })
                .attr('y', (d, i) => {
                    const y =
                        sequenceCircleR +
                        groupLegendRowH * (i % groupLegendRowCount);
                    return y;
                });
        });
};

export default multiDifferenceVolcano;
