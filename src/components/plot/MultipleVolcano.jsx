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
    NodeSizeInput,
    CustomRadioComponent,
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
import { marginTop5, markersArr } from '../../utils/commonData';
import {
    cloudPlotMsgSuccess,
    columnsData,
    symbolArr,
    width,
} from '../../utils/utils';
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
import multiDifferenceVolcano from '@/libs/custom/multiDifferenceVolcano';
import { history } from '../../App';
import '../../style/manhattanPlot.less';

const { Panel } = Collapse;

let timerInput = null;
const fcRe = /^(100|[1-9][0-9]?(\.[0-9]{0,2})?)?$/;
const levelRe = /^(1|0(\.[0-9]{0,2})?)?$/;
const widthRe = /^((0|[1-9]+[0-9]*)(\.[0-9]*)?)?$/;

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

// 表格数据字段
const tableDataKeys = {
    0: {
        data: 'data',
        columns: 'columns',
        path: 'data_file',
    },
};

const chartFields = [
    'chartSet',
    'scatterSet',
    'geneSet',
    'compareSet',
    'themeSet',
    'xAxisSet',
    'yAxisSet',
    'legendSet',
];

const collapseArr = [
    {
        type: 'chartSet',
        colorKey: 'scatter_up_color',
        id: '#chartSet-scatter-up-color',
    },
    {
        type: 'chartSet',
        colorKey: 'scatter_down_color',
        id: '#chartSet-scatter-down-color',
    },
    {
        type: 'scatterSet',
        colorKey: 'bar_color',
        id: '#scatterSet-bar-color',
    },
    {
        type: 'compareSet',
        colorKey: 'compare_label_color',
        id: '#compareSet-compare-label-color',
    },
    {
        type: 'geneSet',
        colorKey: 'gene_label_color',
        id: '#geneSet-gene-label-color',
    },
    {
        type: 'themeSet',
        colorKey: 'main_title_color',
        id: '#themeSet-title-color',
    },
    {
        type: 'xAxisSet',
        colorKey: 'x_title_color',
        id: '#xAxisSet-x-title-color',
    },
    {
        type: 'xAxisSet',
        colorKey: 'x_text_color',
        id: '#xAxisSet-x-text-color',
    },
    {
        type: 'yAxisSet',
        colorKey: 'y_title_color',
        id: '#yAxisSet-y-title-color',
    },
    {
        type: 'yAxisSet',
        colorKey: 'y_text_color',
        id: '#yAxisSet-y-text-color',
    },
    {
        type: 'legendSet',
        colorKey: 'legend_group_text_color',
        id: '#legendSet-group-text-color',
    },
];

// 失焦默认值
const blurDefault = {
    width: 100,
    height: 100,
    FC: 2,
    sigLevel: 0.05,
};

const chartColorsArr = [...discreteColors_first, ...discreateColorIconSpecies];
const chartColors = {
    ...discreteColorsCollection,
    ...discreateColorSpecies,
};
const customFontSizes = [
    5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
    25, 26, 27, 28, 29, 30,
];
const customFontWeights = [
    {
        name: 'Normal-Bold',
        value: '500',
    },
    {
        name: 'Medium-Bold',
        value: '700',
    },
    {
        name: 'Extra-Bold',
        value: '900',
    },
];
const barSpaceList = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

const scatterSizeList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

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

const CustomTextarea = memo((props) => {
    return (
        <div style={{ display: 'flex' }}>
            <span>标记基因</span>
            <Input.TextArea
                value={props.textareaValue}
                onChange={props.textareaChange}
                style={{ height: 120, width: 210, marginLeft: 50 }}
                placeholder={`一行一个标记基因,如下：\nScatter1\nScatter2\nScatter3`}
            />
        </div>
    );
});

const geneKeys = {
    family: 'gene_label_font',
    size: 'gene_label_size',
};

const compareKeys = {
    family: 'compare_label_font',
    size: 'compare_label_size',
};

const mainTitleKeys = {
    family: 'main_title_font',
    size: 'main_title_size',
};
const xTitleKeys = {
    family: 'x_title_font',
    size: 'x_title_size',
};
const yTitleKeys = {
    family: 'y_title_font',
    size: 'y_title_size',
};
const yTextKeys = {
    family: 'y_text_font',
    size: 'y_text_size',
};

const legendKeys = {
    family: 'legend_group_text_font',
    size: 'legend_group_text_size',
};

const analysis = {
    FC: 2,
    sigLevel: 0.05,
};

const chart = {
    // 绘图参数
    chartSet: {
        width: 100,
        height: 100,

        scatter_up_color: '#f44336',
        scatter_down_color: '#2196f3',
    },
    scatterSet: {
        scatter_type: 'manual',
        scatter_size: 3,
        scatter_minradius: 3,
        scatter_maxradius: 20,
        scatter_symbol: 'circle',
        bar_color: '#ddd',
        bar_opacity: 0.4,
        bar_space: 10,
    },
    geneSet: {
        gene_label: '',
        gene_label_size: 12,
        gene_label_font: 'Arial',
        gene_label_color: '#000',
        gene_label_weight: '500',
    },
    compareSet: {
        category_color: [],
        compare_color: 'Refresh',
        compare_opacity: 1,
        compare_label_enabled: true,
        compare_label_size: 14,
        compare_label_color: '#fff',
        compare_label_font: 'Arial',
        compare_label_weight: '500',
    },
    themeSet: {
        main_title: '',
        main_title_font: 'Arial',
        main_title_size: 14,
        main_title_color: '#000000',
    },
    xAxisSet: {
        x_title: '',
        x_title_size: 14,
        x_title_font: 'Arial',
        x_title_color: '#000000',
    },
    yAxisSet: {
        y_title: 'Log2FoldChange',
        y_title_size: 14,
        y_title_font: 'Arial',
        y_title_color: '#000000',
        y_text_size: 12,
        y_text_font: 'Arial',
        y_text_color: '#000000',
    },
    legendSet: {
        legend_group_enabled: true,
        legend_group_text_size: 12,
        legend_group_text_font: 'Arial',
        legend_group_text_color: '#000000',
    },
};

export default class MultipleVolcano extends Component {
    state = {
        tab: 0,
        project_id: '',
        submitState: 0,
        columns: [],
        data: [],
        data_file: '',
        plot_data: [],

        ...analysis,
        no_diff_value: analysis.FC,

        ...JSON.parse(JSON.stringify(chart)),
    };

    componentDidMount() {
        const { state } = this.props.location;
        if (getSessionStorage('MultipleVolcano')) {
            // 从本地获取数据
            this.setState(
                {
                    ...getSessionStorage('MultipleVolcano', true),
                },
                () => {
                    this.setStateCallback();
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
        removeSessionStorage('MultipleVolcano');
        window.removeEventListener('resize', this.resizeChange);
    }

    // 提交分析
    submitFn = () => {
        let { submitState, data_file, FC, sigLevel } = this.state;
        if (!data_file) {
            let msg = !data_file ? '请上传数据文件！' : '请上传分组文件！';
            message.warning(msg);
            return;
        } else if (submitState === 2) return;
        this.setState({
            submitState: 2,
        });
        let {
            chartSet,
            scatterSet,
            geneSet,
            compareSet,
            themeSet,
            xAxisSet,
            yAxisSet,
            legendSet,
        } = this.initialState();
        handleFetchPostJson(cloudApi.MultipleVolcano, {
            data_file,
            plot_param: {
                FC,
                sigLevel,

                ...chartSet,
                ...scatterSet,
                ...geneSet,
                ...compareSet,
                ...themeSet,
                ...xAxisSet,
                ...yAxisSet,
                ...legendSet,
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
        const { project_id, FC, sigLevel } = this.state;
        if (!project_id) return;

        handleFetchPut(cloudApi.MultipleVolcano, {
            project_id,
            plot_param: {
                FC,
                sigLevel,
                ...assignChartParams(chartFields, this.state),
            },
        })
            .then(({ data }) => {
                if (data.code === 2000) {
                    // TODO：因数据过大暂停保存本地 后期考虑使用IndexDB
                    // setSessionStorage('MultipleVolcano', this.state);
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
        handleFetchGet(`${cloudApi.MultipleVolcano}${pathname}`)
            .then(({ data }) => {
                if (data.code === 2000) {
                    let tab = id ? 1 : 0;
                    let submitState = id ? 1 : 0;
                    const dataTable = columnsData(data.data_file);

                    this.setState(
                        {
                            ...this.restoreState(
                                data.plot_data,
                                data.param_data
                            ),
                            ...this.initialState(
                                data.plot_data,
                                data.param_data
                            ),
                            tab,
                            submitState,
                            project_id: id,
                            plot_data: data.plot_data,
                            data: dataTable.data,
                            columns: dataTable.columns,
                            data_file: data.data_file.data_path,
                        },
                        () => {
                            this.setStateCallback();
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

    // 获取颜色值
    getCategoryColor = (data, states) => {
        let category_color = [];
        let tmpCategoryColor = states.compareSet.category_color;
        const colors = chartColors[states.compareSet.compare_color];
        data.forEach((item, index) => {
            category_color.push({
                name: item.group,
                selected: tmpCategoryColor[index]
                    ? tmpCategoryColor[index].selected
                    : !index,
                color: tmpCategoryColor[index]
                    ? tmpCategoryColor[index].color
                    : colors[index % colors.length],
            });
        });
        states.compareSet.category_color = category_color;
        return states;
    };

    // 初始化状态
    initialState = (data = [], params) => {
        if (params) return;
        let states = JSON.parse(JSON.stringify(chart));

        return {
            ...analysis,
            ...this.getCategoryColor(data, states),
            no_diff_value: analysis.FC,
        };
    };

    // 还原状态
    restoreState = (data = [], params) => {
        if (!params) return;
        let states = getChartParams(chartFields, this.state);
        let { FC, sigLevel, ...other } = params;

        for (let key in other) {
            let value = other[key];
            for (let name in states) {
                if (states[name].hasOwnProperty(key)) {
                    states[name][key] = value;
                }
            }
        }

        return {
            FC,
            sigLevel,
            ...this.getCategoryColor(data, states),
            no_diff_value: FC,
        };
    };

    draw = (isSaveArg) => {
        let {
            no_diff_value,
            plot_data,
            chartSet,
            scatterSet,
            geneSet,
            compareSet,
            themeSet,
            xAxisSet,
            yAxisSet,
            legendSet,
        } = this.state;
        let compare_colors = [];
        let gene_labels = geneSet.gene_label.split('\n');
        compareSet.category_color.forEach((item) => {
            compare_colors.push(item.color);
        });

        multiDifferenceVolcano({
            selector: '#multi-difference-volcano',
            data: plot_data,
            no_diff_value,

            gene_labels,
            compare_colors,

            ...chartSet,
            ...scatterSet,
            ...geneSet,
            ...compareSet,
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
        let time = 500;
        let isSave = event ? true : false;
        this.setStateCallback(isSave, time);
    };

    setStateCallback = (isSave, time = 0) => {
        let isSaveArg = isSave ? false : !!this.state.project_id;
        clearTimeout(timerInput);
        timerInput = setTimeout(() => {
            this.draw(isSaveArg);
            clearTimeout(timerInput);
        }, time);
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
                // setSessionStorage('MultipleVolcano', this.state);
            }
            if (!(type === 'delete' && !value)) {
                this.getResultFn(this.state.project_id);
            }
        });
    };

    // 下载
    downloadButton = (type, filename = 'MultipleVolcano') => {
        const { plot_data } = this.state;
        if (!plot_data.length) return;
        let svg = document.querySelector('#multi-difference-volcano svg');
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
    callBackFile = (complex, type, index, data) => {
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

    // 分析参数事件
    dataChange = (value, key) => {
        if (key === 'FC') {
            if (!fcRe.test(value)) return;
        } else {
            if (!levelRe.test(value)) return;
        }
        this.setState({
            [key]: value,
            submitState: 0,
        });
    };

    // 输入框失焦-分析参数
    dataBlurChange = (value, key) => {
        if (key === 'FC') {
            if (value >= 1) return;
        } else if (key === 'sigLevel') {
            if (Number(value)) return;
        }
        let state = this.state;
        state[key] = blurDefault[key];
        this.setState(state);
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

    // 颜色事件
    bindColpickMethods = (selector, name, key) => {
        const state = this.state;
        $(selector).colpick({
            layout: 'rgbhex',
            livePreview: true,
            color: state[name][key],
            onSubmit: (hsb, hex, rgb, el) => {
                let color = '#' + hex;
                this.state[name][key] = color;
                this.setState({ ...this.state }, () => {
                    this.setStateCallback();
                });
                $(el).colpickHide();
            },
        });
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
        if (key === 'width' || key === 'height') {
            if (!widthRe.test(value)) return;
        }
        state[name][key] = value;
        this.setState(state, this.resizeChange);
    };

    // 比较组事件-需要判断
    compareSetChange = (value, key, name) => {
        let state = this.state;
        let colors = chartColors[value];
        state[name][key] = value;
        state.compareSet.category_color.forEach((item, index) => {
            item.color = colors[index % colors.length];
        });
        this.setState(state, this.setStateCallback);
    };

    // 输入框失焦-图表调整
    blurChange = (value, key, name) => {
        if (value) return;
        let state = this.state;
        state[name][key] = blurDefault[key];
        this.setState(state, this.setStateCallback);
    };

    // 图表颜色弹框事件
    modalChange = () => {
        this.setState({
            modalVisible: true,
        });
    };

    // 图表颜色回调事件
    colorsCallback = (type, category_color, color_name) => {
        let { compareSet } = this.state;
        compareSet.compare_color = color_name;
        compareSet.category_color = category_color;
        this.setState(
            {
                compareSet,
                modalVisible: false,
            },
            () => {
                if (type === 'ok') {
                    this.setStateCallback();
                }
            }
        );
    };

    render() {
        let {
            tab,
            data,
            columns,
            data_file,
            submitState,
            project_id,

            modalVisible,

            FC,
            sigLevel,

            chartSet,
            scatterSet,
            geneSet,
            compareSet,
            themeSet,
            xAxisSet,
            yAxisSet,
            legendSet,
        } = this.state;
        return (
            <div className="plot">
                <ColorModalOtherComponent
                    {...{
                        modalVisible: modalVisible,
                        color_name: compareSet.compare_color,
                        category_color: compareSet.category_color,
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
                                display: 'grid',
                                justifyItems:
                                    chartSet.width >= 100
                                        ? 'inherit'
                                        : 'center',
                                alignItems:
                                    chartSet.height >= 100
                                        ? 'inherit'
                                        : 'center',
                                minHeight: 400,
                                height: 'calc(100% - 110px)',
                            }}
                        >
                            <div
                                id="multi-difference-volcano"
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
                            uploadFileTile={['数据文件']}
                            args={this.props.args}
                            submitImg={this.submitFn}
                            callBackFile={this.callBackFile}
                            data={data}
                            columns={columns}
                            plot_file_path={data_file}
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
                            <InputAddComponent
                                labelName="差异倍数"
                                inputValue={FC}
                                labelNameStyle={{
                                    marginRight: 32,
                                    fontSize: 14,
                                }}
                                inputAddonStyle={{
                                    marginTop: 30,
                                    marginBottom: 30,
                                }}
                                inputStyle={{ width: 220 }}
                                placeholder="默认值为2，取值范围[1,100]"
                                onBlur={(e) =>
                                    this.dataBlurChange(e.target.value, 'FC')
                                }
                                onChange={(e) =>
                                    this.dataChange(e.target.value, 'FC')
                                }
                            />
                            <InputAddComponent
                                labelName="显著性水平"
                                inputValue={sigLevel}
                                labelNameStyle={{
                                    marginRight: 18,
                                    fontSize: 14,
                                }}
                                inputAddonStyle={{
                                    marginTop: 30,
                                    marginBottom: 30,
                                }}
                                inputStyle={{ width: 220 }}
                                placeholder="默认值为0.05，取值范围(0,1]"
                                onBlur={(e) =>
                                    this.dataBlurChange(
                                        e.target.value,
                                        'sigLevel'
                                    )
                                }
                                onChange={(e) =>
                                    this.dataChange(e.target.value, 'sigLevel')
                                }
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

                                    <CustomColorComponent
                                        labelName="up"
                                        colorBg={chartSet.scatter_up_color}
                                        colorClass="chartSet-scatter-up-color"
                                        customColorStyle={{
                                            marginTop: 25,
                                            paddingLeft: 0,
                                            marginBottom: 25,
                                        }}
                                        labelNameStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 21,
                                        }}
                                        customTemplatStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                    />
                                    <CustomColorComponent
                                        labelName="down"
                                        colorBg={chartSet.scatter_down_color}
                                        colorClass="chartSet-scatter-down-color"
                                        customColorStyle={{
                                            marginTop: 25,
                                            paddingLeft: 0,
                                            marginBottom: 25,
                                        }}
                                        labelNameStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 21,
                                        }}
                                        customTemplatStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                    />
                                </Panel>
                                <Panel
                                    key="scatterSet"
                                    forceRender={true}
                                    className="header-new-location-set"
                                    header={
                                        <TooltipComponent
                                            content="散点设置"
                                            status={!!project_id}
                                        />
                                    }
                                    disabled={!project_id}
                                >
                                    <RadioWordwrap
                                        labelName="散点大小"
                                        value={scatterSet.scatter_type}
                                        radioArr={[
                                            {
                                                name: '手动选择',
                                                value: 'manual',
                                            },
                                            {
                                                name: '-log10pvalue',
                                                value: 'pvalue',
                                            },
                                        ]}
                                        labelNameStyle={{ marginRight: 51 }}
                                        radioStyle={{ marginBottom: 24 }}
                                        radioChange={(value) =>
                                            this.commonChange(
                                                value,
                                                'scatter_type',
                                                'scatterSet'
                                            )
                                        }
                                    />
                                    <SelectComponent
                                        labelName="散点大小"
                                        value={scatterSet.scatter_size}
                                        selectArr={scatterSizeList}
                                        selectBox={{
                                            display:
                                                scatterSet.scatter_type ===
                                                'manual'
                                                    ? 'flex'
                                                    : 'none',
                                            paddingLeft: 0,
                                            marginBottom: 30,
                                        }}
                                        labelNameStyle={{ marginRight: 50 }}
                                        selectChange={(value) =>
                                            this.commonChange(
                                                value,
                                                'scatter_size',
                                                'scatterSet'
                                            )
                                        }
                                    />
                                    <NodeSizeInput
                                        iconType="none"
                                        labelName="最小半径比例"
                                        inputDisabled={true}
                                        startMin={1}
                                        sliderMin={1}
                                        sliderMax={15}
                                        endMax={15}
                                        sliderValue={Number(
                                            scatterSet.scatter_minradius
                                        )}
                                        sliderChange={(value) =>
                                            this.chartSetChange(
                                                value,
                                                'scatter_minradius',
                                                'scatterSet'
                                            )
                                        }
                                        inputValue={
                                            scatterSet.scatter_minradius
                                        }
                                        iconStyle={{
                                            display: 'none',
                                        }}
                                        labelNameStyle={{
                                            marginRight: 12,
                                            marginLeft: -5,
                                        }}
                                        nodeSizeStyle={{
                                            display:
                                                scatterSet.scatter_type ===
                                                'manual'
                                                    ? 'none'
                                                    : 'flex',
                                            marginTop: 20,
                                        }}
                                        radioStyle={{
                                            display: 'none',
                                        }}
                                        nodeSizeWrap={{
                                            marginTop: 3,
                                        }}
                                        sliderStyle={{ width: 250 }}
                                    />
                                    <NodeSizeInput
                                        iconType="none"
                                        labelName="最大半径比例"
                                        inputDisabled={true}
                                        startMin={16}
                                        sliderMin={16}
                                        sliderMax={60}
                                        endMax={60}
                                        sliderValue={Number(
                                            scatterSet.scatter_maxradius
                                        )}
                                        sliderChange={(value) =>
                                            this.chartSetChange(
                                                value,
                                                'scatter_maxradius',
                                                'scatterSet'
                                            )
                                        }
                                        inputValue={
                                            scatterSet.scatter_maxradius
                                        }
                                        iconStyle={{
                                            display: 'none',
                                        }}
                                        labelNameStyle={{
                                            marginRight: 12,
                                            marginLeft: -5,
                                        }}
                                        nodeSizeStyle={{
                                            display:
                                                scatterSet.scatter_type ===
                                                'manual'
                                                    ? 'none'
                                                    : 'flex',
                                            marginTop: 20,
                                            marginBottom: 24,
                                        }}
                                        radioStyle={{
                                            display: 'none',
                                        }}
                                        nodeSizeWrap={{
                                            marginTop: 3,
                                        }}
                                        sliderStyle={{ width: 250 }}
                                    />
                                    <SelectComponent
                                        labelName="散点形状"
                                        selectArr={symbolArr}
                                        value={scatterSet.scatter_symbol}
                                        selectBox={{
                                            paddingLeft: 0,
                                            marginBottom: 30,
                                        }}
                                        labelNameStyle={{ marginRight: 50 }}
                                        selectChange={(value) =>
                                            this.commonChange(
                                                value,
                                                'scatter_symbol',
                                                'scatterSet'
                                            )
                                        }
                                    />
                                    <CustomColorComponent
                                        colorBg={scatterSet.bar_color}
                                        labelName="背景颜色"
                                        colorClass="scatterSet-bar-color"
                                        customColorStyle={{
                                            marginTop: 25,
                                            paddingLeft: 0,
                                        }}
                                        labelNameStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 21,
                                        }}
                                        customTemplatStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                    />
                                    <Transparency
                                        {...{
                                            min: 0,
                                            max: 1,
                                            step: 0.01,
                                            labelName: '背景透明度',
                                            value: scatterSet.bar_opacity,
                                            iconStyle: {
                                                marginLeft: 37,
                                            },
                                            sliderStyle: {
                                                width: 200,
                                            },
                                            transparencyStyle: {
                                                marginTop: 25,
                                            },
                                            onChange: (value) =>
                                                this.chartSetChange(
                                                    value,
                                                    'bar_opacity',
                                                    'scatterSet'
                                                ),
                                        }}
                                    />
                                    <SelectComponent
                                        labelName="背景间距"
                                        value={scatterSet.bar_space}
                                        selectArr={barSpaceList}
                                        selectBox={{
                                            paddingLeft: 0,
                                            marginTop: 24,
                                        }}
                                        labelNameStyle={{ marginRight: 50 }}
                                        selectChange={(value) =>
                                            this.commonChange(
                                                value,
                                                'bar_space',
                                                'scatterSet'
                                            )
                                        }
                                    />
                                </Panel>
                                <Panel
                                    key="geneSet"
                                    forceRender={true}
                                    className="header-new-location-set"
                                    header={
                                        <TooltipComponent
                                            content="标记基因设置"
                                            status={!!project_id}
                                        />
                                    }
                                    disabled={!project_id}
                                >
                                    <CustomTextarea
                                        textareaValue={geneSet.gene_label}
                                        textareaChange={(e) =>
                                            this.chartSetChange(
                                                e.target.value,
                                                'gene_label',
                                                'geneSet'
                                            )
                                        }
                                    />
                                    <ThemeSetRotateComponent
                                        rotateHide={true}
                                        sizeArr={customFontSizes}
                                        colorBg={geneSet.gene_label_color}
                                        sizeValue={geneSet.gene_label_size}
                                        familyValue={geneSet.gene_label_font}
                                        colorClass="geneSet-gene-label-color"
                                        selectChange={(value, type) =>
                                            this.commonChange(
                                                value,
                                                geneKeys[type],
                                                'geneSet'
                                            )
                                        }
                                        labelNameStyle={{
                                            display: 'none',
                                            marginLeft: -5,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 20,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                        themeBox={{
                                            marginTop: 20,
                                            paddingLeft: 0,
                                        }}
                                    />
                                    <SelectComponent
                                        labelName="字重"
                                        selectArr={customFontWeights}
                                        value={geneSet.gene_label_weight}
                                        selectBox={{
                                            paddingLeft: 0,
                                            marginTop: 20,
                                            marginBottom: 30,
                                        }}
                                        selectStyle={{ width: 210 }}
                                        labelNameStyle={{ marginRight: 78 }}
                                        selectChange={(value) =>
                                            this.commonChange(
                                                value,
                                                'gene_label_weight',
                                                'geneSet'
                                            )
                                        }
                                    />
                                </Panel>
                                <Panel
                                    key="compareSet"
                                    forceRender={true}
                                    className="header-new-location-set"
                                    header={
                                        <TooltipComponent
                                            content="比较组设置"
                                            status={!!project_id}
                                        />
                                    }
                                    disabled={!project_id}
                                >
                                    <ChartColorsComponent
                                        labelName="颜色"
                                        customColor={true}
                                        colorArrIcon={chartColorsArr}
                                        selectValue={compareSet.compare_color}
                                        selectChange={(value) =>
                                            this.compareSetChange(
                                                value,
                                                'compare_color',
                                                'compareSet'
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
                                    <Transparency
                                        {...{
                                            min: 0,
                                            max: 1,
                                            step: 0.01,
                                            labelName: '透明度',
                                            value: compareSet.compare_opacity,
                                            iconStyle: {
                                                marginLeft: 64,
                                            },
                                            sliderStyle: {
                                                width: 200,
                                            },
                                            transparencyStyle: {
                                                marginTop: 25,
                                            },
                                            onChange: (value) =>
                                                this.chartSetChange(
                                                    value,
                                                    'compare_opacity',
                                                    'compareSet'
                                                ),
                                        }}
                                    />
                                    <SingleCheckbox
                                        labelName="标签"
                                        checkedName="显示"
                                        checked={
                                            compareSet.compare_label_enabled
                                        }
                                        checkedChange={(e) =>
                                            this.commonChange(
                                                e.target.checked,
                                                'compare_label_enabled',
                                                'compareSet'
                                            )
                                        }
                                        singleBoxStyle={{
                                            marginTop: 24,
                                            marginLeft: -5,
                                        }}
                                        labelNameStyle={{ marginRight: 21 }}
                                    />
                                    <ThemeSetRotateComponent
                                        rotateHide={true}
                                        sizeArr={customFontSizes}
                                        colorBg={compareSet.compare_label_color}
                                        sizeValue={
                                            compareSet.compare_label_size
                                        }
                                        familyValue={
                                            compareSet.compare_label_font
                                        }
                                        colorClass="compareSet-compare-label-color"
                                        selectChange={(value, type) =>
                                            this.commonChange(
                                                value,
                                                compareKeys[type],
                                                'compareSet'
                                            )
                                        }
                                        labelNameStyle={{
                                            display: 'none',
                                            marginLeft: -5,
                                        }}
                                        labelNameOtherStyle={{
                                            display: 'block',
                                            width: 86,
                                            marginRight: 20,
                                        }}
                                        selectFontStyle={{
                                            width: 135,
                                        }}
                                        colorTemplateStyle={{
                                            width: 210,
                                            background: '#fff',
                                        }}
                                        themeBox={{
                                            display:
                                                compareSet.compare_label_enabled
                                                    ? 'block'
                                                    : 'none',
                                            marginTop: 20,
                                            paddingLeft: 0,
                                        }}
                                    />
                                    <SelectComponent
                                        labelName="字重"
                                        selectArr={customFontWeights}
                                        value={compareSet.compare_label_weight}
                                        selectBox={{
                                            paddingLeft: 0,
                                            marginTop: 20,
                                            marginBottom: 30,
                                        }}
                                        selectStyle={{ width: 210 }}
                                        labelNameStyle={{ marginRight: 78 }}
                                        selectChange={(value) =>
                                            this.commonChange(
                                                value,
                                                'compare_label_weight',
                                                'compareSet'
                                            )
                                        }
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
                                            this.chartSetChange(
                                                e.target.value,
                                                'main_title',
                                                'themeSet'
                                            )
                                        }
                                        selectChange={(value, type) =>
                                            this.commonChange(
                                                value,
                                                mainTitleKeys[type],
                                                'themeSet'
                                            )
                                        }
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
                                        colorClass="xAxisSet-x-title-color"
                                        inputChange={(e) =>
                                            this.chartSetChange(
                                                e.target.value,
                                                'x_title',
                                                'xAxisSet'
                                            )
                                        }
                                        selectChange={(value, type) =>
                                            this.commonChange(
                                                value,
                                                xTitleKeys[type],
                                                'xAxisSet'
                                            )
                                        }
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
                                        colorClass="yAxisSet-y-title-color"
                                        inputChange={(e) =>
                                            this.chartSetChange(
                                                e.target.value,
                                                'y_title',
                                                'yAxisSet'
                                            )
                                        }
                                        selectChange={(value, type) =>
                                            this.commonChange(
                                                value,
                                                yTitleKeys[type],
                                                'yAxisSet'
                                            )
                                        }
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
                                    <ThemeSetRotateComponent
                                        rotateHide={true}
                                        colorBg={yAxisSet.y_text_color}
                                        sizeValue={yAxisSet.y_text_size}
                                        familyValue={yAxisSet.y_text_font}
                                        colorClass="yAxisSet-y-text-color"
                                        selectChange={(value, type) =>
                                            this.commonChange(
                                                value,
                                                yTextKeys[type],
                                                'yAxisSet'
                                            )
                                        }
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
                                    <SingleCheckbox
                                        labelName="图例"
                                        checkedName="显示"
                                        checked={legendSet.legend_group_enabled}
                                        checkedChange={(e) =>
                                            this.commonChange(
                                                e.target.checked,
                                                'legend_group_enabled',
                                                'legendSet'
                                            )
                                        }
                                        singleBoxStyle={{
                                            marginBottom: 24,
                                        }}
                                        labelNameStyle={{ marginRight: 21 }}
                                    />

                                    <ThemeSetRotateComponent
                                        rotateHide={true}
                                        colorBg={
                                            legendSet.legend_group_text_color
                                        }
                                        sizeValue={
                                            legendSet.legend_group_text_size
                                        }
                                        familyValue={
                                            legendSet.legend_group_text_font
                                        }
                                        colorClass="legendSet-group-text-color"
                                        selectChange={(value, type) =>
                                            this.commonChange(
                                                value,
                                                legendKeys[type],
                                                'legendSet'
                                            )
                                        }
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
                                                legendSet.legend_group_enabled
                                                    ? 'block'
                                                    : 'none',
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
