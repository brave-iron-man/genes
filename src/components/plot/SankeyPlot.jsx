import React, { Component } from 'react';
import { Collapse, Icon, message } from 'antd';
import ChartTitleComponent from '../common/plotCommon/ChartTitleComponent';
import { storageFn, downloadImg, columnsData } from '../../utils/utils';
import {
    SliderComponent,
    TooltipComponent,
    ThemeSetComponent,
    CloudTitleComponent,
    ChartColorsComponent,
    DownloadMenuComponent,
    DecimalDigitsComponent,
    ThemeSetRotateComponent,
    MultiCheckedIconComponent,
} from './../common/plotCommon/PlotComponent';
import ReconstructionUploadComponent from '../common/plotCommon/ReconstructionUploadComponent';
import { valueArr, MultiCheckboxComponent } from '../common/analysisCommon/FormComponent';
import { getUrlParam } from '../../utils/commonMethod';
import { AdjustmentContainer } from '../common/plotCommon/AdjustmentContainer';
import { handleFetchGet, handleFetchPut, handleFetchPostJson } from '../../request/request';
import cloudApi from '../../fetch/newCloudPlot';
import $ from 'jquery';
import { history } from '../../App';
import '../../utils/d3.v3.min.js';
import '../../utils/sankey.js';
import '../../utils/dragdealer.js';
const { Panel } = Collapse;

let timerInput = null;
let timerResize = null;
const nodeLink = /^[0-3]$/;
const margin = {
    top: 70,
    left: 40,
    right: 10,
    bottom: 30,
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
const paddingmultiplier = 100;
const formatNumber = d3.format(',.0f');
const format2Number = d3.format(',.2f');
const format1Number = d3.format(',.1f');
const format3Number = d3.format(',.3f');
const nodeLinkFormat = function (format, value) {
    if (format == 0) return formatNumber(value);
    if (format == 1) return format1Number(value);
    if (format == 2) return format2Number(value);
    return format3Number(value);
};
export default class SankeyPlot extends Component {
    state = {
        tab: 0,
        width: 0,
        height: 0,
        submitState: 0,
        plot_file_path: '',
        columns: [],
        dataSource: [],
        plotData: {
            links: [],
            nodes: [],
        },

        nodeValue: '0',
        linkValue: '0',
        opacity: 0.3,
        density: 0.5,
        iconArr: [
            {
                checked: true,
                title: '左右移动',
                icon: 'icon-g_right_left1',
                iconActive: 'icon-right_left1',
            },
            {
                checked: true,
                title: '上下移动',
                icon: 'icon-g_up_down',
                iconActive: 'icon-up_down1',
            },
        ],
        chartStyleArr: [
            {
                txt: '显示数值',
                checked: true,
            },
            {
                txt: '显示标签',
                checked: true,
            },
            {
                txt: '显示关联数',
                checked: true,
            },
        ],
        chartColors: 'first_color',

        main_title: '',
        main_title_size: '12',
        main_title_font: 'Arial',
        main_title_color: '#000000',

        l_text_size: '12',
        l_title_size: '12',
        l_text_font: 'Arial',
        l_title_font: 'Arial',
        l_text_color: '#fff',
        l_title_color: '#000000',
    };

    padding = 28;

    componentDidMount() {
        this.container = document.getElementById('pc-img-box-svg');
        this.setState({
            width: this.container.clientWidth - 50,
            height: this.container.clientHeight,
        });
        let project_id = getUrlParam('project_id');
        if (project_id) {
            this.sampleFn('preview');
            this.resultPreview(project_id);
            this.setState({
                project_id: project_id,
            });
        } else if (sessionStorage.getItem('sankey')) {
            this.setState(
                {
                    ...JSON.parse(sessionStorage.getItem('sankey')),
                },
                () => {
                    this.draw();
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
        sessionStorage.removeItem('sankey');
    }

    // 示例接口
    sampleFn = (type) => {
        handleFetchGet(cloudApi.SankeyPlot)
            .then(({ data }) => {
                if (data.code === 2000) {
                    let obj = {};
                    if (type === 'default') {
                        const tableObj = columnsData(data.data);
                        obj = {
                            plotData: data.json,
                            columns: tableObj.columns,
                            dataSource: tableObj.data,
                            plot_file_path: data.data.data_path,
                        };
                    }
                    obj.submitState = 0;
                    this.setState(obj, () => {
                        if (type === 'default') {
                            this.draw();
                        }
                    });
                } else {
                    message.error(data.message);
                }
            })
            .catch(() => {
                message.error('获取数据失败！');
            });
    };

    // 结果预览
    resultPreview = (id) => {
        handleFetchGet(`${cloudApi.SankeyPlot}/${id}`)
            .then(({ data }) => {
                if (data.code === 2000) {
                    const dataObj = columnsData(data.data_file);
                    this.setState(
                        {
                            tab: 1,
                            submitState: 1,
                            ...data.param_data,
                            plotData: data.plot_data,
                            columns: dataObj.columns,
                            dataSource: dataObj.data,
                            plot_file_path: data.data_file.path,
                        },
                        () => {
                            this.draw();
                        }
                    );
                } else {
                    message.error(data.message);
                }
            })
            .catch(() => {
                message.error('获取失败！');
            });
    };

    resizeFn = () => {
        const { plotData } = this.state;
        if (!plotData.nodes.length) return;
        this.setState({
            update: true,
            width: this.container.clientWidth - 50,
            height: this.container.clientHeight,
        });
        clearTimeout(timerResize);
        timerResize = setTimeout(() => {
            clearTimeout(timerResize);
            if (this.state.update) {
                this.draw();
            }
            this.setState({
                update: false,
            });
        }, 1000);
    };

    // 右侧图表数据、图表调整
    tabFn = (index) => {
        this.setState({
            tab: index,
        });
    };

    // 选择类
    selectChange = (value, name, type) => {
        let obj = {};
        if (name === 'chartColors') {
            obj[name] = value;
        } else {
            obj[name] = value / 100;
        }
        this.setState(obj, () => {
            this.updateFn();
        });
    };

    selectOtherChange = (value, subType, type, form) => {
        let obj = {};
        if (type === 'theme') {
            if (subType === 'family') {
                obj.main_title_font = value;
            } else {
                obj.main_title_size = value;
            }
        } else {
            if (form === 'title') {
                if (subType === 'family') {
                    obj.l_title_font = value;
                } else {
                    obj.l_title_size = value;
                }
            } else {
                if (subType === 'family') {
                    obj.l_text_font = value;
                } else {
                    obj.l_text_size = value;
                }
            }
        }
        this.setState(obj, () => {
            this.updateFn();
        });
    };

    // checkbox类
    checkboxChartChange = (value, index) => {
        let { chartStyleArr } = this.state;
        chartStyleArr[index].checked = value;
        this.setState(
            {
                chartStyleArr,
            },
            () => {
                this.updateFn();
            }
        );
    };

    // 移动模式
    multiChange = (checked, index) => {
        let { iconArr } = this.state;
        iconArr[index].checked = !checked;
        this.setState(
            {
                iconArr,
            },
            () => {
                this.updateFn();
            }
        );
    };

    formatter = (value, name) => {
        let valueStr = value.toString();
        if (nodeLink.test(valueStr) || !value.length) {
            return valueStr;
        } else {
            return this.state[name === 'node' ? 'nodeValue' : 'linkValue'];
        }
    };

    // 输入类
    inputChange = (value, type) => {
        let obj = {};
        if (type === 'node') {
            if (!nodeLink.test(value)) return;
            obj.nodeValue = value;
        } else if (type === 'link') {
            if (!nodeLink.test(value)) return;
            obj.linkValue = value;
        } else {
            obj.main_title = value;
        }

        clearTimeout(timerInput);
        this.setState(obj, () => {
            timerInput = setTimeout(this.updateFn, 1000);
        });
    };

    // 图表展开折叠
    collapseChange = (key) => {
        if (key.includes('themeSet')) {
            this.setState({}, () => {
                this.bindColpickMethods('#theme-set-title-color', 'themeSet', 'main_title_color');
            });
        }
        if (key.includes('labelSet')) {
            this.setState({}, () => {
                this.bindColpickMethods('#label-set-title-color', 'labelSet', 'l_title_color');
                this.bindColpickMethods('#label-set-text-color', 'labelSet', 'l_text_color');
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

    // 绘图
    draw = () => {
        const {
            width,
            height,
            plotData,
            iconArr,
            opacity,
            density,
            nodeValue,
            linkValue,
            chartColors,
            chartStyleArr,
            main_title,
            main_title_size,
            main_title_font,
            main_title_color,
            l_text_size,
            l_title_size,
            l_text_font,
            l_title_font,
            l_text_color,
            l_title_color,
        } = this.state;
        let count = 0;
        let colorsObj = {};
        const themeSpace = 40;
        let data = JSON.parse(JSON.stringify(plotData));
        d3.select('#pc-img-box-svg svg').remove();
        let svg = d3
            .select('#pc-img-box-svg')
            .append('svg')
            .attr('width', width)
            .attr('height', '100%')
            .attr('transform', 'translate(25, 0)');

        svg.append('g')
            .attr('transform', `translate(${width / 2}, 20)`)
            .append('text')
            .text(main_title)
            .attr('font-size', main_title_size + 'px')
            .attr('font-family', main_title_font)
            .attr('fill', main_title_color)
            .attr('text-anchor', 'middle')
            .attr('dominant-baseline', 'middle');

        this.padding = paddingmultiplier * (1 - density) + 3;
        const sankey = d3
            .sankey()
            .nodeWidth(30)
            .nodePadding(this.padding)
            .size([width, height - themeSpace - margin.bottom]);

        const path = sankey.reversibleLink();

        sankey.nodes(data.nodes).links(data.links).layout(500);

        let g = svg
            .append('g')
            .attr('transform', `translate(0, ${themeSpace})`)
            .selectAll('.link')
            .data(data.links)
            .enter()
            .append('g')
            .attr('class', 'link')
            .sort(function (j, i) {
                return i.dy - j.dy;
            });

        let h = g
            .append('path') //path0
            .attr('d', path(0));
        let f = g
            .append('path') //path1
            .attr('d', path(1));
        let e = g
            .append('path') //path2
            .attr('d', path(2));

        g.attr('fill', function (i, index) {
            if (i.fill) return i.fill;
            else if (i.source.fill) return i.source.fill;
            else {
                if (!colorsObj[i.source.name]) {
                    colorsObj[i.source.name] = valueArr[chartColors][count % valueArr[chartColors].length];
                    count++;
                }
                return (i.source.color = colorsObj[i.source.name]);
            }
        })
            .attr('opacity', opacity)
            .on('mouseover', function (d) {
                d3.select(this).style('opacity', 0.7);
            })
            .on('mouseout', function (d) {
                d3.select(this).style('opacity', opacity);
            })
            .append('title') //link
            .text(function (i) {
                return i.source.name + ' → ' + i.target.name + '\n' + nodeLinkFormat(linkValue, i.value);
            });

        let c = svg
            .append('g') //node
            .attr('transform', `translate(0, ${themeSpace})`)
            .selectAll('.node')
            .data(data.nodes)
            .enter()
            .append('g')
            .attr('class', 'node')
            .attr('transform', function (i) {
                return 'translate(' + i.x + ',' + i.y + ')';
            })
            .call(
                d3.behavior
                    .drag()
                    .origin(function (i) {
                        return i;
                    })
                    .on('dragstart', function () {
                        this.parentNode.appendChild(this);
                    })
                    .on('drag', b)
            );

        c.append('rect') //node
            .attr('height', function (i) {
                return i.dy;
            })
            .attr('width', sankey.nodeWidth())
            .style('fill', function (i, index) {
                if (i.fill) return (i.color = i.fill);
                else {
                    return (i.color =
                        index >= count
                            ? valueArr[chartColors][index % valueArr[chartColors].length]
                            : colorsObj[i.name]
                            ? colorsObj[i.name]
                            : '#6699cc');
                }
            })
            .style('cursor', `${iconArr[0].checked || iconArr[1].checked ? 'move' : 'inherit'}`)
            .on('mouseover', function (d) {
                svg.selectAll('.link')
                    .filter(function (l) {
                        return l.source == d || l.target == d;
                    })
                    .transition()
                    .style('opacity', 0.7);
            })
            .on('mouseout', function (d) {
                svg.selectAll('.link')
                    .filter(function (l) {
                        return l.source == d || l.target == d;
                    })
                    .transition()
                    .style('opacity', opacity);
            })
            .on('dblclick', function (d) {
                svg.selectAll('.link')
                    .filter(function (l) {
                        return l.target == d;
                    })
                    .attr('display', function () {
                        if (d3.select(this).attr('display') == 'none') return 'inline';
                        else return 'none';
                    });
            })
            .append('title')
            .text(function (i) {
                return i.name + '\n' + nodeLinkFormat(linkValue, i.value);
            });
        c.append('text') //node
            .attr('x', -6)
            .attr('y', function (i) {
                return i.dy / 2;
            })
            .attr('dy', '.35em')
            .attr('text-anchor', 'end')
            .attr('font-size', l_title_size + 'px')
            .attr('font-family', l_title_font)
            .attr('fill', l_title_color)
            .text(function (i) {
                if (chartStyleArr[1].checked) {
                    return i.name;
                } else {
                    return '';
                }
            })
            .filter(function (i) {
                return i.x < width / 2;
            })
            .attr('x', 6 + sankey.nodeWidth())
            .attr('text-anchor', 'start');
        if (chartStyleArr[2].checked)
            c.append('text')
                .attr('x', -6)
                .attr('y', function (i) {
                    return i.dy / 2 + 20;
                })
                .attr('dy', '.35em')
                .attr('text-anchor', 'end')
                .attr('font-size', '16px')
                .text(function (i) {
                    return '→ ' + i.targetLinks.length + ' | ' + i.sourceLinks.length + ' →';
                })
                .filter(function (i) {
                    return i.x < width / 2;
                })
                .attr('x', 6 + sankey.nodeWidth())
                .attr('text-anchor', 'start');

        c.append('text') //node
            .attr('x', function (i) {
                return -i.dy / 2;
            })
            .attr('y', function (i) {
                return i.dx / 2 + 3;
            })
            .attr('transform', 'rotate(270)')
            .attr('text-anchor', 'middle')
            .attr('font-family', l_text_font)
            .attr('font-size', l_text_size + 'px')
            .text(function (i) {
                if (chartStyleArr[0].checked) {
                    return nodeLinkFormat(nodeValue, i.value);
                }
            })
            .style('cursor', `${iconArr[0].checked || iconArr[1].checked ? 'move' : 'inherit'}`)
            .attr('fill', l_text_color)
            .attr('stroke-width', '1px')
            .attr('dominant-baseline', 'middle');

        function b(i) {
            //dragmove
            if (iconArr[1].checked) {
                if (iconArr[0].checked) {
                    d3.select(this).attr(
                        'transform',
                        'translate(' +
                            (i.x = Math.max(0, Math.min(width - i.dx, d3.event.x))) +
                            ',' +
                            (i.y = Math.max(0, Math.min(height - i.dy, d3.event.y))) +
                            ')'
                    );
                } else {
                    d3.select(this).attr(
                        'transform',
                        'translate(' + i.x + ',' + (i.y = Math.max(0, Math.min(height - i.dy, d3.event.y))) + ')'
                    );
                }
            } else {
                if (iconArr[0].checked) {
                    d3.select(this).attr(
                        'transform',
                        'translate(' + (i.x = Math.max(0, Math.min(width - i.dx, d3.event.x))) + ',' + i.y + ')'
                    );
                }
            }
            sankey.relayout();
            f.attr('d', path(1));
            h.attr('d', path(0));
            e.attr('d', path(2));
        }
    };

    // 下载
    downloadButton = (type) => {
        let svg = document.querySelector('#pc-img-box-svg svg');
        downloadImg(svg, '交互桑基图', type, svg.clientWidth, svg.clientHeight, handleFetchPostJson, message);
    };

    // 保存参数
    saveArg = () => {
        const { tab, width, height, columns, plotData, dataSource, submitState, plot_file_path, ...other } = this.state;
        return other;
    };

    // 提交分析
    submitImg = () => {
        const { plot_file_path } = this.state;
        if (!plot_file_path) {
            message.warning('请上传数据文件！');
            return;
        }
        this.setState({
            submitState: 2,
        });
        handleFetchPostJson(cloudApi.SankeyPlot, {
            data_file: plot_file_path,
            plot_param: this.saveArg(),
        })
            .then(({ data }) => {
                if (data.code === 2000) {
                    history.replace(location.pathname);
                    this.setState(
                        {
                            tab: 1,
                            plotData: data.plot_data,
                            project_id: data.project_id,
                        },
                        () => {
                            this.draw();
                        }
                    );
                } else {
                    message.error(data.message);
                }
                this.setState(
                    {
                        submitState: data.code === 2000 ? 1 : 0,
                    },
                    () => {
                        if (data.code === 2000) {
                            sessionStorage.setItem('sankey', JSON.stringify(this.state));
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
        const { project_id, plotData } = this.state;
        if (!project_id) return;
        handleFetchPut(cloudApi.SankeyPlot, {
            project_id: project_id,
            plot_param: this.saveArg(),
        })
            .then(({ data }) => {
                if (data.code === 2000) {
                    history.replace(location.pathname);
                    sessionStorage.setItem('sankey', JSON.stringify(this.state));
                    if (plotData.nodes.length) {
                        this.draw();
                    }
                } else {
                    message.error(data.message);
                }
            })
            .catch(() => {
                message.error('更新失败！');
            });
    };

    callBackFile = (obj, type) => {
        if (type == obj) {
            this.sampleFn('default');
        } else {
            this.setState({
                submitState: 0,
                dataSource: obj.data,
                columns: obj.columns,
                plot_file_path: obj.file_save_path,
            });
        }
    };

    render() {
        const {
            tab,
            submitState,
            plot_file_path,
            columns,
            dataSource,
            iconArr,
            opacity,
            density,
            nodeValue,
            linkValue,
            chartColors,
            chartStyleArr,

            main_title,
            main_title_font,
            main_title_size,
            main_title_color,

            l_text_size,
            l_title_size,
            l_text_font,
            l_title_font,
            l_text_color,
            l_title_color,
        } = this.state;
        return (
            <div className="plot">
                <div className="plot-content">
                    <div className="plot-content-item1">
                        {/* 绘图标题 */}
                        <CloudTitleComponent resultTitle="查看结果" helpBool={true} />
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
                        <ReconstructionUploadComponent
                            tab={tab}
                            plot_file_path={plot_file_path}
                            callBackFile={this.callBackFile}
                            columns={columns}
                            data={dataSource}
                            submitState={submitState}
                            submitImg={this.submitImg}
                            args={this.props.args}
                        />

                        {/* 图表调整 */}
                        <AdjustmentContainer tab={tab}>
                            <Collapse
                                className="chart-adjust-collapse-style"
                                expandIcon={({ isActive }) => <Icon type="caret-right" rotate={isActive ? 90 : 0} />}
                                onChange={(key) => this.collapseChange(key)}
                            >
                                <Panel
                                    key="globalSet"
                                    header={<TooltipComponent content="全局设置" status={submitState} />}
                                    disabled={storageFn('token') && submitState ? false : true}
                                >
                                    <ChartColorsComponent
                                        labelName="图表颜色"
                                        selectValue={chartColors}
                                        selectChange={(value) => this.selectChange(value, 'chartColors', 'globalSet')}
                                        labelNameStyle={{
                                            marginRight: 30,
                                        }}
                                    />

                                    <MultiCheckboxComponent
                                        labelName="图表样式"
                                        checkedArr={chartStyleArr}
                                        checkboxChartChange={this.checkboxChartChange}
                                        labelNameStyle={{
                                            marginRight: 6,
                                            marginLeft: 30,
                                        }}
                                        checkboxStyle={{
                                            marginBottom: 20,
                                        }}
                                        checkedContainer={{
                                            marginTop: 25,
                                        }}
                                    />

                                    <SliderComponent
                                        lastIconType="symbol"
                                        firstIconType="symbol"
                                        lastIcon="icon-opaque"
                                        firstIcon="icon-transparent"
                                        sliderValue={opacity * 100}
                                        sliderChange={(value) => this.selectChange(value, 'opacity', 'globalSet')}
                                        labelNameStyle={{
                                            marginRight: 43,
                                        }}
                                    />

                                    <MultiCheckedIconComponent
                                        iconArr={iconArr}
                                        labelName="移动模式"
                                        multiChange={this.multiChange}
                                        multiCheckedIconStyle={{
                                            marginTop: 25,
                                            marginBottom: 20,
                                        }}
                                    />

                                    <SliderComponent
                                        labelName="线条疏密"
                                        lastIcon="icon-dense"
                                        lastIconType="sample"
                                        firstIconType="sample"
                                        firstIcon="icon-sparse"
                                        sliderValue={density * 100}
                                        sliderChange={(value) => this.selectChange(value, 'density', 'globalSet')}
                                    />

                                    <DecimalDigitsComponent
                                        max={3}
                                        min={0}
                                        step={1}
                                        labelName="小数位数"
                                        nodeValue={Number(nodeValue)}
                                        linkValue={Number(linkValue)}
                                        formatter={this.formatter}
                                        inputChange={this.inputChange}
                                        decimalContainerStyle={{
                                            marginTop: 25,
                                        }}
                                    />
                                </Panel>
                                <Panel
                                    key="themeSet"
                                    header={<TooltipComponent content="主标题设置" status={submitState} />}
                                    disabled={storageFn('token') && submitState ? false : true}
                                >
                                    <ThemeSetComponent
                                        inputValue={main_title}
                                        colorBg={main_title_color}
                                        sizeValue={main_title_size}
                                        familyValue={main_title_font}
                                        colorClass="theme-set-title-color"
                                        inputChange={(e) => this.inputChange(e.target.value, 'main_title')}
                                        selectChange={(value, type) => this.selectOtherChange(value, type, 'theme')}
                                    />
                                </Panel>
                                <Panel
                                    key="labelSet"
                                    header={<TooltipComponent content="标签设置" status={submitState} />}
                                    disabled={storageFn('token') && submitState ? false : true}
                                >
                                    <ThemeSetRotateComponent
                                        rotateHide={true}
                                        colorBg={l_title_color}
                                        sizeValue={l_title_size}
                                        familyValue={l_title_font}
                                        colorClass="label-set-title-color"
                                        selectChange={(value, type) =>
                                            this.selectOtherChange(value, type, 'label', 'title')
                                        }
                                    />
                                    <ThemeSetRotateComponent
                                        rotateHide={true}
                                        labelName="数值样式"
                                        colorBg={l_text_color}
                                        sizeValue={l_text_size}
                                        familyValue={l_text_font}
                                        colorClass="label-set-text-color"
                                        selectChange={(value, type) =>
                                            this.selectOtherChange(value, type, 'label', 'text')
                                        }
                                        themeBox={{
                                            marginTop: 25,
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
