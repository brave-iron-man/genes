import React, { Component } from 'react';
import { Collapse, Icon, message, Input, Select } from 'antd';
import * as d3 from 'd3';
import $ from 'jquery';
import ReconstructionMultipleUploadComponent from '../common/plotCommon/ReconstructionMultipleUploadComponent';
import ChartTitleComponent from '../common/plotCommon/ChartTitleComponent';
import {
    realR,
    hoverR,
    symbolR,
    widthSum,
    symbolArr,
    storageFn,
    symbolIcon,
    columnsData,
    downloadImg,
} from '../../utils/utils';
import {
    SelectComponent,
    TooltipComponent,
    ThemeSetComponent,
    LineStyleComponent,
    ChartTypeComponent,
    CloudTitleComponent,
    ChartColorsComponent,
    DownloadMenuComponent,
    ThemeSetRotateComponent,
} from '../common/plotCommon/PlotComponent';
import {
    valueArr,
    CheckedGroup,
    Transparency,
    MultiSelectComponent,
    MultiCheckboxComponent,
} from '../common/analysisCommon/FormComponent';
import { getUrlParam } from '../../utils/commonMethod';
import { AdjustmentContainer } from '../common/plotCommon/AdjustmentContainer';
import {
    handleFetchGet,
    handleFetchPostJson,
    handleFetchPut,
} from '../../request/request';
import cloudApi from '../../fetch/newCloudPlot';
import { history } from '../../App';
const { Panel } = Collapse;

let timerResize = null;
let timerInput = null;
const addLine = {
    PC1_PC2: 'PC2_PC1',
    PC2_PC3: 'PC3_PC2',
    PC1_PC3: 'PC3_PC1',
};
const downloadArr = [
    {
        type: 'png',
        txt: '下载 PNG 图片',
    },
    {
        type: 'pdf',
        txt: '下载 PDF 文件',
    },
    {
        type: 'svg',
        txt: '下载 SVG 文件',
    },
];
const xyTwoArr = ['PC1', 'PC2'];
const numRe = /^(0?|[1-9][0-9]*)$/;
const xyThreeArr = ['PC1', 'PC2', 'PC3'];
const padding = { top: 60, right: 150, bottom: 60, left: 80 };

export default class VFDB extends Component {
    state = {
        tab: 0,
        columns: [],
        columns2: [],
        submitState: 0,
        dataSource: [],
        dataSource2: [],
        plot_file_path: '',
        plot_file_path2: '',
        project_id: '',
        varArr: [],
        topArr: [],
        nameObj: {},
        endIndex: 1,

        startIndex: 0,
        xyAxis: false,
        symbolObj: {},
        lineAdd: false,
        groupIndex: {},
        legendClass: {},
        placeholder: '',
        initialData: [],
        chartType: 'one',
        selectLeftArr: [],
        immutableData: [],
        checkedAll: false,
        axisType: 'PC1_PC2',
        groupcheckedArr: [],
        indeterminate: false,
        symbolClass: '.icon-pca0',
        groupClass: '.subsymbol-pca0',

        // 图表参数
        chartColor: 'first_color',
        topValue: '',
        bottomValue: '0',
        selectLeftValue: '',
        selectRightValue: 'circle',
        dotSize: '5',
        lineShape: '0',
        opacity: 0.2,
        checkedArr: [
            {
                checked: false,
                txt: '添加网格线',
                disabled: false,
            },
            {
                checked: false,
                txt: '添加中心点连线',
                disabled: false,
            },
            {
                checked: false,
                txt: '原点辅助线',
                disabled: false,
            },
            {
                checked: true,
                txt: '添加边框',
                disabled: false,
            },
        ],
        iconArr: [
            {
                checked: true,
                title: '散点图',
                disabled: false,
                icon: 'icon-g_scatter_plot',
                iconActive: 'icon-scatter_plot1',
            },
            {
                checked: false,
                disabled: false,
                title: '按组连线',
                icon: 'icon-g_group_connection',
                iconActive: 'icon-group_connection',
            },
            {
                checked: false,
                disabled: false,
                title: '置信椭圆',
                icon: 'icon-g_confidence_ellipse',
                iconActive: 'icon-confidence_ellipse',
            },
        ],

        // 参数调整
        selectX: 'PC1',
        selectY: 'PC2',

        // 主标题参数
        main_title: '',
        main_title_size: '12',
        main_title_font: 'Arial',
        main_title_color: '#000000',

        // X轴参数
        x_title: 'PC1',
        x_text_size: '12',
        x_title_size: '12',
        x_text_font: 'Arial',
        x_title_font: 'Arial',
        x_text_color: '#000000',
        x_title_color: '#000000',

        // Y轴参数
        y_title: 'PC2',
        y_text_size: '12',
        y_title_size: '12',
        y_text_font: 'Arial',
        y_title_font: 'Arial',
        y_text_color: '#000000',
        y_title_color: '#000000',
    };

    componentDidMount() {
        this.container = document.getElementById('pc-img-box-svg');
        let project_id = getUrlParam('project_id');
        if (project_id) {
            this.sampleFn('preview');
            this.resultPreview(project_id);
            this.setState({
                project_id: project_id,
            });
        } else if (sessionStorage.getItem('intePCA')) {
            this.setState(
                {
                    ...JSON.parse(sessionStorage.getItem('intePCA')),
                },
                () => {
                    this.drawPCA();
                    this.chartUpdate();
                }
            );
        } else {
            this.sampleFn('default');
        }
        $(window).bind('resize', this.resizeFn);
    }

    componentWillUnmount() {
        clearTimeout(timerInput);
        clearTimeout(timerResize);
        $(window).unbind('resize', this.resizeFn);
        sessionStorage.removeItem('intePCA');
    }
    resizeFn = () => {
        this.setState({
            update: true,
            width: this.container.clientWidth,
            height: this.container.clientHeight - 20,
        });
        clearTimeout(timerResize);
        timerResize = setTimeout(() => {
            clearTimeout(timerResize);
            if (this.state.update) {
                if (!d3.select('.svg-pca').empty()) {
                    this.chartUpdate();
                }
            }
            this.setState({
                update: false,
            });
        }, 1000);
    };

    // 数据格式转换
    dataTransform = (data) => {
        let arr = JSON.parse(JSON.stringify(data));
        data.forEach((item, index) => {
            Object.keys(data[index].line).forEach((key, i) => {
                arr[index].line[addLine[key]] = {
                    hull: [],
                    ellipse: [],
                };
            });
        });
        data.forEach((item, index) => {
            Object.keys(data[index].line).forEach((key, i) => {
                data[index].line[key].hull.forEach((val, j) => {
                    arr[index].line[addLine[key]].hull.push(
                        JSON.parse(JSON.stringify(val)).reverse()
                    );
                });
                data[index].line[key].ellipse.forEach((val, j) => {
                    arr[index].line[addLine[key]].ellipse.push(
                        JSON.parse(JSON.stringify(val)).reverse()
                    );
                });
            });
        });
        return arr;
    };

    // 绘图数据处理
    plotData = (obj) => {
        let topArr = [];
        let nameObj = {};
        let symbolObj = {};
        let groupIndex = {};
        let legendClass = {};
        let selectLeftArr = [];
        let groupcheckedArr = [];
        let { checkedArr, iconArr } = this.state;
        obj.list.forEach((item, index) => {
            groupIndex[item.group] = index;
            symbolObj[item.group] = 'circle';
            legendClass[`.subsymbol-pca${index}`] = `.icon-pca${index}`;
            topArr.push({
                input: 0,
                name: item.group,
                value: item.group,
                placeholder: `[0 - ${item.data.length}]`,
            });
            groupcheckedArr.push({
                checked: true,
                name: item.group,
            });
            nameObj[item.group] = {
                len: 0,
                checked: true,
            };
            selectLeftArr.push({
                type: 'circle',
                name: item.group,
                value: `.subsymbol-pca${index}`,
            });
        });

        iconArr.forEach((item, index) => {
            iconArr[index].checked = index ? false : true;
        });
        checkedArr.forEach((item, index) => {
            checkedArr[index].checked = index === 3 ? true : false;
        });
        checkedArr[1].disabled = obj.line_add ? false : true;
        iconArr[1].disabled = obj.type === 'one' ? true : false;
        iconArr[2].disabled = obj.type !== 'three' ? true : false;
        return {
            topArr,
            iconArr,
            nameObj,
            symbolObj,
            checkedArr,
            groupIndex,
            legendClass,
            endIndex: 1,
            selectLeftArr,
            startIndex: 0,
            varArr: obj.var,
            xyAxis: obj.axis,
            groupcheckedArr,
            chartType: obj.type,
            indeterminate: false,
            lineAdd: obj.line_add,
            selectRightValue: 'circle',
            checkedAll: !!obj.list.length,
            selectLeftValue: obj.list[0].group,
            initialData: this.dataTransform(obj.list),
            immutableData: this.dataTransform(obj.list),
            topValue: topArr.length ? topArr[0].name : '',
            bottomValue: topArr.length ? topArr[0].input : '',
            placeholder: topArr.length ? topArr[0].placeholder : '暂无数据',
        };
    };
    // 获取示例
    sampleFn = (type) => {
        handleFetchGet(cloudApi.IntePCA)
            .then(({ data }) => {
                let stateObj = {};
                if (data.code === 2000) {
                    const dataObj = columnsData(data.data);
                    const groupObj = columnsData({
                        show_data: data.group.show_group,
                    });
                    if (type === 'preview') {
                        return;
                    } else if (type === 'data') {
                        stateObj = {
                            columns: dataObj.columns,
                            dataSource: dataObj.data,
                            plot_file_path: data.data.data_path,
                        };
                    } else if (type === 'group') {
                        stateObj = {
                            columns2: groupObj.columns,
                            dataSource2: groupObj.data,
                            plot_file_path2: data.group.group_path,
                        };
                    } else {
                        stateObj = {
                            ...this.plotData(data.json),
                            columns: dataObj.columns,
                            dataSource: dataObj.data,
                            columns2: groupObj.columns,
                            dataSource2: groupObj.data,
                            plot_file_path: data.data.data_path,
                            plot_file_path2: data.group.group_path,
                        };
                    }
                    stateObj.submitState = 0;
                } else {
                    if (type === 'preview') {
                        message.error(data.message);
                        return;
                    }
                    stateObj = {};
                }
                stateObj.width = this.container.clientWidth;
                stateObj.height = this.container.clientHeight - 20;
                this.setState(stateObj, () => {
                    if (type === 'default') {
                        if (!data.json.list || !data.json.list.length) {
                            message.error('暂无数据！');
                            return;
                        } else if (d3.select('.svg-pca').empty()) {
                            this.drawPCA();
                        } else {
                            this.chartUpdate();
                        }
                    }
                });
            })
            .catch(() => {
                message.error('获取示例数据失败！');
            });
    };

    // 结果预览
    resultPreview = (id) => {
        handleFetchGet(`${cloudApi.IntePCA}/${id}`)
            .then(({ data }) => {
                if (data.code === 2000) {
                    const dataObj = columnsData(data.data_file);
                    const groupObj = columnsData(data.group_file);
                    this.setState(
                        {
                            tab: 1,
                            submitState: 1,
                            ...data.param_data,
                            columns: dataObj.columns,
                            dataSource: dataObj.data,
                            columns2: groupObj.columns,
                            dataSource2: groupObj.data,
                            ...this.plotData(data.plot_data),
                            plot_file_path: data.data_file.path,
                            plot_file_path2: data.group_file.path,
                        },
                        () => {
                            this.drawPCA();
                        }
                    );
                }
            })
            .catch((err) => {
                message.error('获取失败！');
            });
    };

    // 返回X、Y轴的区间
    processData = () => {
        let {
            width,
            height,
            iconArr,
            axisType,
            endIndex,
            chartType,
            startIndex,
            checkedArr,
            initialData,
        } = this.state;
        let arr = [];
        let selectIndex = iconArr.findIndex((item) => item.checked === true);
        initialData.forEach((item) => {
            if (chartType === 'two' && selectIndex === 1) {
                arr.push(...item.line[axisType].hull);
            } else if (chartType === 'three' && selectIndex === 2) {
                arr.push(
                    ...item.line[axisType].ellipse,
                    ...item.line[axisType].hull
                );
            }
            item.data.forEach((val, i) => {
                arr.push([
                    Number(val[startIndex + 1]),
                    Number(val[endIndex + 1]),
                ]);
            });
        });
        let minX = d3.min(arr, function (d) {
            return d[0];
        });
        let minY = d3.min(arr, function (d) {
            return d[1];
        });
        let maxX = d3.max(arr, function (d) {
            return d[0];
        });
        let maxY = d3.max(arr, function (d) {
            return d[1];
        });

        this.xDomain = [
            minX - (maxX - minX) * 0.05,
            maxX + (maxX - minX) * 0.05,
        ];
        this.yDomain = [
            minY - (maxY - minY) * 0.05,
            maxY + (maxY - minY) * 0.05,
        ];

        // x轴取值范围
        this.xScale = d3
            .scaleLinear()
            .domain(this.xDomain)
            .range([0, width - padding.left - padding.right]);

        // y轴取值范围
        this.yScale = d3
            .scaleLinear()
            .domain(this.yDomain)
            .range([height - padding.top - padding.bottom, 0]);

        // x轴
        this.xAxis = d3
            .axisBottom(this.xScale)
            .tickSizeOuter(
                checkedArr[3].checked
                    ? padding.top + padding.bottom - height
                    : 0
            );
        // y轴
        this.yAxis = d3
            .axisLeft(this.yScale)
            .tickSizeOuter(
                checkedArr[3].checked ? padding.left + padding.right - width : 0
            );
    };

    // 椭圆点转换
    ellipseTrans = (arr) => {
        let data = JSON.parse(JSON.stringify(arr));
        for (let i = 0; i < data.length; i++) {
            data[i][0] = this.xScale(data[i][0]) + padding.left;
            data[i][1] = this.yScale(data[i][1]) + padding.top;
        }
        return data;
    };

    // 还原symbol和字体的颜色
    legendChild = () => {
        const { chartColor, initialData } = this.state;
        d3.selectAll('.legend-pca text')
            .attr('click', 'false')
            .attr('fill', '#666');

        initialData.forEach((item, index) => {
            d3.select(`.icon-pca${index}`)
                .attr('click', 'false')
                .attr(
                    'fill',
                    valueArr[chartColor][index % valueArr[chartColor].length]
                );
        });
    };

    // 画椭圆
    ellipseFn = () => {
        d3.selectAll('.polygon-pca').attr('visibility', 'hidden');
        const {
            opacity,
            iconArr,
            axisType,
            chartType,
            lineShape,
            chartColor,
            initialData,
        } = this.state;
        if (chartType !== 'three' || !iconArr[2].checked) return;
        this.legendChild();
        d3.selectAll('.subsymbol-pca').attr('visibility', 'visible');
        d3.select('.hull-pca').attr('visible', 'false');
        d3.selectAll('.hull-pca polygon').attr('visibility', 'hidden');
        // 椭圆
        let eUpdate = d3
            .select('.ellipse-pca')
            .attr('visible', 'true')
            .selectAll('.polygon-pca')
            .data(initialData);
        let eEnter = eUpdate.enter();
        let eExit = eUpdate.exit();
        eUpdate
            .transition()
            .duration(300)
            .ease(d3.easeLinear)
            .attr('visibility', 'visible')
            .attr('points', (d, i) => {
                return this.ellipseTrans(d.line[axisType].ellipse).join(' ');
            })
            .attr('class', (d, i) => {
                return `polygon-pca${i} polygon-pca`;
            })
            .attr('fill', (d, i) => {
                return valueArr[chartColor][i % valueArr[chartColor].length];
            })
            .attr('fill-opacity', opacity)
            .attr('stroke', (d, i) => {
                return valueArr[chartColor][i % valueArr[chartColor].length];
            })
            .style('stroke-dasharray', lineShape);
        eEnter
            .append('polygon')
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .attr('points', (d, i) => {
                return this.ellipseTrans(d.line[axisType].ellipse).join(' ');
            })
            .attr('class', (d, i) => {
                return `polygon-pca${i} polygon-pca`;
            })
            .attr('fill', (d, i) => {
                return valueArr[chartColor][i % valueArr[chartColor].length];
            })
            .attr('fill-opacity', opacity)
            .attr('stroke', (d, i) => {
                return valueArr[chartColor][i % valueArr[chartColor].length];
            })
            .attr('stroke-opacity', 0.6)
            .style('stroke-dasharray', lineShape)
            .attr('visibility', 'visible');
        eExit.remove();
    };

    lineData = (data, center, group) => {
        let arr = [];
        let arrData = JSON.parse(JSON.stringify(data));
        let centerData = JSON.parse(JSON.stringify(center));
        arrData.forEach((item, i) => {
            arr.push({
                data: item,
                group: group,
                center: centerData[0],
            });
        });
        return arr;
    };

    // 连线
    lineFn = () => {
        d3.selectAll('.subline-pca').attr('visibility', 'hidden');
        const {
            lineAdd,
            endIndex,
            chartColor,
            startIndex,
            checkedArr,
            groupIndex,
            initialData,
        } = this.state;
        if (!lineAdd || !checkedArr[1].checked) return;
        let lUpdate = d3
            .select('.line-pca')
            .attr('visible', 'true')
            .selectAll('.line-g-pca')
            .data(initialData);
        let lEnter = lUpdate.enter();
        let lExit = lUpdate.exit();
        let lUpdateChild = lUpdate
            .selectAll('.subline-pca')
            .data((d, i) => this.lineData(d.data, d.center, d.group));
        let lEnterChild = lUpdateChild.enter();
        let lExitChild = lUpdateChild.exit();
        lUpdateChild
            .transition()
            .duration(300)
            .ease(d3.easeLinear)
            .attr('visibility', checkedArr[1].checked ? 'visible' : 'hidden')
            .attr('class', (d, i) => {
                return `subline-pca${groupIndex[d.group]} subline-pca`;
            })
            .attr('stroke', (d, i) => {
                return valueArr[chartColor][
                    groupIndex[d.group] % valueArr[chartColor].length
                ];
            })
            .attr('x1', (d, i) => {
                return this.xScale(d.center[startIndex]) + padding.left;
            })
            .attr('y1', (d, i) => {
                return this.yScale(d.center[endIndex]) + padding.top;
            })
            .attr('x2', (d) => {
                return (
                    this.xScale(Number(d.data[startIndex + 1])) + padding.left
                );
            })
            .attr('y2', (d) => {
                return this.yScale(Number(d.data[endIndex + 1])) + padding.top;
            });

        lEnterChild
            .append('line')
            .transition()
            .duration(500)
            .ease(d3.easeLinear)
            .attr('x1', (d, i) => {
                return this.xScale(d.center[startIndex]) + padding.left;
            })
            .attr('y1', (d, i) => {
                return this.yScale(d.center[endIndex]) + padding.top;
            })
            .attr('x2', (d) => {
                return (
                    this.xScale(Number(d.data[startIndex + 1])) + padding.left
                );
            })
            .attr('y2', (d) => {
                return this.yScale(Number(d.data[endIndex + 1])) + padding.top;
            })
            .attr('visibility', checkedArr[1].checked ? 'visible' : 'hidden')
            .attr('class', (d, i) => {
                return `subline-pca${groupIndex[d.group]} subline-pca`;
            })
            .attr('stroke', (d, i) => {
                return valueArr[chartColor][
                    groupIndex[d.group] % valueArr[chartColor].length
                ];
            })
            .attr('stroke-opacity', 0.3);
        lEnter
            .append('g')
            .attr('class', (d, i) => `line-g-pca${i} line-g-pca`)
            .selectAll('line')
            .data((d, i) => this.lineData(d.data, d.center, d.group))
            .enter()
            .append('line')
            .transition()
            .duration(500)
            .ease(d3.easeLinear)
            .attr('x1', (d, i) => {
                return this.xScale(d.center[startIndex]) + padding.left;
            })
            .attr('y1', (d, i) => {
                return this.yScale(d.center[endIndex]) + padding.top;
            })
            .attr('x2', (d) => {
                return (
                    this.xScale(Number(d.data[startIndex + 1])) + padding.left
                );
            })
            .attr('y2', (d) => {
                return this.yScale(Number(d.data[endIndex + 1])) + padding.top;
            })
            .attr('visibility', checkedArr[1].checked ? 'visible' : 'hidden')
            .attr('class', (d, i) => {
                return `subline-pca${groupIndex[d.group]} subline-pca`;
            })
            .attr('stroke', (d, i) => {
                return valueArr[chartColor][
                    groupIndex[d.group] % valueArr[chartColor].length
                ];
            })
            .attr('stroke-opacity', 0.3);
        lExit.remove();
        lExitChild.remove();
    };

    // 画外围连线
    hullFn = () => {
        d3.selectAll('.subhull-pca').attr('visibility', 'hidden');
        let {
            initialData,
            chartColor,
            chartType,
            axisType,
            lineShape,
            iconArr,
            opacity,
        } = this.state;
        if (chartType === 'one' || !iconArr[1].checked) return;
        this.legendChild();
        d3.selectAll('.subsymbol-pca').attr('visibility', 'visible');
        d3.select('.ellipse-pca')
            .attr('visible', 'false')
            .selectAll('.polygon-pca')
            .attr('visibility', 'hidden');

        let hUpdate = d3
            .select('.hull-pca')
            .attr('visible', 'true')
            .selectAll('.subhull-pca')
            .data(initialData);
        let hEnter = hUpdate.enter();
        let hExit = hUpdate.exit();
        hUpdate
            .transition()
            .duration(300)
            .ease(d3.easeLinear)
            .attr('visibility', 'visible')
            .attr('points', (d, i) => {
                return this.ellipseTrans(d.line[axisType].hull).join(' ');
            })
            .attr('class', (d, i) => {
                return `subhull-pca${i} subhull-pca`;
            })
            .attr('fill', (d, i) => {
                return valueArr[chartColor][i % valueArr[chartColor].length];
            })
            .attr('fill-opacity', opacity)
            .attr('stroke', (d, i) => {
                return valueArr[chartColor][i % valueArr[chartColor].length];
            })
            .style('stroke-dasharray', lineShape);
        hEnter
            .append('polygon')
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .attr('points', (d, i) => {
                return this.ellipseTrans(d.line[axisType].hull).join(' ');
            })
            .attr('class', (d, i) => {
                return `subhull-pca${i} subhull-pca`;
            })
            .attr('fill', (d, i) => {
                return valueArr[chartColor][i % valueArr[chartColor].length];
            })
            .attr('fill-opacity', opacity)
            .attr('stroke', (d, i) => {
                return valueArr[chartColor][i % valueArr[chartColor].length];
            })
            .attr('stroke-width', 1)
            .attr('stroke-opacity', 0.6)
            .attr('visibility', 'visible')
            .style('stroke-dasharray', lineShape);

        hExit.remove();
    };

    // 散点
    ellHullLine = () => {
        this.legendChild();
        d3.selectAll('.subsymbol-pca').attr('visibility', 'visible');
        d3.select('.ellipse-pca')
            .attr('visible', 'false')
            .selectAll('.polygon-pca')
            .attr('visibility', 'hidden');
        d3.select('.hull-pca')
            .attr('visible', 'false')
            .selectAll('.subhull-pca')
            .attr('visibility', 'hidden');
    };

    // 图例
    legendFn = () => {
        const { initialData, width, symbolObj, chartColor } = this.state;
        let update = d3
            .select('.legend-pca')
            .attr('transform', `translate(${width - 120}, ${padding.top + 7})`)
            .selectAll('.legend-pca-g')
            .data(initialData);
        let enter = update.enter();
        let exit = update.exit();
        update.attr('class', (d, i) => `legend-pca-g legend-pca-g${i}`);
        update
            .select('text')
            .attr('x', 6)
            .attr('y', 4)
            .text((d, i) => d.group)
            .attr('font-size', '12px');
        // .attr("dominant-baseline", "middle");
        update
            .select('path')
            .attr(
                'd',
                d3
                    .symbol()
                    .type((d, i) => {
                        return symbolIcon[symbolObj[d.group]];
                    })
                    .size(90)
            )
            .attr('class', (d, i) => {
                return `icon-pca${i} icon-pca`;
            })
            .attr('fill', (d, i) => {
                return valueArr[chartColor][i % valueArr[chartColor].length];
            });

        let enterBox = enter
            .append('g')
            .attr('class', (d, i) => `legend-pca-g legend-pca-g${i}`);
        enterBox
            .append('path')
            .attr(
                'd',
                d3
                    .symbol()
                    .type((d, i) => {
                        return symbolIcon[symbolObj[d.group]];
                    })
                    .size(90)
            )
            .attr('fill', (d, i) => {
                return valueArr[chartColor][i % valueArr[chartColor].length];
            })
            .attr('click', 'false')
            .attr('cursor', 'pointer')
            .attr('class', (d, i) => {
                return `icon-pca${i} icon-pca`;
            });
        enterBox
            .append('text')
            .attr('x', 6)
            .attr('y', 4)
            .text((d, i) => d.group)
            .attr('font-size', '12px')
            // .attr("dominant-baseline", "middle")
            .attr('fill', '#666')
            .attr('click', 'false')
            .attr('cursor', 'pointer')
            .attr('class', (d, i) => {
                return `text-pca${i} text-pca`;
            });
        exit.remove();

        let r =
            (!d3.select('.legend-pca-g path').empty() &&
                Math.ceil(
                    d3.select('.legend-pca-g path').node().getBBox().width / 2
                )) ||
            0;
        d3.selectAll('.legend-pca-g text').attr('x', r + 5);
        var sNumber = 0;
        var lArr = [];
        var sArr = [];
        var lHeight = 0;
        d3.selectAll('.legend-pca-g')._groups[0].forEach((item, index) => {
            lArr.push({
                width: item.getBBox().width,
                height: item.getBBox().height,
            });
        });
        lHeight = (lArr.length && lArr[0].height) || 0;
        sNumber = Math.floor(
            (this.state.height - padding.top - padding.bottom) / (lHeight + 2)
        );
        lArr.forEach((item, index) => {
            if (!sArr[Math.floor(index / sNumber)]) {
                sArr[Math.floor(index / sNumber)] = [];
            }
            sArr[Math.floor(index / sNumber)].push(item.width);
        });
        sArr.forEach((item, index) => {
            item.sort((a, b) => b - a);
        });
        d3.selectAll('.legend-pca-g').attr(
            'transform',
            (d, i) =>
                `translate(${widthSum(sArr, Math.floor(i / sNumber))}, ${
                    (i % sNumber) * (lHeight + 2)
                })`
        );
        let svgWidth =
            d3.select('.legend-pca').node().getBBox().width > 120
                ? (100 *
                      (width -
                          120 +
                          d3.select('.legend-pca').node().getBBox().width)) /
                      width +
                  '%'
                : '100%';
        d3.select('.svg-pca').attr('width', svgWidth);
    };

    symbolData = (data, type) => {
        let arrData = JSON.parse(JSON.stringify(data));
        let arr = [];
        arrData.forEach((item, i) => {
            arr.push({
                data: item,
                group: type,
            });
        });
        return arr;
    };

    // symbol符号
    symbolFn = () => {
        const {
            initialData,
            chartColor,
            groupIndex,
            startIndex,
            symbolObj,
            endIndex,
            nameObj,
            dotSize,
        } = this.state;
        let sUpdate = d3
            .select('.symbol-pca')
            .selectAll('.subsymbol-g-pca')
            .data(initialData);

        let sEnter = sUpdate.enter();
        let sExit = sUpdate.exit();
        let sUpdateChild = sUpdate
            .selectAll('.subsymbol-pca')
            .data((d, i) => this.symbolData(d.data, d.group));
        let sEnterChild = sUpdateChild.enter();
        let sExitChild = sUpdateChild.exit();

        sUpdateChild
            .attr(
                'd',
                d3
                    .symbol()
                    .type((d, i) => {
                        return symbolIcon[symbolObj[d.group]];
                    })
                    .size(realR[dotSize])
            )
            .attr('fill', (d, i) => {
                return valueArr[chartColor][
                    groupIndex[d.group] % valueArr[chartColor].length
                ];
            })
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .attr('class', (d, i) => {
                return `subsymbol-pca${groupIndex[d.group]} subsymbol-pca ${
                    d.group
                }`;
            })
            .attr('transform', (d, i) => {
                return (
                    'translate(' +
                    (this.xScale(Number(d.data[startIndex + 1])) +
                        padding.left) +
                    ', ' +
                    (this.yScale(Number(d.data[endIndex + 1])) + padding.top) +
                    ')'
                );
            });

        sEnterChild
            .append('path')
            .attr(
                'd',
                d3
                    .symbol()
                    .type((d, i) => {
                        return symbolIcon[symbolObj[d.group]];
                    })
                    .size(realR[dotSize])
            )
            .attr('color', (d, i) => {
                return valueArr[chartColor][
                    groupIndex[d.group] % valueArr[chartColor].length
                ];
            })
            .attr('group', (d) => d.data[0])
            .attr('fill', (d, i) => {
                return valueArr[chartColor][
                    groupIndex[d.group] % valueArr[chartColor].length
                ];
            })
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .attr('class', (d, i) => {
                return `subsymbol-pca${groupIndex[d.group]} subsymbol-pca ${
                    d.group
                }`;
            })
            .attr('transform', (d, i) => {
                return (
                    'translate(' +
                    (this.xScale(Number(d.data[startIndex + 1])) +
                        padding.left) +
                    ', ' +
                    (this.yScale(Number(d.data[endIndex + 1])) + padding.top) +
                    ')'
                );
            });

        let sTextUpdate = sUpdate
            .selectAll('.subsymbol-pca-txt')
            .data((d, i) => this.symbolData(d.data, d.group));

        let sTextEnter = sTextUpdate.enter();
        let sTextEixt = sTextUpdate.exit();

        sTextUpdate
            .text((d) => d.data[0])
            .attr('visibility', (d, i) => {
                return i < nameObj[d.group].len && nameObj[d.group].checked
                    ? 'visible'
                    : 'hidden';
            })
            .attr('class', (d, i) => {
                return i < nameObj[d.group].len
                    ? `subsymbol-pca-txt subsymbol-pca-txt-${d.group}`
                    : ' subsymbol-pca-txt';
            })
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .attr('transform', (d, i) => {
                return (
                    'translate(' +
                    (this.xScale(Number(d.data[startIndex + 1])) +
                        padding.left) +
                    ', ' +
                    (this.yScale(Number(d.data[endIndex + 1])) +
                        padding.top -
                        Number(dotSize) -
                        5) +
                    ')'
                );
            });
        sTextEnter
            .append('text')
            .attr('class', (d, i) => {
                return i < nameObj[d.group].len
                    ? `subsymbol-pca-txt subsymbol-pca-txt-${d.group}`
                    : ' subsymbol-pca-txt';
            })
            .text((d) => d.data[0])
            .attr('visibility', (d, i) => {
                return i < nameObj[d.group].len && nameObj[d.group].checked
                    ? 'visible'
                    : 'hidden';
            })
            .attr('font-size', 10)
            .attr('text-anchor', 'middle')
            .attr('domain-baseline', 'text-after-edge')
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .attr('transform', (d, i) => {
                return (
                    'translate(' +
                    (this.xScale(Number(d.data[startIndex + 1])) +
                        padding.left) +
                    ', ' +
                    (this.yScale(Number(d.data[endIndex + 1])) +
                        padding.top -
                        Number(dotSize) -
                        5) +
                    ')'
                );
            });

        let sEnterUpdate = sEnter.append('g').attr('class', (d, i) => {
            return `subsymbol-g-pca${i} subsymbol-g-pca`;
        });
        sEnterUpdate
            .selectAll('path')
            .data((d, i) => this.symbolData(d.data, d.group))
            .enter()
            .append('path')
            .attr(
                'd',
                d3
                    .symbol()
                    .type((d, i) => {
                        return symbolIcon[symbolObj[d.group]];
                    })
                    .size(realR[dotSize])
            )
            .attr('color', (d, i) => {
                return valueArr[chartColor][
                    groupIndex[d.group] % valueArr[chartColor].length
                ];
            })
            .attr('group', (d) => d.data[0])
            .attr('fill', (d, i) => {
                return valueArr[chartColor][
                    groupIndex[d.group] % valueArr[chartColor].length
                ];
            })
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .attr('class', (d, i) => {
                return `subsymbol-pca${groupIndex[d.group]} subsymbol-pca ${
                    d.group
                }`;
            })
            .attr('transform', (d, i) => {
                return (
                    'translate(' +
                    (this.xScale(Number(d.data[startIndex + 1])) +
                        padding.left) +
                    ', ' +
                    (this.yScale(Number(d.data[endIndex + 1])) + padding.top) +
                    ')'
                );
            });

        sEnterUpdate
            .selectAll('text')
            .data((d, i) => this.symbolData(d.data, d.group))
            .enter()
            .append('text')
            .attr('class', (d, i) => {
                return i < nameObj[d.group].len
                    ? `subsymbol-pca-txt subsymbol-pca-txt-${d.group}`
                    : ' subsymbol-pca-txt';
            })
            .text((d) => d.data[0])
            .attr('visibility', (d, i) => {
                return i < nameObj[d.group].len && nameObj[d.group].checked
                    ? 'visible'
                    : 'hidden';
            })
            .attr('font-size', 10)
            .attr('text-anchor', 'middle')
            .attr('domain-baseline', 'text-after-edge')
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .attr('transform', (d, i) => {
                return (
                    'translate(' +
                    (this.xScale(Number(d.data[startIndex + 1])) +
                        padding.left) +
                    ', ' +
                    (this.yScale(Number(d.data[endIndex + 1])) +
                        padding.top -
                        Number(dotSize) -
                        5) +
                    ')'
                );
            });

        sExit.remove();
        sExitChild.remove();
        sTextEixt.remove();
    };

    opacityChagne = (i) => {
        d3.selectAll('.polygon-pca').attr('opacity', 0.3);
        d3.selectAll('.subline-pca').attr('opacity', 0.3);
        d3.selectAll('.subsymbol-pca').attr('opacity', 0.3);
        d3.selectAll('.subhull-pca').attr('opacity', 0.3);
        d3.selectAll(`.polygon-pca${i}`).attr('opacity', 1);
        d3.selectAll(`.subline-pca${i}`).attr('opacity', 1);
        d3.selectAll(`.subsymbol-pca${i}`).attr('opacity', 1);
        d3.selectAll(`.subhull-pca${i}`).attr('opacity', 1);
    };
    opacityFn = () => {
        d3.selectAll('.polygon-pca').attr('opacity', 1);
        d3.selectAll('.subline-pca').attr('opacity', 1);
        d3.selectAll('.subsymbol-pca').attr('opacity', 1);
        d3.selectAll('.subhull-pca').attr('opacity', 1);
    };

    visibilityFn = (i, bool, d) => {
        const { chartColor, checkedArr, nameObj } = this.state;
        let ellipse =
            d3.select('.ellipse-pca').attr('visible') === 'true' ? true : false;
        let hull =
            d3.select('.hull-pca').attr('visible') === 'true' ? true : false;
        let line =
            d3.select('.line-pca').attr('visible') === 'true' ? true : false;
        d3.selectAll(`.text-pca${i}`)
            .attr('fill', `${bool ? '#ccc' : '#666'}`)
            .attr('click', bool);
        d3.selectAll(`.icon-pca${i}`)
            .attr(
                'fill',
                `${
                    bool
                        ? '#ccc'
                        : valueArr[chartColor][i % valueArr[chartColor].length]
                }`
            )
            .attr('click', bool);
        d3.selectAll(`.polygon-pca${i}`).attr(
            'visibility',
            `${ellipse ? (bool ? 'hidden' : 'visible') : 'hidden'}`
        );
        d3.selectAll(`.subhull-pca${i}`).attr(
            'visibility',
            `${hull ? (bool ? 'hidden' : 'visible') : 'hidden'}`
        );

        d3.selectAll(`.subline-pca${i}`).attr(
            'visibility',
            `${
                line
                    ? bool
                        ? 'hidden'
                        : checkedArr[1].checked
                        ? 'visible'
                        : 'hidden'
                    : 'hidden'
            }`
        );
        d3.selectAll(`.subsymbol-pca${i}`).attr(
            'visibility',
            `${bool ? 'hidden' : 'visible'}`
        );

        d3.selectAll(`.subsymbol-pca-txt-${d.group}`).attr(
            'visibility',
            bool ? 'hidden' : 'visible'
        );
        nameObj[d.group].checked = !bool;
        this.setState({
            nameObj,
        });
    };

    // 网格线X轴、网格线Y轴
    gridXY = () => {
        let { width, height, checkedArr } = this.state;
        d3.selectAll('.x-grid-pca').remove();
        d3.selectAll('.y-grid-pca').remove();
        // 网格线X轴
        d3.selectAll('.xAxis-pca .tick')
            .append('line')
            .attr('class', 'x-grid-pca')
            .attr('x1', 0)
            .attr('y1', 0)
            .attr('x2', 0)
            .attr('y2', -(height - padding.top - padding.bottom))
            .attr('stroke', 'rgba(0, 0, 0, 0.2)')
            .attr('stroke-width', 1)
            .attr('visibility', checkedArr[0].checked ? 'visible' : 'hidden')
            .style('stroke-dasharray', '5 5');
        // 网格线Y轴
        d3.selectAll('.yAxis-pca .tick')
            .append('line')
            .attr('class', 'y-grid-pca')
            .attr('x1', 0)
            .attr('y1', -0.12)
            .attr('x2', width - padding.left - padding.right)
            .attr('y2', 0)
            .attr('stroke', 'rgba(0, 0, 0, 0.2)')
            .attr('stroke-width', 1)
            .attr('visibility', checkedArr[0].checked ? 'visible' : 'hidden')
            .style('stroke-dasharray', '5 5');
    };

    // X轴、Y轴外围线
    lineOuter = () => {
        const { checkedArr } = this.state;
        // X轴的最外线
        let lineXAxis = d3
            .select('.svg-pca')
            .append('g')
            .attr('class', 'line-xAxis-pca');
        // Y轴的最外线
        let lineYAxis = d3
            .select('.svg-pca')
            .append('g')
            .attr('class', 'line-yAxis-pca');
        lineXAxis
            .append('line')
            .attr('x1', this.xScale(this.xDomain[0]) + padding.left)
            .attr('y1', this.yScale(this.yDomain[1]) + padding.top)
            .attr('x2', this.xScale(this.xDomain[1]) + padding.left)
            .attr('y2', this.yScale(this.yDomain[1]) + padding.top)
            .attr('stroke', 'rgba(0, 0, 0, 0.2)')
            .attr('stroke-width', 1)
            .attr(
                'visibility',
                `${
                    checkedArr[0].checked || checkedArr[2].checked
                        ? 'hidden'
                        : 'hidden'
                }`
            );

        lineYAxis
            .append('line')
            .attr('x1', this.xScale(this.xDomain[1]) + padding.left)
            .attr('y1', this.yScale(this.yDomain[0]) + padding.top)
            .attr('x2', this.xScale(this.xDomain[1]) + padding.left)
            .attr('y2', this.yScale(this.yDomain[1]) + padding.top)
            .attr('stroke', 'rgba(0, 0, 0, 0.2)')
            .attr('stroke-width', 1)
            .attr(
                'visibility',
                `${
                    checkedArr[0].checked || checkedArr[2].checked
                        ? 'hidden'
                        : 'hidden'
                }`
            );
    };

    // X轴、Y轴零点线
    lineCenter = () => {
        // X轴的零点
        let lineXAxisCenter = d3
            .select('.svg-pca')
            .append('g')
            .attr('class', 'line-xcenter-pca');
        // Y轴的零点
        let lineYAxisCenter = d3
            .select('.svg-pca')
            .append('g')
            .attr('class', 'line-ycenter-pca');
        lineXAxisCenter
            .append('line')
            .attr('x1', this.xScale(this.xDomain[0]) + padding.left)
            .attr('y1', this.yScale(0) + padding.top)
            .attr('x2', this.xScale(this.xDomain[1]) + padding.left)
            .attr('y2', this.yScale(0) + padding.top)
            .attr('stroke', 'rgba(0, 0, 0, 0.4)')
            .attr('stroke-width', 1)
            // .style("stroke-dasharray", "5 5")
            .attr('visibility', 'hidden');

        lineYAxisCenter
            .append('line')
            .attr('x1', this.xScale(0) + padding.left)
            .attr('y1', this.yScale(this.yDomain[0]) + padding.top)
            .attr('x2', this.xScale(0) + padding.left)
            .attr('y2', this.yScale(this.yDomain[1]) + padding.top)
            .attr('stroke', 'rgba(0, 0, 0, 0.4)')
            .attr('stroke-width', 1)
            // .style("stroke-dasharray", "5 5")
            .attr('visibility', 'hidden');
    };

    // X轴坐标样式
    xAxisStyle = () => {
        const { x_text_color, x_text_size, x_text_font } = this.state;
        d3.selectAll('.xAxis-pca text')
            .attr('fill', x_text_color)
            .attr('font-size', x_text_size)
            .attr('font-family', x_text_font);
        // .attr("transform", "rotate(30, 0, 13) ")
        // .attr("text-anchor", "start");
    };

    // Y轴坐标样式
    yAxisStyle = () => {
        const { y_text_color, y_text_size, y_text_font } = this.state;
        d3.selectAll('.yAxis-pca text')
            .attr('fill', y_text_color)
            .attr('font-size', y_text_size)
            .attr('font-family', y_text_font);
    };

    // 主题标题
    themeTitle = () => {
        const {
            width,
            main_title,
            main_title_color,
            main_title_size,
            main_title_font,
        } = this.state;
        let themeTitle = d3
            .select('.svg-pca')
            .append('g')
            .attr('class', 't-title-pca');
        themeTitle
            .append('text')
            .text(`${main_title}`)
            .attr(
                'x',
                (width - padding.left - padding.right) / 2 + padding.left
            )
            .attr('y', 40)
            .attr('text-anchor', 'middle')
            .attr('fill', `${main_title_color}`)
            .attr('font-size', `${main_title_size}`)
            .attr('font-family', `${main_title_font}`);
    };

    // X轴标题
    xAxisTitle = () => {
        const {
            width,
            height,
            varArr,
            x_title,
            startIndex,
            x_title_size,
            x_title_font,
            x_title_color,
        } = this.state;
        let xAxisTitle = d3
            .select('.svg-pca')
            .append('g')
            .attr('class', 'x-title-pca');
        xAxisTitle
            .append('text')
            .text(`${x_title} [${varArr[startIndex]}%]`)
            .attr(
                'x',
                (width - padding.left - padding.right) / 2 + padding.left
            )
            .attr('y', `${height - 10}`)
            .attr('text-anchor', 'middle')
            .attr('fill', `${x_title_color}`)
            .attr('font-size', `${x_title_size}`)
            .attr('font-family', `${x_title_font}`);
    };

    // Y轴标题
    yAxisTitle = () => {
        const {
            varArr,
            height,
            y_title,
            endIndex,
            y_title_size,
            y_title_font,
            y_title_color,
        } = this.state;
        let yAxisTitle = d3
            .select('.svg-pca')
            .append('g')
            .attr('class', 'y-title-pca');
        yAxisTitle
            .append('text')
            .text(`${y_title} [${varArr[endIndex]}%]`)
            .attr('x', -height / 2)
            .attr('y', '20')
            .attr('dominant-baseline', 'middle')
            .attr('text-anchor', 'middle')
            .attr('transform', 'rotate(-90)')
            .attr('fill', `${y_title_color}`)
            .attr('font-size', `${y_title_size}`)
            .attr('font-family', `${y_title_font}`);
    };

    // symbol、legend的mouse、click
    mouseClick = () => {
        const { startIndex, endIndex, dotSize, symbolObj } = this.state;
        let _this = this;
        d3.selectAll('.symbol-pca path')
            .on('mouseover', function (d, i) {
                d3.select(this).attr(
                    'd',
                    d3
                        .symbol()
                        .size(hoverR[dotSize])
                        .type((d, i) => {
                            return symbolIcon[symbolObj[d.group]];
                        })
                );
                d3.select('.svgtooltip')
                    .html(
                        `<div>X轴：${d.data[startIndex + 1]}</div><div>Y轴：${
                            d.data[endIndex + 1]
                        }</div><div>
             group: ${d.group}</div><div>sample: ${d.data[0]}</div>`
                    )
                    .style('left', `${d3.event.pageX + 15}px`)
                    .style('top', `${d3.event.pageY - 27}px`)
                    .style('background', 'rgba(255, 255,  255, .8)')
                    .style('visibility', 'visible')
                    .style('border-color', d3.select(this).attr('color'));
            })
            .on('mouseout', function (d, i) {
                d3.select(this).attr(
                    'd',
                    d3
                        .symbol()
                        .size(realR[dotSize])
                        .type((d, i) => {
                            return symbolIcon[symbolObj[d.group]];
                        })
                );
                d3.select('.svgtooltip').style('visibility', 'hidden');
            });

        d3.selectAll('.legend-pca .icon-pca')
            .on('mouseover', function (d, i) {
                d3.select(`.text-pca${i}`)
                    .attr('fill', '#000')
                    .style('font-weight', 'bold');
                _this.opacityChagne(i);
            })
            .on('mouseout', function (d, i) {
                d3.select(`.text-pca${i}`)
                    .attr('fill', '#666')
                    .style('font-weight', 'normal');
                _this.opacityFn();
            });
        d3.selectAll('.legend-pca .text-pca')
            .on('mouseover', function (d, i) {
                d3.select(this)
                    .attr('fill', '#000')
                    .style('font-weight', 'bold');
                _this.opacityChagne(i);
            })
            .on('mouseout', function (d, i) {
                d3.select(this)
                    .attr('fill', '#666')
                    .style('font-weight', 'normal');
                _this.opacityFn();
            });

        d3.selectAll('.legend-pca text').on('click', function (d, i) {
            var bool =
                d3.selectAll(`.text-pca${i}`).attr('click') === 'false'
                    ? true
                    : false;
            _this.visibilityFn(i, bool, d);
        });
        d3.selectAll('.legend-pca .icon-pca').on('click', function (d, i) {
            var bool =
                d3.selectAll(`.text-pca${i}`).attr('click') === 'false'
                    ? true
                    : false;
            _this.visibilityFn(i, bool, d);
        });
    };

    // 更新绘图
    chartUpdate = () => {
        let {
            width,
            height,
            varArr,
            selectX,
            selectY,
            x_title,
            y_title,
            endIndex,
            startIndex,
            checkedArr,
            main_title,
            initialData,
            x_title_font,
            y_title_font,
            x_title_size,
            y_title_size,
            x_title_color,
            y_title_color,
            main_title_size,
            main_title_font,
            main_title_color,
        } = this.state;
        if (!initialData.length) return;
        d3.select('.symbol-pca').attr('opacity', 1);
        d3.select('.legend-pca').attr('opacity', 1);
        d3.select('.line-pca').attr('opacity', 1);
        d3.select('.hull-pca').attr('opacity', 1);
        d3.select('.ellipse-pca').attr('opacity', 1);
        this.processData();
        // 画X轴
        d3.select('.xAxis-pca')
            .attr(
                'transform',
                'translate(' +
                    padding.left +
                    ', ' +
                    (height - padding.top) +
                    ')'
            )
            .call(this.xAxis);
        // 画Y轴
        d3.select('.yAxis-pca')
            .attr('class', 'yAxis-pca')
            .attr(
                'transform',
                'translate(' + padding.left + ', ' + padding.top + ')'
            )
            .call(this.yAxis);
        // 主题
        d3.select('.t-title-pca text')
            .text(`${main_title}`)
            .attr(
                'x',
                (width - padding.left - padding.right) / 2 + padding.left
            )
            .attr('y', 40)
            .attr('text-anchor', 'middle')
            .attr('fill', `${main_title_color}`)
            .attr('font-size', `${main_title_size}`)
            .attr('font-family', `${main_title_font}`);

        // X、Y title
        d3.select('.x-title-pca text')
            .text(
                `${xyThreeArr.indexOf(x_title) !== -1 ? selectX : x_title} [${
                    varArr[startIndex]
                }%]`
            )
            .attr(
                'x',
                (width - padding.left - padding.right) / 2 + padding.left
            )
            .attr('y', `${height - 10}`)
            .attr('text-anchor', 'middle')
            .attr('fill', `${x_title_color}`)
            .attr('font-size', `${x_title_size}`)
            .attr('font-family', `${x_title_font}`);

        d3.select('.y-title-pca text')
            .text(
                `${xyThreeArr.indexOf(y_title) !== -1 ? selectY : y_title} [${
                    varArr[endIndex]
                }%]`
            )
            .attr('x', -height / 2)
            .attr('y', '20')
            .attr('dominant-baseline', 'middle')
            .attr('text-anchor', 'middle')
            .attr('transform', 'rotate(-90)')
            .attr('fill', `${y_title_color}`)
            .attr('font-size', `${y_title_size}`)
            .attr('font-family', `${y_title_font}`);

        d3.select('.line-xcenter-pca line')
            .attr('x1', this.xScale(this.xDomain[0]) + padding.left)
            .attr('y1', this.yScale(0) + padding.top)
            .attr('x2', this.xScale(this.xDomain[1]) + padding.left)
            .attr('y2', this.yScale(0) + padding.top)
            .attr('visibility', checkedArr[2].checked ? 'visible' : 'hidden');

        d3.select('.line-ycenter-pca line')
            .attr('x1', this.xScale(0) + padding.left)
            .attr('y1', this.yScale(this.yDomain[0]) + padding.top)
            .attr('x2', this.xScale(0) + padding.left)
            .attr('y2', this.yScale(this.yDomain[1]) + padding.top)
            .attr('visibility', checkedArr[2].checked ? 'visible' : 'hidden');

        this.xAxisStyle();
        this.yAxisStyle();
        this.legendFn();
        this.ellipseFn();
        this.lineFn();
        this.hullFn();
        this.ellHullLine();
        this.symbolFn();
        this.mouseClick();
        this.gridXY();
    };

    // 画图
    drawPCA = () => {
        let { initialData, height } = this.state;
        if (!initialData.length) return;
        let container = d3.select('#pc-img-box-svg');
        let svg = container
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('class', 'svg-pca')
            .attr('id', 'svg-pca');
        this.processData();
        // 画X轴
        svg.append('g')
            .attr('class', 'xAxis-pca')
            .attr(
                'transform',
                'translate(' +
                    padding.left +
                    ', ' +
                    (height - padding.top) +
                    ')'
            )
            .call(this.xAxis);

        // 画Y轴
        svg.append('g')
            .attr('class', 'yAxis-pca')
            .attr(
                'transform',
                'translate(' + padding.left + ', ' + padding.top + ')'
            )
            .call(this.yAxis);

        this.gridXY();
        // this.lineOuter();
        this.lineCenter();

        // 椭圆
        let ellipse = svg
            .append('g')
            .attr('class', 'ellipse-pca')
            .attr('visible', 'false');
        // .attr("fill-opacity", 0);

        // 外围连线
        let hull = svg
            .append('g')
            .attr('class', 'hull-pca')
            .attr('visible', 'false');

        // 线段
        let line = svg
            .append('g')
            .attr('class', 'line-pca')
            .attr('visible', 'false');

        // 画圈
        let symbol = svg.append('g').attr('class', 'symbol-pca');

        // 提示信息
        let tooltip = d3
            .select('body')
            .append('div')
            .attr('class', 'svgtooltip')
            .style('visibility', 'hidden');

        // 图例
        let legend = svg.append('g').attr('class', 'legend-pca');
        this.legendFn();
        this.symbolFn();
        this.xAxisStyle();
        this.yAxisStyle();
        this.xAxisTitle();
        this.yAxisTitle();
        this.themeTitle();

        // // symbol mouseover、mouseout
        this.mouseClick();
    };

    // 右侧图表数据、图表调整
    tabFn = (index) => {
        this.setState({
            tab: index,
        });
    };

    selectChange = (value, type, panel, subType) => {
        const {
            symbolObj,
            groupClass,
            symbolClass,
            initialData,
            legendClass,
            selectLeftArr,
            selectLeftValue,
        } = this.state;
        let obj = {};
        let tTitle = d3.select('.t-title-pca text');
        let xTitle = d3.select('.x-title-pca text');
        let yTitle = d3.select('.y-title-pca text');
        let xStyle = d3.selectAll('.xAxis-pca text');
        let yStyle = d3.selectAll('.yAxis-pca text');
        if (type === 'chartColor') {
            obj[type] = value;
            initialData.forEach((item, index) => {
                d3.selectAll(`.polygon-pca${index}`)
                    .attr(
                        'fill',
                        `${valueArr[value][index % valueArr[value].length]}`
                    )
                    .attr(
                        'stroke',
                        `${valueArr[value][index % valueArr[value].length]}`
                    );

                d3.selectAll(`.subhull-pca${index}`)
                    .attr(
                        'fill',
                        `${valueArr[value][index % valueArr[value].length]}`
                    )
                    .attr(
                        'stroke',
                        `${valueArr[value][index % valueArr[value].length]}`
                    );

                d3.selectAll(`.subline-pca${index}`).attr(
                    'stroke',
                    `${valueArr[value][index % valueArr[value].length]}`
                );

                d3.selectAll(`.subsymbol-pca${index}`)
                    .attr(
                        'fill',
                        `${valueArr[value][index % valueArr[value].length]}`
                    )
                    .attr(
                        'color',
                        `${valueArr[value][index % valueArr[value].length]}`
                    );

                d3.selectAll(`.icon-pca${index}`).attr(
                    'fill',
                    `${valueArr[value][index % valueArr[value].length]}`
                );
            });
        } else if (type === 'selectLeftValue') {
            let index = selectLeftArr.findIndex(
                (item, index) => item.value === value
            );
            obj = {
                groupClass: value,
                symbolClass: legendClass[value],
                selectLeftValue: selectLeftArr[index].name,
                selectRightValue: selectLeftArr[index].type,
            };
        } else if (type === 'selectRightValue') {
            d3.selectAll(groupClass).attr(
                'd',
                d3.symbol().type(symbolIcon[value])
            );
            d3.selectAll(symbolClass).attr(
                'd',
                d3.symbol().type(symbolIcon[value])
            );
            symbolObj[selectLeftValue] = value;
            // symbolObj[selectLeftValue] = symbolIcon[value];
            let index = selectLeftArr.findIndex(
                (item, index) => item.name === selectLeftValue
            );
            selectLeftArr[index].type = value;
            obj = {
                symbolObj,
                [type]: value,
                selectLeftArr,
            };
        }
        // else if (type === "opacity") {
        //   obj[type] = value;
        //   d3.selectAll(".hull-pca polygon").attr("fill-opacity", value);
        //   d3.selectAll(".ellipse-pca polygon").attr("fill-opacity", value);
        // }
        else if (panel === 'theme') {
            if (type === 'family') {
                obj['main_title_font'] = value;
                tTitle.attr('font-family', value);
            } else {
                obj['main_title_size'] = value;
                tTitle.attr('font-size', value);
            }
        } else if (panel === 'xAxis') {
            if (subType === 'title') {
                if (type === 'family') {
                    obj['x_title_font'] = value;
                    xTitle.attr('font-family', value);
                } else {
                    obj['x_title_size'] = value;
                    xTitle.attr('font-size', value);
                }
            } else {
                if (type === 'family') {
                    obj['x_text_font'] = value;
                    xStyle.attr('font-family', value);
                } else {
                    obj['x_text_size'] = value;
                    xStyle.attr('font-size', value);
                }
            }
        } else if (panel === 'yAxis') {
            if (subType === 'title') {
                if (type === 'family') {
                    obj['y_title_font'] = value;
                    yTitle.attr('font-family', value);
                } else {
                    obj['y_title_size'] = value;
                    yTitle.attr('font-size', value);
                }
            } else {
                if (type === 'family') {
                    obj['y_text_font'] = value;
                    yStyle.attr('font-family', value);
                } else {
                    obj['y_text_size'] = value;
                    yStyle.attr('font-size', value);
                }
            }
        }
        this.setState(obj, () => {
            this.updateFn();
        });
    };

    // 参数调整
    selectOtherChange = (value, type) => {
        let obj = {};
        const { selectX, selectY, x_title, y_title } = this.state;
        if (type === 'selectX') {
            if (value === selectY) {
                message.warn('X轴不能和Y轴的值相同！');
                return;
            }
            obj = {
                [type]: value,
                axisType: value + '_' + selectY,
                startIndex: value === 'PC1' ? 0 : value === 'PC2' ? 1 : 2,
                x_title: xyThreeArr.indexOf(x_title) !== -1 ? value : x_title,
            };
        } else if (type === 'selectY') {
            if (value === selectX) {
                message.warn('Y轴不能和X轴的值相同！');
                return;
            }
            obj = {
                [type]: value,
                axisType: selectX + '_' + value,
                endIndex: value === 'PC1' ? 0 : value === 'PC2' ? 1 : 2,
                y_title: xyThreeArr.indexOf(y_title) !== -1 ? value : y_title,
            };
        } else {
            obj[type] = value;
        }
        this.setState(obj, () => {
            this.chartUpdate();
            this.updateFn();
        });
    };

    // 图表样式
    checkboxChartChange = (checked, index) => {
        let { checkedArr, initialData } = this.state;
        checkedArr[index].checked = checked;
        if (!index) {
            d3.selectAll('.x-grid-pca').attr(
                'visibility',
                checked ? 'visible' : 'hidden'
            );
            d3.selectAll('.y-grid-pca').attr(
                'visibility',
                checked ? 'visible' : 'hidden'
            );
        } else if (index === 1) {
            if (checked) {
                this.lineFn();
            } else {
                d3.select('.line-pca')
                    .attr('visible', 'false')
                    .selectAll('.subline-pca')
                    .attr('visibility', 'hidden');
            }
        } else if (index === 2) {
            if (this.yDomain[0] <= 0 && this.yDomain[1] >= 0) {
                d3.select('.line-xcenter-pca line').attr(
                    'visibility',
                    checked ? 'visible' : 'hidden'
                );
            }
            if (this.xDomain[0] <= 0 && this.xDomain[1] >= 0) {
                d3.select('.line-ycenter-pca line').attr(
                    'visibility',
                    checked ? 'visible' : 'hidden'
                );
            }
        }

        this.setState(
            {
                checkedArr,
            },
            () => {
                if (index === 3) {
                    this.chartUpdate();
                }
                this.updateFn();
            }
        );
    };

    checkedAllChange = (e) => {
        let { groupcheckedArr, initialData, immutableData, groupIndex } =
            this.state;
        groupIndex = {};
        if (e.target.checked) {
            initialData = JSON.parse(JSON.stringify(immutableData));
        } else {
            initialData = [];
            d3.select('.line-pca').attr('opacity', 0);
            d3.select('.hull-pca').attr('opacity', 0);
            d3.select('.symbol-pca').attr('opacity', 0);
            d3.select('.legend-pca').attr('opacity', 0);
            d3.select('.ellipse-pca').attr('opacity', 0);
        }
        groupcheckedArr.forEach((item, index) => {
            groupcheckedArr[index].checked = e.target.checked;
            if (e.target.checked) {
                groupIndex[item.name] = index;
            }
        });
        this.setState(
            {
                groupIndex,
                initialData,
                groupcheckedArr,
                indeterminate: false,
                checkedAll: e.target.checked,
            },
            () => {
                if (initialData.length) {
                    this.chartUpdate();
                    this.updateFn();
                }
            }
        );
    };

    checkedChange = (e, name, index) => {
        let initialData = [];
        let {
            groupcheckedArr,
            immutableData,
            groupIndex,
            groupClass,
            symbolClass,
            legendClass,
            selectLeftArr,
            selectLeftValue,
        } = this.state;
        groupIndex = {};
        legendClass = {};
        groupcheckedArr[index].checked = e.target.checked;
        let arr = groupcheckedArr.filter(
            (item, index) => item.checked === true
        );
        arr.forEach((item, i) => {
            groupIndex[item.name] = i;
        });

        selectLeftArr.forEach((item, i) => {
            let index = arr.findIndex((subItem) => subItem.name === item.name);
            let classIndex = index === -1 ? i + selectLeftArr.length : index;
            let groupKey = `.subsymbol-pca${classIndex}`;
            let symbolKey = `.icon-pca${classIndex}`;
            item.value = groupKey;
            legendClass[groupKey] = symbolKey;
            if (item.name === selectLeftValue) {
                groupClass = groupKey;
                symbolClass = symbolKey;
            }
        });
        groupcheckedArr.forEach((item, i) => {
            if (groupcheckedArr[i].checked) {
                initialData.push(immutableData[i]);
            }
        });

        this.setState(
            {
                groupClass,
                symbolClass,
                groupIndex,
                initialData,
                selectLeftArr,
                legendClass,
                checkedAll: arr.length === groupcheckedArr.length,
                indeterminate: !(
                    arr.length === groupcheckedArr.length || !arr.length
                ),
            },
            () => {
                if (!arr.length) {
                    d3.select('.symbol-pca').attr('opacity', 0);
                    d3.select('.legend-pca').attr('opacity', 0);
                    d3.select('.line-pca').attr('opacity', 0);
                    d3.select('.hull-pca').attr('opacity', 0);
                    d3.select('.ellipse-pca').attr('opacity', 0);
                } else {
                    this.chartUpdate();
                }
                this.updateFn();
            }
        );
    };

    topChange = (value) => {
        const { topArr } = this.state;
        let index = topArr.findIndex((item, i) => item.name === value);
        this.setState(
            {
                topValue: value,
                bottomValue: topArr[index].input,
                placeholder: topArr[index].placeholder,
            },
            () => {
                this.updateFn();
            }
        );
    };
    bottomChange = (e) => {
        const { topArr, topValue, nameObj } = this.state;
        if (!numRe.test(e.target.value)) return;
        let index = topArr.findIndex((item, i) => item.name === topValue);
        topArr[index].input = e.target.value;
        nameObj[topValue].len = e.target.value;
        for (let key in nameObj) {
            nameObj[key].checked = true;
        }
        this.setState(
            {
                topArr,
                nameObj,
                bottomValue: e.target.value,
            },
            () => {
                this.chartUpdate();
                this.updateFn();
            }
        );
    };

    // 图表类型
    selectChart = (index) => {
        const { iconArr, chartType } = this.state;
        if (
            (chartType === 'one' && index !== 0) ||
            (chartType === 'two' && index === 2)
        )
            return;
        iconArr.forEach((item, i) => {
            iconArr[i].checked = false;
        });
        iconArr[index].checked = true;
        this.setState(
            {
                iconArr,
            },
            () => {
                this.chartUpdate();
                this.updateFn();
            }
        );
    };

    // 输入框
    inputChange = (value, type) => {
        clearTimeout(timerInput);
        const { varArr, startIndex, endIndex } = this.state;
        if (type === 'main_title') {
            d3.select('.t-title-pca text').text(value);
        } else if (type === 'x_title') {
            d3.select('.x-title-pca text').text(
                `${value} [${varArr[startIndex]}%]`
            );
        } else if (type === 'y_title') {
            d3.select('.y-title-pca text').text(
                `${value} [${varArr[endIndex]}%]`
            );
        } else if (type === 'opacity') {
            d3.selectAll('.hull-pca polygon').attr('fill-opacity', value);
            d3.selectAll('.ellipse-pca polygon').attr('fill-opacity', value);
        }
        this.setState(
            {
                [type]: value,
            },
            () => {
                timerInput = setTimeout(this.updateFn, 1000);
            }
        );
    };

    // 图表展开折叠
    collapseChange = (key) => {
        if (key.includes('themeSet')) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    '#theme-set-title-color',
                    'themeSet',
                    'main_title_color'
                );
            });
        }
        if (key.includes('xAxisSet')) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    '#xAxis-set-title-color',
                    'xAxisSet',
                    'x_title_color'
                );
                this.bindColpickMethods(
                    '#xAxis-set-text-color',
                    'xAxisSet',
                    'x_text_color'
                );
            });
        }
        if (key.includes('yAxisSet')) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    '#yAxis-set-title-color',
                    'yAxisSet',
                    'y_title_color'
                );
                this.bindColpickMethods(
                    '#yAxis-set-text-color',
                    'yAxisSet',
                    'y_text_color'
                );
            });
        }
    };

    bindColpickMethods = (type, obj_name, name) => {
        const obj = this.state;
        $(type).colpick({
            layout: 'rgbhex',
            livePreview: true,
            color: obj[name],
            onSubmit: (hsb, hex, rgb, el) => {
                if (obj_name === 'themeSet') {
                    d3.select('.t-title-pca text').attr('fill', `#${hex}`);
                } else if (obj_name === 'xAxisSet') {
                    if (name === 'x_title_color') {
                        d3.select('.x-title-pca text').attr('fill', `#${hex}`);
                    } else {
                        d3.selectAll('.xAxis-pca text').attr('fill', `#${hex}`);
                    }
                } else if (obj_name === 'yAxisSet') {
                    if (name === 'y_title_color') {
                        d3.select('.y-title-pca text').attr('fill', `#${hex}`);
                    } else {
                        d3.selectAll('.yAxis-pca text').attr('fill', `#${hex}`);
                    }
                }
                this.setState(
                    {
                        [name]: '#' + hex,
                    },
                    () => {
                        this.updateFn();
                    }
                );
                $(el).colpickHide();
            },
        });
    };

    // 保存参数
    saveArg = () => {
        const {
            tab,
            columns,
            columns2,
            project_id,
            dataSource,
            submitState,
            dataSource2,
            plot_file_path,
            plot_file_path2,
            ...other
        } = this.state;
        return other;
    };

    downloadButton = (type) => {
        const { initialData } = this.state;
        if (!initialData.length) return;
        let svg = document.querySelector('#svg-pca');
        downloadImg(
            svg,
            '交互PCA分析',
            type,
            svg.clientWidth,
            svg.clientHeight,
            handleFetchPostJson,
            message
        );
    };

    // 提交分析
    submitImg = () => {
        const { plot_file_path, plot_file_path2 } = this.state;
        if (!plot_file_path) {
            message.warning('请上传数据文件！');
            return;
        } else if (!plot_file_path2) {
            message.warning('请上传分组文件！');
            return;
        }
        this.setState({
            submitState: 2,
        });
        handleFetchPostJson(cloudApi.IntePCA, {
            data_file: plot_file_path,
            group_file: plot_file_path2,
            plot_param: this.saveArg(),
        })
            .then(({ data }) => {
                if (data.code === 2000) {
                    history.replace(location.pathname);
                    this.setState(
                        {
                            tab: 1,
                            project_id: data.project_id,
                            ...this.plotData(data.plot_data),
                        },
                        () => {
                            if (
                                !data.plot_data.list ||
                                !data.plot_data.list.length
                            ) {
                                message.error('暂无数据！');
                                return;
                            } else if (d3.select('.svg-pca').empty()) {
                                this.drawPCA();
                            } else {
                                this.chartUpdate();
                            }
                        }
                    );
                } else {
                    message.error(data.message);
                }
                this.setState(
                    {
                        submitTxt: '提交绘图',
                        submitState: data.code === 2000 ? 1 : 0,
                    },
                    () => {
                        if (data.code === 2000) {
                            sessionStorage.setItem(
                                'intePCA',
                                JSON.stringify(this.state)
                            );
                        }
                    }
                );
            })
            .catch(() => {
                message.error('提交失败！');
                this.setState({
                    submitState: 0,
                });
            });
    };

    // 更新
    updateFn = () => {
        const { project_id } = this.state;
        if (!project_id) return;
        handleFetchPut(cloudApi.IntePCA, {
            project_id: project_id,
            plot_param: this.saveArg(),
        })
            .then(({ data }) => {
                if (data.code === 2000) {
                    history.replace(location.pathname);
                    sessionStorage.setItem(
                        'intePCA',
                        JSON.stringify(this.state)
                    );
                }
            })
            .catch((err) => {
                message.error('更新失败！');
            });
    };

    callBackFile = (obj, type, index) => {
        let number = index >= 1 ? index + 1 : '';
        if (type == obj) {
            this.sampleFn('default');
        } else {
            this.setState({
                submitState: 0,
                [`dataSource${number}`]: obj.data,
                [`columns${number}`]: obj.columns,
                [`plot_file_path${number}`]: obj.file_save_path,
            });
        }
    };

    render() {
        const {
            tab,
            columns,
            columns2,
            dataSource,
            dataSource2,
            submitState,
            plot_file_path,
            plot_file_path2,

            xyAxis,
            topArr,
            iconArr,
            opacity,
            dotSize,
            topValue,
            lineShape,
            checkedAll,
            checkedArr,
            chartColor,
            bottomValue,
            placeholder,
            indeterminate,
            selectLeftArr,
            groupcheckedArr,
            selectLeftValue,
            selectRightValue,

            selectX,
            selectY,

            main_title,
            main_title_font,
            main_title_size,
            main_title_color,

            x_title,
            x_text_size,
            x_text_font,
            x_title_font,
            x_title_size,
            x_text_color,
            x_title_color,

            y_title,
            y_text_font,
            y_text_size,
            y_text_color,
            y_title_font,
            y_title_size,
            y_title_color,
        } = this.state;

        return (
            <div className="plot">
                <div className="plot-content">
                    <div
                        className="plot-content-item1"
                        style={{ position: 'relative' }}
                    >
                        {/* 绘图标题 */}
                        <CloudTitleComponent helpBool={true} />
                        {/* 表格数据 */}
                        <div className="plot-content-img-box">
                            <DownloadMenuComponent
                                downloadStyle={{
                                    top: 10,
                                    right: 15,
                                }}
                                downloadArr={downloadArr}
                                downloadButton={this.downloadButton}
                            />
                            <div
                                id="pc-img-box-svg"
                                className="pc-img-box-svg"
                                style={{
                                    position: 'absolute',
                                    top: 40,
                                    width: '100%',
                                    minHeight: 480,
                                    height: 'calc(100% - 40px)',
                                }}
                            ></div>
                        </div>
                    </div>
                    <div className="plot-content-item2">
                        {/* 图表数据、图表调整头 */}
                        <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

                        {/* 上传+表格+提交按钮 */}

                        <ReconstructionMultipleUploadComponent
                            tab={tab}
                            submitState={submitState}
                            uploadFileTile={['数据文件', '分组文件']}
                            args={this.props.args}
                            submitImg={this.submitImg}
                            callBackFile={this.callBackFile}
                            plot_file_path={plot_file_path}
                            columns={columns}
                            data={dataSource}
                            plot_file_path2={plot_file_path2}
                            columns2={columns2}
                            data2={dataSource2}
                        />

                        {/* 图表调整 */}
                        <AdjustmentContainer tab={tab}>
                            <Collapse
                                onChange={this.collapseChange}
                                className="chart-adjust-collapse-style"
                                expandIcon={({ isActive }) => (
                                    <Icon
                                        type="caret-right"
                                        rotate={isActive ? 90 : 0}
                                    />
                                )}
                            >
                                <Panel
                                    key="globalSet"
                                    header={
                                        <TooltipComponent
                                            content="全局设置"
                                            status={submitState}
                                        />
                                    }
                                    disabled={
                                        storageFn('token') && submitState
                                            ? false
                                            : true
                                    }
                                >
                                    <ChartColorsComponent
                                        selectValue={chartColor}
                                        selectChange={(value) =>
                                            this.selectChange(
                                                value,
                                                'chartColor'
                                            )
                                        }
                                    />
                                    <MultiCheckboxComponent
                                        labelName="图表样式"
                                        checkedArr={checkedArr}
                                        checkedContainer={{
                                            marginTop: 20,
                                            marginLeft: 30,
                                            marginBottom: 10,
                                        }}
                                        checkedStyle={{
                                            marginLeft: 13,
                                        }}
                                        checkboxStyle={{
                                            marginRight: 5,
                                            marginBottom: 15,
                                        }}
                                        checkboxChartChange={
                                            this.checkboxChartChange
                                        }
                                    />

                                    <CheckedGroup
                                        labelName="显示分组"
                                        checkedAll={checkedAll}
                                        indeterminate={indeterminate}
                                        checkedArr={groupcheckedArr}
                                        checkedChange={this.checkedChange}
                                        checkedWrapStyle={{ marginLeft: 13 }}
                                        checkedAllChange={this.checkedAllChange}
                                        checkedGroupStyle={{
                                            marginBottom: 30,
                                            paddingLeft: 30,
                                        }}
                                    />

                                    <div
                                        style={{
                                            display: 'flex',
                                            marginLeft: 30,
                                            marginBottom: 20,
                                        }}
                                    >
                                        <span style={{ marginRight: 13 }}>
                                            显示名称
                                        </span>
                                        <Select
                                            value={topValue}
                                            onChange={this.topChange}
                                            style={{ width: 242 }}
                                        >
                                            {topArr.map((item, index) => (
                                                <Select.Option
                                                    value={
                                                        typeof item === 'object'
                                                            ? item.value
                                                            : item
                                                    }
                                                    key={
                                                        typeof item === 'object'
                                                            ? item.value
                                                            : item
                                                    }
                                                >
                                                    {typeof item === 'object'
                                                        ? item.name
                                                        : item}
                                                </Select.Option>
                                            ))}
                                        </Select>
                                    </div>
                                    <Input
                                        value={bottomValue}
                                        placeholder={placeholder}
                                        onChange={this.bottomChange}
                                        style={{
                                            width: 242,
                                            marginBottom: 30,
                                            marginLeft: 99,
                                        }}
                                    />

                                    {/* <ShowGroupName
                    topArr={topArr}
                    labelName="显示名称"
                    topValue={topValue}
                    bottomValue={bottomValue}
                    placeholder={placeholder}
                    topChange={this.topChange}
                    bottomChange={this.bottomChange}
                    selectContainer={{ marginLeft: 13 }}
                    groupNameContainer={{ marginBottom: 30, paddingLeft: 30 }}
                  /> */}

                                    <ChartTypeComponent
                                        iconArr={iconArr}
                                        selectChart={this.selectChart}
                                    />

                                    <MultiSelectComponent
                                        {...{
                                            labelName: '点的形状',
                                            selectRightArr: symbolArr,
                                            selectLeftArr: selectLeftArr,
                                            selectLeftValue: selectLeftValue,
                                            selectRightValue: selectRightValue,
                                            selectLeftChange: (value) =>
                                                this.selectChange(
                                                    value,
                                                    'selectLeftValue'
                                                ),
                                            selectRightChange: (value) =>
                                                this.selectChange(
                                                    value,
                                                    'selectRightValue'
                                                ),
                                            selectContainer: {
                                                paddingLeft: 30,
                                                margin: '15px 0',
                                            },
                                            selectStyle: {
                                                marginLeft: 13,
                                            },
                                            selectLeftStyle: {
                                                fontWeight: 'normal',
                                                width: 140,
                                            },
                                            selectRightStyle: {
                                                fontWeight: 'normal',
                                                width: 68,
                                            },
                                        }}
                                    />
                                    <SelectComponent
                                        value={dotSize}
                                        labelName="点的大小"
                                        selectArr={symbolR}
                                        selectBox={{
                                            marginTop: 25,
                                        }}
                                        labelNameStyle={{ marginRight: 13 }}
                                        selectChange={(value) =>
                                            this.selectOtherChange(
                                                value,
                                                'dotSize'
                                            )
                                        }
                                    />

                                    <LineStyleComponent
                                        value={lineShape}
                                        selectChange={(value) =>
                                            this.selectOtherChange(
                                                value,
                                                'lineShape'
                                            )
                                        }
                                    />

                                    <Transparency
                                        {...{
                                            min: 0,
                                            max: 1,
                                            step: 0.01,
                                            value: opacity,
                                            labelName: '透明度',
                                            iconStyle: {
                                                marginLeft: 27,
                                            },
                                            sliderStyle: {
                                                width: 203,
                                            },
                                            transparencyStyle: {
                                                marginTop: 25,
                                                paddingLeft: 30,
                                            },
                                            onChange: (value) =>
                                                this.inputChange(
                                                    value,
                                                    'opacity'
                                                ),
                                        }}
                                    />
                                </Panel>
                                <Panel
                                    key="paramsSet"
                                    header={
                                        <TooltipComponent
                                            status={submitState}
                                        />
                                    }
                                    disabled={
                                        storageFn('token') && submitState
                                            ? false
                                            : true
                                    }
                                >
                                    <SelectComponent
                                        value={selectX}
                                        labelName="X轴"
                                        labelNameStyle={{ marginRight: 46 }}
                                        selectArr={
                                            xyAxis ? xyThreeArr : xyTwoArr
                                        }
                                        selectChange={(value) =>
                                            this.selectOtherChange(
                                                value,
                                                'selectX'
                                            )
                                        }
                                    />
                                    <SelectComponent
                                        value={selectY}
                                        labelName="Y轴"
                                        selectArr={
                                            xyAxis ? xyThreeArr : xyTwoArr
                                        }
                                        selectBox={{ marginTop: 25 }}
                                        labelNameStyle={{ marginRight: 46 }}
                                        selectChange={(value) =>
                                            this.selectOtherChange(
                                                value,
                                                'selectY'
                                            )
                                        }
                                    />
                                </Panel>
                                <Panel
                                    key="themeSet"
                                    header={
                                        <TooltipComponent
                                            content="主标题设置"
                                            status={submitState}
                                        />
                                    }
                                    disabled={
                                        storageFn('token') && submitState
                                            ? false
                                            : true
                                    }
                                >
                                    <ThemeSetComponent
                                        inputValue={main_title}
                                        colorBg={main_title_color}
                                        sizeValue={main_title_size}
                                        familyValue={main_title_font}
                                        colorClass="theme-set-title-color"
                                        inputChange={(e) =>
                                            this.inputChange(
                                                e.target.value,
                                                'main_title'
                                            )
                                        }
                                        selectChange={(value, type) =>
                                            this.selectChange(
                                                value,
                                                type,
                                                'theme'
                                            )
                                        }
                                    />
                                </Panel>
                                <Panel
                                    key="xAxisSet"
                                    header={
                                        <TooltipComponent
                                            content="X轴设置"
                                            status={submitState}
                                        />
                                    }
                                    disabled={
                                        storageFn('token') && submitState
                                            ? false
                                            : true
                                    }
                                >
                                    <ThemeSetComponent
                                        inputValue={x_title}
                                        colorBg={x_title_color}
                                        sizeValue={x_title_size}
                                        familyValue={x_title_font}
                                        colorClass="xAxis-set-title-color"
                                        inputChange={(e) =>
                                            this.inputChange(
                                                e.target.value,
                                                'x_title'
                                            )
                                        }
                                        selectChange={(value, type) =>
                                            this.selectChange(
                                                value,
                                                type,
                                                'xAxis',
                                                'title'
                                            )
                                        }
                                    />
                                    <ThemeSetRotateComponent
                                        rotateHide={true}
                                        colorBg={x_text_color}
                                        sizeValue={x_text_size}
                                        familyValue={x_text_font}
                                        colorClass="xAxis-set-text-color"
                                        selectChange={(value, type) =>
                                            this.selectChange(
                                                value,
                                                type,
                                                'xAxis',
                                                'text'
                                            )
                                        }
                                        themeBox={{
                                            marginTop: 50,
                                        }}
                                    />
                                </Panel>
                                <Panel
                                    key="yAxisSet"
                                    header={
                                        <TooltipComponent
                                            content="Y轴设置"
                                            status={submitState}
                                        />
                                    }
                                    disabled={
                                        storageFn('token') && submitState
                                            ? false
                                            : true
                                    }
                                >
                                    <ThemeSetComponent
                                        inputValue={y_title}
                                        colorBg={y_title_color}
                                        sizeValue={y_title_size}
                                        familyValue={y_title_font}
                                        colorClass="yAxis-set-title-color"
                                        inputChange={(e) =>
                                            this.inputChange(
                                                e.target.value,
                                                'y_title'
                                            )
                                        }
                                        selectChange={(value, type) =>
                                            this.selectChange(
                                                value,
                                                type,
                                                'yAxis',
                                                'title'
                                            )
                                        }
                                    />
                                    <ThemeSetRotateComponent
                                        rotateHide={true}
                                        colorBg={y_text_color}
                                        sizeValue={y_text_size}
                                        familyValue={y_text_font}
                                        colorClass="yAxis-set-text-color"
                                        selectChange={(value, type) =>
                                            this.selectChange(
                                                value,
                                                type,
                                                'yAxis',
                                                'text'
                                            )
                                        }
                                        themeBox={{
                                            marginTop: 50,
                                        }}
                                    />
                                </Panel>
                            </Collapse>
                        </AdjustmentContainer>
                    </div>
                </div>
            </div>
        );
    }
}
