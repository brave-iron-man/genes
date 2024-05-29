import React, { Component, memo } from 'react';
import { Collapse, Icon, message, Spin, Input, Upload, Button } from 'antd';
import $ from 'jquery';

import UpdateComponent from '../common/plotCommon/UpdateComponent';
import ChartTitleComponent from '../common/plotCommon/ChartTitleComponent';
import ProjectSelectComponent from '../common/plotCommon/ProjectSelectComponent';
import ColorModalOtherComponent from '../common/plotCommon/ColorModalOtherComponent';
import ReconstructionUploadComponent from '../common/plotCommon/ReconstructionUploadComponent';
import ReconstructionMultipleUploadComponent from '../common/plotCommon/ReconstructionMultipleUploadComponent';
import {
    TooltipComponent,
    CloudTitleComponent,
    CustomColorComponent,
    MultiCheckedIconOtherComponent,
    InputAddComponent,
    SelectInputComponent,
    SingleCheckbox,
    BlankComponent,
    SelectComponent,
    LineStyleComponent,
    ThemeSetComponent,
    ThemeSetRotateComponent,
    discreteColorsCollection,
    CheckboxGroupList,
    ChartColorsComponent,
} from '../common/plotCommon/PlotComponent';
import {
    Transparency,
    CheckedGroup,
    RadioWordwrap,
    ShowGroupName,
    InputAddonComponent,
    SelectIconColumnStyle,
    MultiSelectComponent,
    MultiCheckboxComponent,
} from '../common/analysisCommon/FormComponent';
import { AdjustmentContainer } from '../common/plotCommon/AdjustmentContainer';

import {
    discreteColors_first,
    discreateColorIconSpecies,
    gradientColor_second,
    heatMapGradientColors,
    discreateColorSpecies,
} from '../../utils/colorsSet';
import { markersArr } from '../../utils/commonData';
import { cloudPlotMsgSuccess, columnsData, symbolArr } from '../../utils/utils';
import {
    setSessionStorage,
    removeSessionStorage,
    getSessionStorage,
} from '@util/commonMethod';
import {
    handleFetchGet,
    handleFetchPut,
    handleFetchPostJson,
} from '../../request/request';
import cloudApi from '../../fetch/newCloudPlot';
import rdaChart from '@/libs/custom/rdaChart';
import { history } from '../../App';
import '../../style/manhattanPlot.less';

const { Panel } = Collapse;

let timerInput = null;
const groupCountRe = /^(\d*)$/;
const widthRe = /^((0|[1-9]+[0-9]*)(\.[0-9]*)?)?$/;

const chartColorsArr = [...discreteColors_first, ...discreateColorIconSpecies];
const chartColors = {
    ...discreteColorsCollection,
    ...discreateColorSpecies,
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
        type: 'result_zip',
        txt: '结果表格',
    },
];

const rotateArr = [0, 30, 45, 60, 90];

const collapseArr = [
    {
        type: 'chartSet',
        colorKey: 'pvalue_title_color',
        id: '#chartSet-pvalue-title-color',
    },
    {
        type: 'paramSet',
        colorKey: 'species_text_color',
        id: '#paramSet-species-color',
    },
    {
        type: 'paramSet',
        colorKey: 'factor_text_color',
        id: '#paramSet-factor-color',
    },
    {
        type: 'themeSet',
        colorKey: 'main_title_color',
        id: '#themeSet-title-color',
    },
    {
        type: 'xAxisSet',
        colorKey: 'x_title_color',
        id: '#xAxisSet-title-color',
    },
    {
        type: 'xAxisSet',
        colorKey: 'x_text_color',
        id: '#xAxisSet-text-color',
    },
    {
        type: 'yAxisSet',
        colorKey: 'y_title_color',
        id: '#yAxisSet-title-color',
    },
    {
        type: 'yAxisSet',
        colorKey: 'y_text_color',
        id: '#yAxisSet-text-color',
    },
    {
        type: 'legendSet',
        colorKey: 'legend_title_color',
        id: '#legendSet-title-color',
    },
    {
        type: 'legendSet',
        colorKey: 'legend_text_color',
        id: '#legendSet-text-color',
    },
];

const confidenceEllipse = [0.95, 0.9, 0.8, 0.7];
const standSpecies = [
    'none',
    'total',
    'max',
    'frequency',
    'normalize',
    'range',
    'rank',
    'standardize',
    'pa',
    'chi.square',
    'hellinger',
    'log',
];
const scaleScores = ['none', 'sites', 'species', 'symmetric'];

const sortSpecies = ['goodness', 'abundance'];
// 点大小
const dotSizeList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
// 线条类型
const lineShapeArr = [
    {
        value: 'straigh_line',
        img: require('@img/straigh_line.png'),
    },
    {
        value: 'short_straight_line',
        img: require('@img/short_straight_line.png'),
    },
    {
        value: 'point',
        img: require('@img/point.png'),
    },
    {
        value: 'dash_dot',
        img: require('@img/dash_dot.png'),
    },
    {
        value: 'long_dash',
        img: require('@img/long_dash.png'),
    },
];

// 防抖字段
const debounceKeys = [
    'groupNameCount',
    'species_count',
    'main_title',
    'x_title',
    'y_title',
    'legend_title',
    'width',
    'height',
];

// 失焦默认值
const blurDefault = {
    width: 100,
    height: 100,
    groupNameCount: 0,
    species_count: 0,
};

// 表格数据字段
const tableDataKeys = {
    0: {
        data: 'data',
        columns: 'columns',
        path: 'data_file',
    },
    1: {
        data: 'factorData',
        columns: 'factorColumns',
        path: 'factor_file',
    },
    2: {
        data: 'groupData',
        columns: 'groupColumns',
        path: 'group_file',
    },
};

// 绘图样式字段
const chartStyleKeys = ['grid_enabled', 'radial_line_enabled'];

// 绘图类型与display对应的值
const plotTypeWidthDisplay = {
    scatter: 'none',
    polygon: 'flex',
    ellipse: 'flex',
};

const chartFields = [
    'chartSet',
    'groupSet',
    'paramSet',
    'themeSet',
    'xAxisSet',
    'yAxisSet',
    'legendSet',
];

const getChartParams = (keys = [], states = {}) => {
    const obj = {};
    keys.forEach((key) => {
        obj[key] = states[key];
    });
    return obj;
};

const assignChartParams = (keys = [], states = {}) => {
    let obj = getChartParams(keys, states);
    return {
        ...Object.assign({}, ...Object.values(obj)),
    };
};

export default class InterRDA extends Component {
    state = {
        tab: 0,
        project_id: '',
        submitState: 0,
        data: [],
        factorData: [],
        groupData: [],
        columns: [],
        factorColumns: [],
        groupColumns: [],
        data_file: '',
        factor_file: '',
        group_file: '',
        plot_data: {
            plots: {},
        },

        // 分析参数
        confidence_ellipse: 0.95,
        stand_species: 'none',
        scale_scores: 'none',
        sort_species: 'goodness',

        // 绘图参数
        chartSet: {
            plot_type: 'scatter',
            color_name: 'NPG',
            category_color: [],
            width: 100,
            height: 100,
            grid_enabled: false,
            radial_line_enabled: true,
            line_type: 'straigh_line',
            pvalue_title_enabled: true,
            pvalue_title_color: '#000',
            pvalue_title_font: 'Arial',
            pvalue_title_size: 14,
            opacity: 0.4,
        },
        groupSet: {
            groupcheckedSet: [],
            groupNameValue: '',
            groupNameCount: 0,
            groupCountSet: {},
            groupSymbolLeft: '',
            groupSymbolRight: 'circle',
            groupSymbolSet: {},
            dot_size: 5,
        },
        paramSet: {
            species_count: 0,
            species_text_font: 'Arial',
            species_text_size: 12,
            species_text_color: '#f00',
            factor_text_font: 'Arial',
            factor_text_size: 12,
            factor_text_color: '#6969f1',
            factors: [],
            factorsAll: [],
        },
        themeSet: {
            main_title: '',
            main_title_font: 'Arial',
            main_title_size: 14,
            main_title_color: '#000000',
        },
        xAxisSet: {
            x_title: 'RDA1',
            x_title_font: 'Arial',
            x_title_size: 14,
            x_title_color: '#000000',
            x_text_font: 'Arial',
            x_text_size: 12,
            x_text_color: '#000000',
            x_text_rotate: 0,
        },
        yAxisSet: {
            y_title: 'RDA2',
            y_title_font: 'Arial',
            y_title_size: 14,
            y_title_color: '#000000',
            y_text_font: 'Arial',
            y_text_size: 12,
            y_text_color: '#000000',
        },
        legendSet: {
            legend_title: 'Group',
            legend_title_font: 'Arial',
            legend_title_size: 14,
            legend_title_color: '#000000',
            legend_text_size: 12,
            legend_text_font: 'Arial',
            legend_text_color: '#000000',
        },
    };

    componentDidMount() {
        const { state } = this.props.location;
        if (getSessionStorage('InterRDA')) {
            // 从本地获取数据
            this.setState(
                {
                    ...getSessionStorage('InterRDA', true),
                },
                () => {
                    this.resizeChange();
                }
            );
        } else {
            // 获取已有项目数据
            let project_id =
                (state && state.project_id) || this.state.project_id;
            this.getResultFn(project_id);
        }
        window.addEventListener('resize', this.resizeChange);
    }

    componentWillUnmount() {
        removeSessionStorage('InterRDA');
        window.removeEventListener('resize', this.resizeChange);
    }

    // 示例接口
    getSampleFn = () => {
        handleFetchGet(cloudApi.InterRDA)
            .then(({ data }) => {
                if (data.code === 2000) {
                    const dataTable = columnsData(data.data_file);
                    const factorTable = columnsData(data.factor_file);
                    const groupTable = columnsData(data.group_file);
                    this.setState(
                        {
                            ...this.speciesFactor(data.plot_data.plots),

                            submitState: 0,
                            plot_data: data.plot_data,

                            data: dataTable.data,
                            factorData: factorTable.data,
                            groupData: groupTable.data,
                            columns: dataTable.columns,
                            factorColumns: factorTable.columns,
                            groupColumns: groupTable.columns,
                            data_file: data.data_file.data_path,
                            factor_file: data.factor_file.data_path,
                            group_file: data.group_file.data_path,
                        },
                        () => {
                            this.resizeChange();
                        }
                    );
                } else {
                    message.error(data.message);
                }
            })
            .catch((err) => {
                message.error('获取数据失败！');
            });
    };

    // 提交分析
    submitFn = () => {
        let {
            submitState,

            data_file,
            factor_file,
            group_file,
            confidence_ellipse,
            stand_species,
            scale_scores,
            sort_species,
        } = this.state;
        if (!data_file || !factor_file || !group_file) {
            let msg = !data_file
                ? '请上传数据文件！'
                : !factor_file
                ? '请上传因子文件！'
                : '请上传分组文件！';
            message.warning(msg);
            return;
        } else if (submitState === 2) return;
        this.setState({
            submitState: 2,
        });
        handleFetchPostJson(cloudApi.InterRDA, {
            data_file,
            factor_file,
            group_file,
            plot_param: {
                confidence_ellipse,
                stand_species,
                scale_scores,
                sort_species,

                ...assignChartParams(chartFields, this.state),
            },
        })
            .then(({ data }) => {
                if (data.code === 2000) {
                    this.setState({
                        submitState: 1,
                    });
                    cloudPlotMsgSuccess(data.project_id);
                } else {
                    message.error(data.message);
                }
            })
            .catch((err) => {
                this.setState({
                    submitState: 0,
                });
                message.error('提交失败！');
            });
    };

    // 更新
    updateFn = () => {
        const {
            project_id,
            confidence_ellipse,
            stand_species,
            scale_scores,
            sort_species,
        } = this.state;
        if (!project_id) return;

        handleFetchPut(cloudApi.InterRDA, {
            project_id,
            plot_param: {
                ...assignChartParams(chartFields, this.state),
                confidence_ellipse,
                stand_species,
                scale_scores,
                sort_species,
            },
        })
            .then(({ data }) => {
                if (data.code === 2000) {
                    setSessionStorage('InterRDA', this.state);
                } else {
                    message.error(data.message);
                }
            })
            .catch((err) => {
                message.error('更新失败！');
            });
    };

    // 结果预览
    getResultFn = (id = '') => {
        let pathname = id && `/${id}`;
        handleFetchGet(`${cloudApi.InterRDA}${pathname}`)
            .then(({ data }) => {
                if (data.code === 2000) {
                    let tab = id ? 1 : 0;
                    let submitState = id ? 1 : 0;
                    const dataTable = columnsData(data.data_file);
                    const factorTable = columnsData(data.factor_file);
                    const groupTable = columnsData(data.group_file);

                    this.setState(
                        {
                            ...this.getState(data.param_data),
                            ...this.speciesFactor(data.plot_data.plots),

                            tab,
                            submitState,

                            project_id: id,
                            plot_data: data.plot_data,

                            data: dataTable.data,
                            factorData: factorTable.data,
                            groupData: groupTable.data,
                            columns: dataTable.columns,
                            factorColumns: factorTable.columns,
                            groupColumns: groupTable.columns,
                            data_file: data.data_file.data_path,
                            factor_file: data.factor_file.data_path,
                            group_file: data.group_file.data_path,
                        },
                        () => {
                            this.resizeChange();
                            history.replace(location.pathname);
                        }
                    );
                } else {
                    message.error(data.message);
                }
            })
            .catch((err) => {
                message.error('获取失败！');
            });
    };

    getState = (data) => {
        if (!data) return;
        let states = getChartParams(chartFields, this.state);
        let {
            confidence_ellipse,
            stand_species,
            scale_scores,
            sort_species,
            ...other
        } = data;

        for (let key in other) {
            let value = other[key];
            for (let name in states) {
                if (states[name].hasOwnProperty(key)) {
                    states[name][key] = value;
                }
            }
        }

        return {
            confidence_ellipse,
            stand_species,
            scale_scores,
            sort_species,
            ...states,
        };
    };

    // 物种与因子数据初始化
    speciesFactor = (data) => {
        let { chartSet, groupSet, paramSet } = this.state;

        let colors = chartColors[chartSet.color_name];
        chartSet.category_color = [];
        groupSet.groupcheckedSet = [];
        groupSet.groupNameCount = 0;
        groupSet.groupCountSet = {};
        groupSet.groupSymbolSet = {};
        groupSet.groupSymbolRight = 'circle';
        groupSet.groupSymbolLeft = data.groups[0].group;
        groupSet.groupNameValue = data.groups[0].group;
        data.groups.forEach((item, index) => {
            groupSet.groupcheckedSet.push(item.group);
            groupSet.groupCountSet[item.group] = 0;
            groupSet.groupSymbolSet[item.group] = 'circle';
            chartSet.category_color.push({
                name: item.group,
                selected: !index,
                color: colors[index % colors.length],
            });
        });

        paramSet.factors = [];
        paramSet.factorsAll = [];
        paramSet.species_count = 0;
        data.factors.forEach((item) => {
            paramSet.factors.push(item.label);
            paramSet.factorsAll.push(item.label);
        });

        return {
            chartSet,
            groupSet,
            paramSet,
        };
    };

    draw = (isSaveArg) => {
        let {
            plot_data,
            chartSet,
            groupSet,
            paramSet,
            themeSet,
            xAxisSet,
            yAxisSet,
            legendSet,
        } = this.state;
        let colors = [];
        chartSet.category_color.forEach((item) => {
            colors.push(item.color);
        });
        rdaChart({
            container: '#interactive-rad-box',
            data: plot_data.plots,
            colors,
            ...chartSet,
            ...groupSet,
            ...paramSet,
            ...themeSet,
            ...xAxisSet,
            ...yAxisSet,
            ...legendSet,
        });

        if (isSaveArg) {
            this.updateFn();
        }
    };

    resizeChange = (event) => {
        let isSaveArg = event ? false : !!this.state.project_id;
        if (event) {
            clearTimeout(timerInput);
            timerInput = setTimeout(() => {
                this.draw(isSaveArg);
                clearTimeout(timerInput);
            }, 500);
        } else {
            this.draw(isSaveArg);
        }
    };

    // 项目id回调
    projectCallBack = (value, type) => {
        let state = {};
        if (type === 'change') {
            state = value ? { project_id: value } : { project_id: '' };
        } else {
            state = value ? { project_id: '' } : {};
        }

        this.setState(state, () => {
            if (!this.state.project_id) {
                setSessionStorage('InterRDA', this.state);
            }
            if (!(type === 'delete' && !value)) {
                this.getResultFn(this.state.project_id);
            }
        });
    };

    // 下载
    downloadButton = (type, filename = 'InterRDA') => {
        const { plot_data } = this.state;
        if (!plot_data.plots.groups || !plot_data.plots.groups.length) return;
        if (type === 'result_zip') {
            window.location.href = plot_data.result_zip;
            return;
        }
        let svg = document.querySelector('#rda-svg-container');
        let xml = new XMLSerializer().serializeToString(svg);

        handleFetchPostJson('transformer/svg', {
            source: xml,
            prefix: filename,
            type: type,
            size: [svg.clientWidth, svg.clientHeight],
        })
            .then((res) => {
                if (res.data.errMsg === 'ok') {
                    window.location.href = res.data.file_url;
                } else {
                    message.error('下载失败！');
                }
            })
            .catch(() => {
                message.error('下载失败！');
            });
    };

    // 右侧图表数据、图表调整
    tabChange = (tab) => {
        this.setState({
            tab,
        });
    };

    // 上传文件回调
    callBackFile = (complex, type, index) => {
        if (type === complex) {
            this.getResultFn();
        } else {
            this.setState({
                submitState: 0,
                [tableDataKeys[index].data]: complex.data,
                [tableDataKeys[index].columns]: complex.columns,
                [tableDataKeys[index].path]: complex.file_save_path,
            });
        }
    };

    // 图表数据事件
    dataChange = (value, key) => {
        this.setState({
            [key]: value,
            submitState: 0,
        });
    };

    // 图表展开折叠
    collapseChange = (activeKey) => {
        collapseArr.forEach((item) => {
            if (activeKey.includes(item.type)) {
                this.setState({}, () => {
                    this.bindColpickMethods(item.id, item.type, item.colorKey);
                });
            }
        });
    };

    // 出发颜色事件
    bindColpickMethods = (selector, name, key) => {
        const state = this.state;
        $(selector).colpick({
            layout: 'rgbhex',
            livePreview: true,
            color: state[name][key],
            onSubmit: (hsb, hex, rgb, el) => {
                state[name][key] = '#' + hex;
                this.setState({ ...state }, () => {
                    this.resizeChange();
                });
                $(el).colpickHide();
            },
        });
    };

    setStateCallback = () => {
        this.resizeChange();
    };

    // 图表调整事件
    commonChange = (value, key, name) => {
        let state = this.state;
        state[name][key] = value;
        this.setState(state, this.setStateCallback);
    };

    // 图表设置事件-需要判断
    chartSetChange = (value, key, name) => {
        let state = this.state;
        if (key === 'color_name') {
            let colors = chartColors[value];
            state.chartSet.category_color.forEach((item, index) => {
                item.color = colors[index % colors.length];
            });
        } else if (key === 'width' || key === 'height') {
            if (!widthRe.test(value)) return;
        }
        state[name][key] = value;
        this.setState(state, this.setStateCallback);
    };

    // 分组设置事件-需要判断
    groupSetChange = (value, key, name) => {
        let state = this.state;
        if (key === 'groupcheckedSet' && typeof value === 'boolean') {
            state[name][key] = value
                ? Object.keys(state[name].groupCountSet)
                : [];
        } else {
            if (key === 'groupSymbolLeft') {
                state[name].groupSymbolRight =
                    state[name].groupSymbolSet[value];
            } else if (key === 'groupSymbolRight') {
                state[name].groupSymbolSet[state[name].groupSymbolLeft] = value;
            } else if (key === 'groupNameValue') {
                state[name].groupNameCount = state[name].groupCountSet[value];
            } else if (key === 'groupNameCount') {
                if (!groupCountRe.test(value)) return;
                state[name].groupCountSet[state[name].groupNameValue] =
                    Number(value);
            }
            state[name][key] = value;
        }

        this.setState(state, this.setStateCallback);
    };

    // 参数设置-需要判断
    paramSetChange = (value, key, name) => {
        let state = this.state;
        if (key === 'species_count') {
            if (!groupCountRe.test(value)) return;
            state[name][key] = value;
        } else if (key === 'factorsAll') {
            state[name].factors = value ? [...state[name][key]] : [];
        }
        this.setState(state, this.setStateCallback);
    };

    // 输入框失焦
    blurChange = (value, key, name) => {
        if (value) return;
        let state = this.state;
        state[name][key] = blurDefault[key];
        this.setState(state, () => {
            this.resizeChange();
        });
    };

    // 图表颜色弹框事件
    modalChange = () => {
        this.setState({
            modalVisible: true,
        });
    };

    // 图表颜色回调事件
    colorsCallback = (type, category_color, color_name) => {
        let { chartSet } = this.state;
        chartSet.color_name = color_name;
        chartSet.category_color = category_color;
        this.setState(
            {
                chartSet,
                modalVisible: false,
            },
            () => {
                if (type === 'ok') {
                    this.resizeChange();
                }
            }
        );
    };

    render() {
        let {
            tab,
            data,
            factorData,
            groupData,
            columns,
            factorColumns,
            groupColumns,
            data_file,
            factor_file,
            group_file,
            submitState,
            project_id,
            plot_data,

            modalVisible,

            confidence_ellipse,
            stand_species,
            scale_scores,
            sort_species,

            chartSet,
            groupSet,
            paramSet,
            themeSet,
            xAxisSet,
            yAxisSet,
            legendSet,
        } = this.state;

        return (
            <div className="plot">
                <ColorModalOtherComponent
                    {...{
                        color_name: chartSet.color_name,
                        modalVisible: modalVisible,
                        category_color: chartSet.category_color,
                        colorIconArr: chartColorsArr,
                        colorValueObj: chartColors,
                        selectColorCallback: this.colorsCallback,
                    }}
                />
                <div className="plot-content">
                    <div className="plot-content-item1">
                        {/* 绘图标题 */}
                        <CloudTitleComponent
                            helpBool={true}
                            resultBool={true}
                            downloadState={true}
                            downloadArr={downloadArr}
                            downloadButton={this.downloadButton}
                        />
                        <ProjectSelectComponent
                            {...{
                                project_id,
                                projectCallBack: this.projectCallBack,
                            }}
                        />

                        {/* 表格数据 */}
                        <div
                            className="pc-item1-img"
                            style={{
                                minHeight: 400,
                                height: 'calc(100% - 110px)',
                            }}
                        >
                            <div
                                id="interactive-rad-box"
                                style={{
                                    overflow: 'hidden',
                                    width: `${chartSet.width || 0}%`,
                                    height: `${chartSet.height || 0}%`,
                                }}
                            ></div>
                        </div>
                    </div>
                    <div className="plot-content-item2">
                        {/* 表头 */}
                        <ChartTitleComponent tabFn={this.tabChange} tab={tab} />
                        {/* 文件上传 */}

                        <ReconstructionMultipleUploadComponent
                            tab={tab}
                            submitState={submitState}
                            uploadFileTile={[
                                '数据文件',
                                '因子文件',
                                '分组文件',
                            ]}
                            args={this.props.args}
                            submitImg={this.submitFn}
                            callBackFile={this.callBackFile}
                            data={data}
                            data2={factorData}
                            data3={groupData}
                            columns={columns}
                            columns2={factorColumns}
                            columns3={groupColumns}
                            plot_file_path={data_file}
                            plot_file_path2={factor_file}
                            plot_file_path3={group_file}
                        >
                            <div
                                style={{
                                    marginBottom: 16,
                                    fontSize: 14,
                                    fontWeight: 'bold',
                                    color: '#292423',
                                }}
                            >
                                分析参数
                            </div>
                            <SelectComponent
                                labelName="椭圆置信度"
                                disabled={!!project_id}
                                value={confidence_ellipse}
                                selectArr={confidenceEllipse}
                                selectChange={(value) =>
                                    this.dataChange(value, 'confidence_ellipse')
                                }
                                selectStyle={{
                                    width: 210,
                                }}
                                selectBox={{
                                    paddingLeft: 5,
                                    marginBottom: 25,
                                }}
                                labelNameStyle={{
                                    marginRight: 46,
                                }}
                            />
                            <SelectComponent
                                labelName="数据标准化"
                                value={stand_species}
                                selectArr={standSpecies}
                                disabled={!!project_id}
                                selectChange={(value) =>
                                    this.dataChange(value, 'stand_species')
                                }
                                selectStyle={{
                                    width: 210,
                                }}
                                selectBox={{
                                    paddingLeft: 5,
                                    marginBottom: 25,
                                }}
                                labelNameStyle={{
                                    marginRight: 46,
                                }}
                            />
                            <SelectComponent
                                labelName="得分缩放"
                                value={scale_scores}
                                selectArr={scaleScores}
                                disabled={!!project_id}
                                selectChange={(value) =>
                                    this.dataChange(value, 'scale_scores')
                                }
                                selectStyle={{
                                    width: 210,
                                }}
                                selectBox={{
                                    paddingLeft: 5,
                                    marginBottom: 25,
                                }}
                                labelNameStyle={{
                                    marginRight: 60,
                                }}
                            />
                            <SelectComponent
                                labelName="排序方法"
                                value={sort_species}
                                selectArr={sortSpecies}
                                disabled={!!project_id}
                                selectChange={(value) =>
                                    this.dataChange(value, 'sort_species')
                                }
                                selectStyle={{
                                    width: 210,
                                }}
                                selectBox={{
                                    paddingLeft: 5,
                                    marginBottom: 25,
                                }}
                                labelNameStyle={{
                                    marginRight: 60,
                                }}
                            />
                        </ReconstructionMultipleUploadComponent>

                        <AdjustmentContainer tab={tab}>
                            <Collapse
                                className="chart-adjust-collapse-style"
                                expandIcon={({ isActive }) => (
                                    <Icon
                                        type="caret-right"
                                        rotate={isActive ? 90 : 0}
                                    />
                                )}
                                onChange={(key) => this.collapseChange(key)}
                            >
                                <Panel
                                    key="chartSet"
                                    forceRender={true}
                                    className="header-new-location-set"
                                    header={
                                        <TooltipComponent
                                            content="图表设置"
                                            status={!!project_id}
                                        />
                                    }
                                    disabled={!project_id}
                                >
                                    <InputAddComponent
                                        addonAfter="%"
                                        labelName="图表宽度"
                                        inputValue={chartSet.width}
                                        inputStyle={{ width: 235 }}
                                        labelNameStyle={{ marginRight: 41 }}
                                        inputAddonStyle={{
                                            marginBottom: 30,
                                        }}
                                        onBlur={(e) =>
                                            this.blurChange(
                                                e.target.value,
                                                'width',
                                                'chartSet'
                                            )
                                        }
                                        onChange={(e) =>
                                            this.chartSetChange(
                                                e.target.value,
                                                'width',
                                                'chartSet'
                                            )
                                        }
                                    />
                                    <InputAddComponent
                                        addonAfter="%"
                                        labelName="图表高度"
                                        inputValue={chartSet.height}
                                        inputStyle={{ width: 235 }}
                                        labelNameStyle={{ marginRight: 41 }}
                                        inputAddonStyle={{
                                            marginTop: 30,
                                            marginBottom: 30,
                                        }}
                                        onBlur={(e) =>
                                            this.blurChange(
                                                e.target.value,
                                                'height',
                                                'chartSet'
                                            )
                                        }
                                        onChange={(e) =>
                                            this.chartSetChange(
                                                e.target.value,
                                                'height',
                                                'chartSet'
                                            )
                                        }
                                    />
                                    <ChartColorsComponent
                                        labelName="图表颜色"
                                        customColor={true}
                                        selectValue={chartSet.color_name}
                                        colorArrIcon={chartColorsArr}
                                        selectChange={(value) =>
                                            this.chartSetChange(
                                                value,
                                                'color_name',
                                                'chartSet'
                                            )
                                        }
                                        customColorChange={this.modalChange}
                                        selectStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                        labelNameStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 21,
                                        }}
                                        chartColorsBox={{
                                            paddingLeft: 25,
                                            marginBottom: 24,
                                            marginLeft: -5,
                                        }}
                                    />
                                    <MultiCheckedIconOtherComponent
                                        labelName="图表类型"
                                        iconArr={[
                                            {
                                                title: '散点图',
                                                value: 'scatter',
                                                icon: 'icon-g_scatter_plot',
                                                iconActive:
                                                    'icon-scatter_plot1',
                                                disabled:
                                                    plot_data.plots.type &&
                                                    !plot_data.plots.type
                                                        .scatter,
                                            },
                                            {
                                                title: '按组连线',
                                                value: 'polygon',
                                                icon: 'icon-g_group_connection',
                                                iconActive:
                                                    'icon-group_connection',
                                                disabled:
                                                    plot_data.plots.type &&
                                                    !plot_data.plots.type
                                                        .polygon,
                                            },
                                            {
                                                title: '置信椭圆',
                                                value: 'ellipse',
                                                icon: 'icon-g_confidence_ellipse',
                                                iconActive:
                                                    'icon-confidence_ellipse',
                                                disabled:
                                                    plot_data.plots.type &&
                                                    !plot_data.plots.type
                                                        .ellipse,
                                            },
                                        ]}
                                        checkedValue={chartSet.plot_type}
                                        labelNameStyle={{
                                            display: 'block',
                                            width: 86,
                                            minWidth: 86,
                                            marginRight: 21,
                                            marginBottom: 20,
                                        }}
                                        iconStyle={{
                                            fontSize: 34,
                                        }}
                                        iconContainerStyle={{
                                            marginBottom: 25,
                                            marginRight: 15,
                                            marginTop: 5,
                                        }}
                                        multiCheckedIconStyle={{
                                            paddingLeft: 5,
                                            marginTop: 0,
                                            marginBottom: 0,
                                            marginLeft: -5,
                                            alignItems: 'center',
                                        }}
                                        multiChange={(value, index) =>
                                            this.commonChange(
                                                value,
                                                'plot_type',
                                                'chartSet'
                                            )
                                        }
                                    />

                                    <LineStyleComponent
                                        value={chartSet.line_type}
                                        lineShapeArr={lineShapeArr}
                                        selectChange={(value) =>
                                            this.commonChange(
                                                value,
                                                'line_type',
                                                'chartSet'
                                            )
                                        }
                                        lineStyleBox={{
                                            display:
                                                plotTypeWidthDisplay[
                                                    chartSet.plot_type
                                                ],
                                            marginTop: 0,
                                            paddingLeft: 0,
                                            marginBottom: 30,
                                        }}
                                        labelNameStyle={{
                                            marginRight: 50,
                                        }}
                                    />

                                    <Transparency
                                        {...{
                                            min: 0,
                                            max: 1,
                                            step: 0.01,
                                            value: chartSet.opacity,
                                            labelName: '透明度',
                                            iconStyle: {
                                                marginLeft: 64,
                                            },
                                            sliderStyle: {
                                                width: 203,
                                            },
                                            transparencyStyle: {
                                                display:
                                                    plotTypeWidthDisplay[
                                                        chartSet.plot_type
                                                    ],
                                                marginBottom: 24,
                                            },
                                            onChange: (value) =>
                                                this.commonChange(
                                                    value,
                                                    'opacity',
                                                    'chartSet'
                                                ),
                                        }}
                                    />

                                    <MultiCheckboxComponent
                                        labelName="图表样式"
                                        checkedArr={[
                                            {
                                                label: '添加网格线',
                                                checked: chartSet.grid_enabled,
                                            },
                                            {
                                                label: '添加中心点连线',
                                                checked:
                                                    chartSet.radial_line_enabled,
                                            },
                                        ]}
                                        checkedContainer={{
                                            marginBottom: 10,
                                        }}
                                        checkedStyle={{
                                            marginLeft: 50,
                                        }}
                                        checkboxStyle={{
                                            marginRight: 5,
                                            marginBottom: 15,
                                        }}
                                        checkboxChartChange={(value, index) =>
                                            this.commonChange(
                                                value,
                                                chartStyleKeys[index],
                                                'chartSet'
                                            )
                                        }
                                    />

                                    <SingleCheckbox
                                        labelName="Pvalue"
                                        checkedName="显示"
                                        checked={chartSet.pvalue_title_enabled}
                                        checkedChange={(e) =>
                                            this.commonChange(
                                                e.target.checked,
                                                'pvalue_title_enabled',
                                                'chartSet'
                                            )
                                        }
                                        singleBoxStyle={{
                                            marginTop: 24,
                                            marginLeft: -5,
                                        }}
                                        labelNameStyle={{ marginRight: 21 }}
                                    />
                                    <ThemeSetRotateComponent
                                        labelName=" "
                                        rotateHide={true}
                                        colorBg={chartSet.pvalue_title_color}
                                        sizeValue={chartSet.pvalue_title_size}
                                        familyValue={chartSet.pvalue_title_font}
                                        colorClass="chartSet-pvalue-title-color"
                                        selectChange={(value, type) => {
                                            let font =
                                                type === 'size'
                                                    ? 'pvalue_title_size'
                                                    : 'pvalue_title_font';
                                            this.commonChange(
                                                value,
                                                font,
                                                'chartSet'
                                            );
                                        }}
                                        fontStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameStyle={{
                                            marginLeft: -5,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 10,
                                            marginLeft: -5,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                        colorWrapStyle={{
                                            paddingLeft: 10,
                                        }}
                                        themeBox={{
                                            display:
                                                chartSet.pvalue_title_enabled
                                                    ? 'block'
                                                    : 'none',
                                            marginTop: 20,
                                            paddingLeft: 10,
                                        }}
                                    />
                                </Panel>
                                <Panel
                                    key="groupSet"
                                    forceRender={true}
                                    className="header-new-location-set"
                                    header={
                                        <TooltipComponent
                                            content="分组设置"
                                            status={!!project_id}
                                        />
                                    }
                                    disabled={!project_id}
                                >
                                    <CheckboxGroupList
                                        labelName="显示分组"
                                        checkedList={groupSet.groupcheckedSet}
                                        checkedOptions={Object.keys(
                                            groupSet.groupCountSet
                                        )}
                                        checkedChange={(value) =>
                                            this.commonChange(
                                                value,
                                                'groupcheckedSet',
                                                'groupSet'
                                            )
                                        }
                                        checkedAllChange={(e) =>
                                            this.groupSetChange(
                                                e.target.checked,
                                                'groupcheckedSet',
                                                'groupSet'
                                            )
                                        }
                                    />
                                    <SelectComponent
                                        labelName="显示名称"
                                        value={groupSet.groupNameValue}
                                        selectArr={Object.keys(
                                            groupSet.groupCountSet
                                        )}
                                        selectBox={{
                                            paddingLeft: 0,
                                            marginBottom: 10,
                                        }}
                                        labelNameStyle={{ marginRight: 50 }}
                                        selectChange={(value) =>
                                            this.groupSetChange(
                                                value,
                                                'groupNameValue',
                                                'groupSet'
                                            )
                                        }
                                    />
                                    <Input
                                        addonBefore="TOP"
                                        value={groupSet.groupNameCount}
                                        style={{
                                            width: 242,
                                            marginLeft: 106,
                                            marginBottom: 30,
                                        }}
                                        onBlur={(e) =>
                                            this.blurChange(
                                                e.target.value,
                                                'groupNameCount',
                                                'groupSet'
                                            )
                                        }
                                        onChange={(e) =>
                                            this.groupSetChange(
                                                e.target.value,
                                                'groupNameCount',
                                                'groupSet'
                                            )
                                        }
                                    />
                                    <MultiSelectComponent
                                        {...{
                                            labelName: '点的形状',
                                            selectRightArr: symbolArr,
                                            selectLeftArr: Object.keys(
                                                groupSet.groupCountSet
                                            ),
                                            selectLeftValue:
                                                groupSet.groupSymbolLeft,
                                            selectRightValue:
                                                groupSet.groupSymbolRight,
                                            selectLeftChange: (value) =>
                                                this.groupSetChange(
                                                    value,
                                                    'groupSymbolLeft',
                                                    'groupSet'
                                                ),
                                            selectRightChange: (value) =>
                                                this.groupSetChange(
                                                    value,
                                                    'groupSymbolRight',
                                                    'groupSet'
                                                ),
                                            selectContainer: {
                                                marginBottom: 30,
                                            },
                                            selectStyle: {
                                                marginLeft: 50,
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
                                        labelName="点的大小"
                                        value={groupSet.dot_size}
                                        selectArr={dotSizeList}
                                        selectBox={{
                                            paddingLeft: 0,
                                            marginBottom: 30,
                                        }}
                                        labelNameStyle={{ marginRight: 50 }}
                                        selectChange={(value) =>
                                            this.commonChange(
                                                value,
                                                'dot_size',
                                                'groupSet'
                                            )
                                        }
                                    />
                                </Panel>
                                <Panel
                                    key="paramSet"
                                    forceRender={true}
                                    className="header-new-location-set"
                                    header={
                                        <TooltipComponent
                                            content="物种和因子设置"
                                            status={!!project_id}
                                        />
                                    }
                                    disabled={!project_id}
                                >
                                    <ThemeSetRotateComponent
                                        labelName="物种"
                                        rotateHide={true}
                                        colorBg={paramSet.species_text_color}
                                        sizeValue={paramSet.species_text_size}
                                        familyValue={paramSet.species_text_font}
                                        colorClass="paramSet-species-color"
                                        selectChange={(value, type) => {
                                            let font =
                                                type === 'size'
                                                    ? 'species_text_size'
                                                    : 'species_text_font';
                                            this.commonChange(
                                                value,
                                                font,
                                                'paramSet'
                                            );
                                        }}
                                        fontStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameStyle={{
                                            marginLeft: -5,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 10,
                                            marginLeft: -5,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                        colorWrapStyle={{
                                            paddingLeft: 10,
                                        }}
                                        themeBox={{
                                            marginTop: 20,
                                            paddingLeft: 10,
                                        }}
                                    />
                                    <InputAddComponent
                                        labelName="物种数量"
                                        inputValue={paramSet.species_count}
                                        labelNameStyle={{ marginRight: 30 }}
                                        inputAddonStyle={{
                                            marginLeft: 15,
                                            marginTop: 30,
                                            marginBottom: 30,
                                        }}
                                        onBlur={(e) =>
                                            this.blurChange(
                                                e.target.value,
                                                'species_count',
                                                'paramSet'
                                            )
                                        }
                                        onChange={(e) =>
                                            this.paramSetChange(
                                                e.target.value,
                                                'species_count',
                                                'paramSet'
                                            )
                                        }
                                    />
                                    <ThemeSetRotateComponent
                                        labelName="因子"
                                        rotateHide={true}
                                        colorBg={paramSet.factor_text_color}
                                        sizeValue={paramSet.factor_text_size}
                                        familyValue={paramSet.factor_text_font}
                                        colorClass="paramSet-factor-color"
                                        selectChange={(value, type) => {
                                            let font =
                                                type === 'size'
                                                    ? 'factor_text_size'
                                                    : 'factor_text_font';
                                            this.commonChange(
                                                value,
                                                font,
                                                'paramSet'
                                            );
                                        }}
                                        fontStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameStyle={{
                                            marginLeft: -5,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 10,
                                            marginLeft: -5,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                        colorWrapStyle={{
                                            paddingLeft: 10,
                                        }}
                                        themeBox={{
                                            marginTop: 24,
                                            marginBottom: 24,
                                            paddingLeft: 10,
                                        }}
                                    />
                                    <CheckboxGroupList
                                        labelName="显示因子"
                                        checkboxGroupTitle="全部因子"
                                        checkedList={paramSet.factors}
                                        checkedOptions={paramSet.factorsAll}
                                        checkedChange={(value) =>
                                            this.commonChange(
                                                value,
                                                'factors',
                                                'paramSet'
                                            )
                                        }
                                        checkedAllChange={(e) =>
                                            this.paramSetChange(
                                                e.target.checked,
                                                'factorsAll',
                                                'paramSet'
                                            )
                                        }
                                        boxStyle={{ marginLeft: 15 }}
                                        checkboxWrapStyle={{ marginLeft: 41 }}
                                    />
                                </Panel>
                                <Panel
                                    key="themeSet"
                                    forceRender={true}
                                    className="header-new-location-set"
                                    header={
                                        <TooltipComponent
                                            content="主标题设置"
                                            status={!!project_id}
                                        />
                                    }
                                    disabled={!project_id}
                                >
                                    <ThemeSetComponent
                                        inputValue={themeSet.main_title}
                                        colorBg={themeSet.main_title_color}
                                        sizeValue={themeSet.main_title_size}
                                        familyValue={themeSet.main_title_font}
                                        colorClass="themeSet-title-color"
                                        inputChange={(e) =>
                                            this.commonChange(
                                                e.target.value,
                                                'main_title',
                                                'themeSet'
                                            )
                                        }
                                        selectChange={(value, type) => {
                                            let font =
                                                type === 'size'
                                                    ? 'main_title_size'
                                                    : 'main_title_font';
                                            this.commonChange(
                                                value,
                                                font,
                                                'themeSet'
                                            );
                                        }}
                                        themeBox={{ paddingLeft: 10 }}
                                        titleStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameStyle={{
                                            marginLeft: -5,
                                            marginRight: 10,
                                        }}
                                        fontStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 10,
                                            marginLeft: -5,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        inputStyle={{
                                            width: 210,
                                        }}
                                        colorWrapStyle={{
                                            paddingLeft: 10,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                    />
                                </Panel>
                                <Panel
                                    key="xAxisSet"
                                    forceRender={true}
                                    className="header-new-location-set"
                                    header={
                                        <TooltipComponent
                                            content="X轴设置"
                                            status={!!project_id}
                                        />
                                    }
                                    disabled={!project_id}
                                >
                                    <ThemeSetComponent
                                        inputValue={xAxisSet.x_title}
                                        colorBg={xAxisSet.x_title_color}
                                        sizeValue={xAxisSet.x_title_size}
                                        familyValue={xAxisSet.x_title_font}
                                        colorClass="xAxisSet-title-color"
                                        inputChange={(e) =>
                                            this.commonChange(
                                                e.target.value,
                                                'x_title',
                                                'xAxisSet'
                                            )
                                        }
                                        selectChange={(value, type) => {
                                            let font =
                                                type === 'size'
                                                    ? 'x_title_size'
                                                    : 'x_title_font';
                                            this.commonChange(
                                                value,
                                                font,
                                                'xAxisSet'
                                            );
                                        }}
                                        themeBox={{
                                            paddingLeft: 10,
                                        }}
                                        titleStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameStyle={{
                                            marginLeft: -5,
                                            marginRight: 10,
                                        }}
                                        fontStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 10,
                                            marginLeft: -5,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        inputStyle={{
                                            width: 210,
                                        }}
                                        colorWrapStyle={{
                                            paddingLeft: 10,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                    />
                                    <ThemeSetRotateComponent
                                        rotateArr={rotateArr}
                                        colorBg={xAxisSet.x_text_color}
                                        sizeValue={xAxisSet.x_text_size}
                                        familyValue={xAxisSet.x_text_font}
                                        rotateValue={xAxisSet.x_text_rotate}
                                        colorClass="xAxisSet-text-color"
                                        selectChange={(value, type) => {
                                            let font =
                                                type === 'size'
                                                    ? 'x_text_size'
                                                    : type === 'family'
                                                    ? 'x_text_font'
                                                    : 'x_text_rotate';
                                            this.commonChange(
                                                value,
                                                font,
                                                'xAxisSet'
                                            );
                                        }}
                                        fontStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameStyle={{
                                            marginLeft: -5,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 10,
                                            marginLeft: -5,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                        colorWrapStyle={{
                                            paddingLeft: 10,
                                        }}
                                        themeBox={{
                                            marginTop: 20,
                                            paddingLeft: 10,
                                        }}
                                        rotateBox={{
                                            paddingLeft: 10,
                                        }}
                                    />
                                </Panel>

                                <Panel
                                    key="yAxisSet"
                                    forceRender={true}
                                    className="header-new-location-set"
                                    header={
                                        <TooltipComponent
                                            content="Y轴设置"
                                            status={!!project_id}
                                        />
                                    }
                                    disabled={!project_id}
                                >
                                    <ThemeSetComponent
                                        inputValue={yAxisSet.y_title}
                                        colorBg={yAxisSet.y_title_color}
                                        sizeValue={yAxisSet.y_title_size}
                                        familyValue={yAxisSet.y_title_font}
                                        colorClass="yAxisSet-title-color"
                                        inputChange={(e) =>
                                            this.commonChange(
                                                e.target.value,
                                                'y_title',
                                                'yAxisSet'
                                            )
                                        }
                                        selectChange={(value, type) => {
                                            let font =
                                                type === 'size'
                                                    ? 'y_title_size'
                                                    : 'y_title_font';
                                            this.commonChange(
                                                value,
                                                font,
                                                'yAxisSet'
                                            );
                                        }}
                                        themeBox={{
                                            paddingLeft: 10,
                                        }}
                                        titleStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameStyle={{
                                            marginLeft: -5,
                                            marginRight: 10,
                                        }}
                                        fontStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 10,
                                            marginLeft: -5,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        inputStyle={{
                                            width: 210,
                                        }}
                                        colorWrapStyle={{
                                            paddingLeft: 10,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                    />
                                    <ThemeSetRotateComponent
                                        rotateHide={true}
                                        colorBg={yAxisSet.y_text_color}
                                        sizeValue={yAxisSet.y_text_size}
                                        familyValue={yAxisSet.y_text_font}
                                        colorClass="yAxisSet-text-color"
                                        selectChange={(value, type) => {
                                            let font =
                                                type === 'size'
                                                    ? 'y_text_size'
                                                    : 'y_text_font';
                                            this.commonChange(
                                                value,
                                                font,
                                                'yAxisSet'
                                            );
                                        }}
                                        fontStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameStyle={{
                                            marginLeft: -5,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 10,
                                            marginLeft: -5,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                        colorWrapStyle={{
                                            paddingLeft: 10,
                                        }}
                                        themeBox={{
                                            marginTop: 20,
                                            paddingLeft: 10,
                                        }}
                                    />
                                </Panel>
                                <Panel
                                    key="legendSet"
                                    forceRender={true}
                                    className="header-new-location-set"
                                    header={
                                        <TooltipComponent
                                            content="图例设置"
                                            status={!!project_id}
                                        />
                                    }
                                    disabled={!project_id}
                                >
                                    <ThemeSetComponent
                                        inputValue={legendSet.legend_title}
                                        colorBg={legendSet.legend_title_color}
                                        sizeValue={legendSet.legend_title_size}
                                        familyValue={
                                            legendSet.legend_title_font
                                        }
                                        colorClass="legendSet-title-color"
                                        inputChange={(e) =>
                                            this.commonChange(
                                                e.target.value,
                                                'legend_title',
                                                'legendSet'
                                            )
                                        }
                                        selectChange={(value, type) => {
                                            let font =
                                                type === 'size'
                                                    ? 'legend_title_size'
                                                    : 'legend_title_font';
                                            this.commonChange(
                                                value,
                                                font,
                                                'legendSet'
                                            );
                                        }}
                                        themeBox={{
                                            paddingLeft: 10,
                                        }}
                                        titleStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameStyle={{
                                            marginLeft: -5,
                                            marginRight: 10,
                                        }}
                                        fontStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 10,
                                            marginLeft: -5,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        inputStyle={{
                                            width: 210,
                                        }}
                                        colorWrapStyle={{
                                            paddingLeft: 10,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                    />
                                    <ThemeSetRotateComponent
                                        rotateHide={true}
                                        colorBg={legendSet.legend_text_color}
                                        sizeValue={legendSet.legend_text_size}
                                        familyValue={legendSet.legend_text_font}
                                        colorClass="legendSet-text-color"
                                        selectChange={(value, type) => {
                                            let font =
                                                type === 'size'
                                                    ? 'legend_text_size'
                                                    : 'legend_text_font';
                                            this.commonChange(
                                                value,
                                                font,
                                                'legendSet'
                                            );
                                        }}
                                        fontStyle={{
                                            paddingLeft: 10,
                                        }}
                                        labelNameStyle={{
                                            marginLeft: -5,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 10,
                                            marginLeft: -5,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                        colorWrapStyle={{
                                            paddingLeft: 10,
                                        }}
                                        themeBox={{
                                            marginTop: 20,
                                            paddingLeft: 10,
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
